# Multi-Tier AWS Web Infrastructure with Terraform

Modular Terraform (`>= 1.10.0`) configuration that provisions a multi-tier AWS web stack in `eu-north-1`: public Application Load Balancer, private EC2 Auto Scaling Group, private RDS MySQL 8.0 database, S3 artifact storage, least-privilege IAM, SSM Parameter Store secrets, and CloudWatch alarms with SNS alerts.

## What Problem This Solves

- **Prevents configuration drift and manual teardown errors**: Replaces click-ops VPC/ALB/RDS setup with repeatable modules and single-command `apply` / `destroy`.
- **Balances private-subnet security with Free-Tier cost control**: Keeps EC2 and RDS in private subnets with zero public IPs and zero SSH port `22`, while exposing `enable_nat_gateway` as a boolean toggle (`false` at `$0` idle, `true` during live runs).
- **Eliminates hardcoded secrets and DynamoDB lock-table overhead**: Generates DB credentials with `random_password` into SSM `SecureString` (`$0`) and uses Terraform `1.10+` native S3 conditional-write `.tflock` locking (`use_lockfile = true`).
- **Proves real end-to-end connectivity**: Bootstraps a lightweight Python service via `user_data` (`GET /health` and `GET /`) that checks IMDSv2, reads SSM secrets, reads/writes RDS MySQL, writes markers to S3, and ships logs to CloudWatch.

## Architecture

```mermaid
flowchart TD
    Internet["Internet"] -->|"HTTP :80"| IGW["Internet Gateway"]
    IGW --> ALB["Application Load Balancer (Public Subnets: 1a, 1b)"]
    ALB -->|"HTTP :80 (ALB SG -> EC2 SG)"| ASG["EC2 Auto Scaling Group (Private Subnets: 1a, 1b, IMDSv2)"]
    ASG -->|"MySQL :3306 (EC2 SG -> RDS SG)"| RDS["RDS MySQL 8.0 (Private Subnets: 1a, 1b)"]
    ASG -->|"HTTPS :443 via Toggleable NAT"| NAT["NAT Gateway + EIP (Public Subnet 1a)"]
    NAT --> IGW
    ASG -->|"IAM Role"| S3["S3 Artifacts Bucket (SSE-S3)"]
    ASG -->|"IAM Role"| SSM["SSM Parameter Store (SecureString)"]
    ASG -->|"IAM Role"| CW["CloudWatch Logs + Alarms -> SNS"]
```

## Quick Start (`dev`)

```bash
export AWS_PROFILE="<your-aws-profile>"   # PowerShell: $env:AWS_PROFILE = "<your-aws-profile>"

terraform fmt -check -recursive
terraform init
terraform validate

# Dry-run ($0)
terraform plan -var-file="environments/dev.tfvars"

# Live deploy (enables single NAT Gateway so private EC2 user_data can install packages)
terraform apply -var-file="environments/dev.tfvars" -var="enable_nat_gateway=true"

# Optional: subscribe an email address to the SNS alarms topic
# terraform apply -var-file="environments/dev.tfvars" -var="enable_nat_gateway=true" -var="alert_email=you@example.com"

# Smoke test
ALB_URL=$(terraform output -raw alb_url)
curl -i "$ALB_URL/health"
curl -i "$ALB_URL/"

# Immediate teardown
terraform destroy -var-file="environments/dev.tfvars" -var="enable_nat_gateway=true"
```

---

<details>
<summary><strong>Repository & Module Breakdown</strong></summary>

```text
.
├── .github/workflows/terraform-ci.yml   # fmt, init -backend=false, validate, tflint
├── environments/
│   ├── dev.tfvars                       # Free-Tier sizing (NAT toggled off by default)
│   └── prod.tfvars                      # Multi-AZ RDS, larger instances, deletion protection
├── modules/
│   ├── vpc/                             # VPC, IGW, 2-AZ public/private subnets (for_each), optional NAT
│   ├── s3/                              # Private artifacts bucket, AES256, versioning, lifecycle rules
│   ├── rds/                             # 2-AZ DB subnet group, MySQL 8.0, random_password + SSM SecureString
│   ├── iam/                             # EC2 role, instance profile, scoped S3/SSM/CW + SSM Session Manager
│   ├── alb/                             # Public ALB, Target Group (/health), HTTP listener, ALB SG
│   ├── compute/                         # AL2023 AMI lookup, IMDSv2 Launch Template, encrypted gp3, ELB ASG
│   └── observability/                   # 7-day CloudWatch Log Group, SNS topic, ALB & RDS alarms
├── scripts/
│   └── user_data.sh.tftpl               # Bootstraps Python HTTP service + systemd unit on EC2
├── screenshots/                         # Live deployment verification captures
├── backend.tf                           # Encrypted S3 remote backend with native .tflock locking
├── locals.tf                            # Naming prefix and deterministic log group name
├── main.tf                              # Root module wiring
├── outputs.tf                           # ALB URL, RDS endpoint, S3 bucket, SSM param, log group, SNS ARN
├── providers.tf                         # AWS provider with default_tags (Project, Environment, ManagedBy)
├── variables.tf                         # Typed variables with validation blocks
├── versions.tf                          # Terraform >= 1.10.0, aws ~> 5.0, random ~> 3.0
└── RCA.md                               # Post-incident report for S3 state-lock recovery during live apply
```

</details>

<details>
<summary><strong>Design Decisions & Trade-Offs</strong></summary>

| Area | Choice | Why |
| :--- | :--- | :--- |
| **Region** | `eu-north-1` (Stockholm) | Uses `t3.micro` and `db.t3.micro` (`t2.micro` is unavailable in `eu-north-1`). |
| **Subnets** | `for_each` over AZ map (`zipmap`) | Prevents index-shift subnet recreation when changing AZ lists, unlike `count`. |
| **Private Compute + NAT Toggle** | `private_subnet_ids` + `enable_nat_gateway` | Zero public IPs on EC2; `dev.tfvars` defaults NAT to `false` (`$0`) and toggles `true` only during live apply tests. |
| **Environments** | `dev.tfvars` & `prod.tfvars` | Keeps environment differences explicit in code review with non-overlapping CIDRs (`10.0.0.0/16` vs `10.1.0.0/16`). |
| **Database & Secrets** | MySQL 8.0 + SSM `SecureString` | Single-AZ `db.t3.micro` across a 2-AZ subnet group fits Free Tier; SSM costs `$0` vs `$0.40/secret/mo` for Secrets Manager. |
| **S3 Artifacts Storage** | Public access block + AES256 + lifecycle | Blocks all public ACLs/policies, enforces SSE-S3 encryption, expires noncurrent versions after 30 days and incomplete multipart uploads after 7 days, with EC2 IAM access scoped to this bucket ARN. |
| **Remote State Locking** | S3 + `use_lockfile = true` | Atomic `.tflock` conditional writes (`If-None-Match: *`) with `$0` DynamoDB overhead. |
| **EC2 Hardening** | IMDSv2 (`http_tokens = "required"`) + SSM | Blocks SSRF credential theft and removes SSH port `22` and bastion hosts. |
| **ASG Health Checks** | `health_check_type = "ELB"`, `grace_period = 180` | Replaces instances when `/health` fails, while letting `user_data` finish package installs. |

</details>

<details>
<summary><strong>One-Time S3 State Bootstrap, Prod State & Cleanup Audit</strong></summary>

### 1. Bootstrap S3 State Bucket (Run Once Before First `terraform init`)

```bash
BUCKET="<your-tfstate-bucket>"   # Must match bucket in backend.tf

aws s3api create-bucket \
  --bucket "$BUCKET" \
  --region eu-north-1 \
  --create-bucket-configuration LocationConstraint=eu-north-1

aws s3api put-bucket-versioning \
  --bucket "$BUCKET" \
  --versioning-configuration Status=Enabled

aws s3api put-public-access-block \
  --bucket "$BUCKET" \
  --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

aws s3api put-bucket-encryption \
  --bucket "$BUCKET" \
  --server-side-encryption-configuration '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'
```

### 2. Deploying `prod` (Isolated State Key)

```bash
terraform init -backend-config="key=multi-tier/prod/terraform.tfstate" -reconfigure
terraform plan -var-file="environments/prod.tfvars"
```

### 3. Post-Destroy AWS Cleanup Audit (`eu-north-1`)

```bash
aws elbv2 describe-load-balancers --region eu-north-1
aws rds describe-db-instances --region eu-north-1
aws ec2 describe-nat-gateways --filter "Name=state,Values=available,pending" --region eu-north-1
aws ec2 describe-addresses --region eu-north-1
```

</details>

<details>
<summary><strong>Live Verification Results & Screenshots (50 Resources Created & Destroyed)</strong></summary>

Verified end to end in `eu-north-1` (`50` created -> verified live -> `50` destroyed -> CLI cleanup returned `[]`):
- `GET /health` -> `200 OK`; `GET /` incremented `rds_total_visits` (`1` -> `5`) from EC2 (`eu-north-1a`, private IP `10.0.11.150`, `PublicIpAddress: null`, `HttpTokens: required`) to RDS (`eu-north-1b`).
- S3 object `instances/i-0f2caf0b94df4e290.txt`, CloudWatch Log group `/aws/ec2/<project>-<env>-app` (with per-instance streams), and `3/3` CloudWatch alarms (`OK`) verified live.

| Verification | Capture |
| :--- | :--- |
| ALB `/` JSON (`rds_total_visits: 5`, S3 & CW Logs) | ![ALB JSON Response](screenshots/01-alb-app-json-response.png) |
| ALB Target Group (`1 Healthy`, `0 Unhealthy`) | ![Target Group Healthy](screenshots/02-alb-target-group-healthy.png) |
| RDS MySQL Summary (`Available`, `eu-north-1b`) | ![RDS Summary](screenshots/03-rds-mysql-summary.png) |
| RDS Configuration (`8.0.46`, encrypted `20 GiB gp2`) | ![RDS Configuration](screenshots/04-rds-mysql-configuration.png) |
| CloudWatch Alarms (`3 OK`, `0 In alarm`) | ![CloudWatch Alarms](screenshots/05-cloudwatch-alarms-ok.png) |
| CloudWatch Application Map (ALB telemetry) | ![CloudWatch App Map](screenshots/06-cloudwatch-application-map.png) |
| CloudWatch Infrastructure (`1 EC2 ASG`, `1 ALB`) | ![CloudWatch Infrastructure](screenshots/07-cloudwatch-infrastructure.png) |
| S3 Artifacts Object (`instances/i-0f2caf0b94df4e290.txt`) | ![S3 Artifacts Object](screenshots/08-s3-artifacts-object.png) |

</details>

<details>
<summary><strong>Known Limitations & Cost Breakdown</strong></summary>

### Known Limitations
- **HTTP only on ALB**: Port `80` listener avoids requiring a registered domain and ACM certificate.
- **Single NAT Gateway (`azs[0]`)**: Halves test-window NAT cost (`~$0.045/hr` vs `~$0.09/hr`) at the expense of single-AZ egress resilience in `dev`.
- **Single-AZ RDS in `dev`**: `multi_az = false` keeps `dev` Free-Tier eligible (`prod.tfvars` sets `multi_az = true`, `backup_retention_period = 7`, `deletion_protection = true`).
- **SNS email subscription disabled by default**: `alert_email` defaults to `""` in `dev.tfvars` and `prod.tfvars` so `apply` does not leave pending confirmation emails; pass `-var="alert_email=you@example.com"` to enable email delivery.
- **Plaintext secret in state**: `random_password.db.result` sits in `terraform.tfstate`; restrict S3 state bucket IAM permissions or migrate to Terraform `1.11+` `password_wo` + `ephemeral` values.

### Cost Breakdown (`dev`)

| Resource | Sizing | Free Tier Status | Estimated Cost |
| :--- | :--- | :--- | :--- |
| VPC, Subnets, IGW, Route Tables, SGs | Standard | Free | `$0.00` |
| EC2 (`t3.micro`, 8 GiB `gp3`) | `min=1`, `max=2` | 750 hrs/mo + 30 GiB EBS | `$0.00` |
| RDS MySQL (`db.t3.micro`, 20 GiB `gp2`) | Single-AZ | 750 hrs/mo + 20 GiB | `$0.00` |
| S3, SSM `SecureString`, CloudWatch (3 alarms, 7d logs) | Standard | Within Free Tier limits | `$0.00` |
| Application Load Balancer | 1 ALB | 750 hrs/mo (12-mo Free Tier) | `~$0.0225/hr` outside Free Tier |
| NAT Gateway + EIP (`enable_nat_gateway = true`) | 1 NAT + 1 EIP | **Not Free Tier** | `~$0.045/hr` + `~$0.005/hr` + data |

</details>

## Incident & Recovery

During live deployment, a transient DNS lookup failure interrupted S3 remote state upload after all `50` AWS resources finished creating, leaving a stale `.tflock` file in S3 and `errored.tfstate` locally. Full timeline, root cause, and lock-recovery steps are documented in [RCA.md](RCA.md).

> [!CAUTION]
> Always run `terraform destroy -var-file="environments/dev.tfvars" -var="enable_nat_gateway=true"` immediately after testing so the NAT Gateway and ALB do not incur monthly charges.

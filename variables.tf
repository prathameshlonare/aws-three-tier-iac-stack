variable "aws_region" {
  description = "AWS region where resources are deployed."
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Project identifier used in resource names and default tags."
  type        = string
  default     = "offshore-mitra"
}

variable "environment" {
  description = "Deployment environment name (dev or prod)."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be either 'dev' or 'prod'."
  }
}

variable "vpc_cidr" {
  description = "IPv4 CIDR block for the VPC."
  type        = string

  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "vpc_cidr must be a valid IPv4 CIDR block (e.g., 10.0.0.0/16)."
  }
}

variable "azs" {
  description = "List of Availability Zones across which subnets are distributed (minimum 2)."
  type        = list(string)

  validation {
    condition     = length(var.azs) >= 2
    error_message = "At least 2 Availability Zones are required for ALB and RDS subnet groups."
  }
}

variable "public_subnet_cidrs" {
  description = "IPv4 CIDR blocks for public subnets, aligned 1:1 with azs."
  type        = list(string)

  validation {
    condition     = length(var.public_subnet_cidrs) == length(var.azs) && alltrue([for c in var.public_subnet_cidrs : can(cidrnetmask(c))])
    error_message = "public_subnet_cidrs must contain valid IPv4 CIDRs and match the length of azs."
  }
}

variable "private_subnet_cidrs" {
  description = "IPv4 CIDR blocks for private subnets, aligned 1:1 with azs."
  type        = list(string)

  validation {
    condition     = length(var.private_subnet_cidrs) == length(var.azs) && alltrue([for c in var.private_subnet_cidrs : can(cidrnetmask(c))])
    error_message = "private_subnet_cidrs must contain valid IPv4 CIDRs and match the length of azs."
  }
}

variable "enable_nat_gateway" {
  description = "Create a single NAT Gateway in the first public subnet for private subnet egress."
  type        = bool
  default     = false
}

variable "s3_force_destroy" {
  description = "Allow deleting a non-empty artifacts bucket on destroy."
  type        = bool
  default     = false
}

variable "db_instance_class" {
  description = "RDS instance class."
  type        = string
  default     = "db.t3.micro"
}

variable "db_allocated_storage" {
  description = "RDS storage size in GiB."
  type        = number
  default     = 20
}

variable "db_name" {
  description = "Initial RDS MySQL database name."
  type        = string
  default     = "appdb"
}

variable "db_username" {
  description = "RDS master username."
  type        = string
  default     = "admin"
}

variable "multi_az" {
  description = "Deploy RDS across multiple Availability Zones."
  type        = bool
  default     = false
}

variable "backup_retention_period" {
  description = "RDS automated backup retention days."
  type        = number
  default     = 0
}

variable "skip_final_snapshot" {
  description = "Skip final RDS snapshot on destroy."
  type        = bool
  default     = true
}

variable "deletion_protection" {
  description = "Enable RDS deletion protection."
  type        = bool
  default     = false
}

variable "app_port" {
  description = "TCP port on which the application serves HTTP."
  type        = number
  default     = 80
}

variable "instance_type" {
  description = "EC2 instance type for the Auto Scaling Group."
  type        = string
  default     = "t3.micro"
}

variable "asg_min_size" {
  description = "Minimum number of EC2 instances in the ASG."
  type        = number
  default     = 1
}

variable "asg_desired_capacity" {
  description = "Desired number of EC2 instances in the ASG."
  type        = number
  default     = 1
}

variable "asg_max_size" {
  description = "Maximum number of EC2 instances in the ASG."
  type        = number
  default     = 2
}

variable "log_retention_days" {
  description = "CloudWatch Log Group retention period in days."
  type        = number
  default     = 7
}

variable "alert_email" {
  description = "Optional SNS email endpoint for CloudWatch alarms."
  type        = string
  default     = ""
}
/**
 * Three-Tier AWS Terraform Stack Showcase Interactions
 * Pure vanilla JavaScript - Zero external dependencies
 */

(function () {
  "use strict";

  function el(id) {
    return document.getElementById(id);
  }

  // -------------------------------------------------------------------------
  // 1. Verified Screenshots & Architecture Lightbox
  // -------------------------------------------------------------------------
  var SHOTS = [
    {
      src: "./assets/screenshots/01-alb-app-json-response.webp",
      caption: "Live ALB GET / JSON response: rds_total_visits incremented to 5, S3 marker count 1, CloudWatch Log Group active."
    },
    {
      src: "./assets/screenshots/02-alb-target-group-healthy.webp",
      caption: "ALB Target Group in eu-north-1 showing 1 Healthy target on GET /health and 0 Unhealthy targets."
    },
    {
      src: "./assets/screenshots/03-rds-mysql-summary.webp",
      caption: "Private RDS MySQL 8.0 summary: Available in eu-north-1b with publicly_accessible disabled."
    },
    {
      src: "./assets/screenshots/04-rds-mysql-configuration.webp",
      caption: "RDS MySQL 8.0.46 configuration: db.t3.micro with encrypted 20 GiB gp2 storage and SSM SecureString secret."
    },
    {
      src: "./assets/screenshots/05-cloudwatch-alarms-ok.webp",
      caption: "All 3 CloudWatch alarms (alb-unhealthy-hosts, alb-5xx, rds-high-cpu) verified in OK state."
    },
    {
      src: "./assets/screenshots/06-cloudwatch-application-map.webp",
      caption: "CloudWatch Application Map displaying live ALB request telemetry."
    },
    {
      src: "./assets/screenshots/07-cloudwatch-infrastructure.webp",
      caption: "CloudWatch Infrastructure view showing 1 EC2 Auto Scaling Group and 1 Application Load Balancer."
    },
    {
      src: "./assets/screenshots/08-s3-artifacts-object.webp",
      caption: "Private S3 bucket containing instances/i-0f2caf0b94df4e290.txt written by private EC2 via scoped IAM."
    }
  ];

  var modal = el("image-modal");
  var modalBody = el("modal-body-content");
  var modalClose = el("modal-close-btn");
  var modalTitle = el("modal-title-text");
  var lastTrigger = null;

  function openMediaModal(item, triggerEl, isLightMedia) {
    if (!item || !modal || !modalBody) return;
    lastTrigger = triggerEl || document.activeElement;
    if (modalTitle) {
      modalTitle.textContent = isLightMedia ? "Architecture topology (eu-north-1)" : "Verified AWS Console capture";
    }
    modalBody.innerHTML = "";
    var img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption;
    if (isLightMedia) img.className = "is-light-media";
    var cap = document.createElement("p");
    cap.className = "modal-caption";
    cap.textContent = item.caption;
    modalBody.appendChild(img);
    modalBody.appendChild(cap);

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function openShot(index, triggerEl) {
    openMediaModal(SHOTS[index], triggerEl, false);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll("[data-shot]").forEach(function (node) {
    node.addEventListener("click", function () {
      openShot(parseInt(node.getAttribute("data-shot"), 10), node);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal();
  });

  // -------------------------------------------------------------------------
  // 3. Interactive Stack Sandbox (62/38 split)
  // -------------------------------------------------------------------------
  var sim = {
    env: "dev",
    nat: false,
    visits: 5,
    instanceId: "i-0f2caf0b94df4e290",
    az: "eu-north-1a",
    ip: "10.0.11.150",
    healthy: true,
    s3Objects: ["instances/i-0f2caf0b94df4e290.txt"]
  };

  var ENV_SPECS = {
    dev: {
      file: "environments/dev.tfvars",
      cidr: "10.0.0.0/16",
      ec2: "t3.micro (min=1, desired=1, max=2)",
      rds: "db.t3.micro (20 GiB gp2, Single-AZ, deletion_protection=false)",
      logs: "7 days",
      key: "multi-tier/dev/terraform.tfstate"
    },
    prod: {
      file: "environments/prod.tfvars",
      cidr: "10.1.0.0/16",
      ec2: "t3.small (min=2, desired=2, max=4)",
      rds: "db.t3.small (50 GiB gp2, Multi-AZ, deletion_protection=true)",
      logs: "30 days",
      key: "multi-tier/prod/terraform.tfstate"
    }
  };

  function updateTopology() {
    el("topo-ec2").textContent = sim.ip + " · IMDSv2";
    el("topo-rds").textContent = sim.visits + " visits · :3306";
    el("topo-s3").textContent = sim.s3Objects.length + " marker(s) · SecureString";
    el("topo-nat").textContent =
      (sim.nat ? "NAT on" : "NAT off") + " · " + (sim.healthy ? "3/3 OK" : "1 ALARM");

    el("topo-ec2-box").className = "topo-node " + (sim.healthy ? "is-ok" : "is-alarm");
    el("topo-nat-box").className = "topo-node topo-node-wide " + (sim.healthy ? (sim.nat ? "is-ok" : "") : "is-alarm");

    el("btn-env-dev").className = "ctrl-btn" + (sim.env === "dev" ? " is-active" : "");
    el("btn-env-prod").className = "ctrl-btn" + (sim.env === "prod" ? " is-active" : "");
    el("btn-nat-toggle").textContent = sim.nat ? "NAT: on (~$0.05/hr)" : "NAT: off ($0)";
    el("btn-nat-toggle").className = "ctrl-btn" + (sim.nat ? " is-active" : "");
    el("btn-failover").textContent = sim.healthy ? "Kill EC2" : "Replace EC2";
    el("btn-failover").className = "ctrl-btn ctrl-btn-warn" + (!sim.healthy ? " is-active" : "");

    el("rail-cost-note").textContent =
      sim.env === "dev"
        ? (sim.nat
          ? "Live dev test window: ~$0.045/hr NAT + ~$0.005/hr EIP (EC2, RDS, SSM within Free Tier)."
          : "Dev idle dry-run: $0.00/mo with NAT disabled. Toggle NAT true during live test windows.")
        : "Prod profile: Multi-AZ db.t3.small, 2-4 t3.small, NAT Gateway, 30d logs, deletion protection.";
  }

  function writeConsole(cmd, text, logLine) {
    el("console-cmd").textContent = "$ " + cmd;
    el("console-out").textContent = text;
    if (logLine) el("console-status").textContent = logLine;
    updateTopology();
  }

  function renderHealth() {
    var cmd = "curl -i http://offshore-mitra-" + sim.env + "-alb.eu-north-1.elb.amazonaws.com/health";
    if (!sim.healthy) {
      writeConsole(
        cmd,
        "HTTP/1.1 503 Service Unavailable\n" +
          JSON.stringify({ status: "unhealthy", error: "Target failed /health; ASG ELB replacement queued" }, null, 2),
        "Alarm: " + sim.env + "-alb-unhealthy-hosts -> ALARM (UnHealthyHostCount = 1)"
      );
      return;
    }
    writeConsole(
      cmd,
      "HTTP/1.1 200 OK\n" +
        JSON.stringify({ status: "ok", instance_id: sim.instanceId, az: sim.az }, null, 2),
      "CloudWatch stream: GET /health 200 OK (SELECT 1 on RDS) from " + sim.instanceId
    );
  }

  function renderVisit() {
    var cmd = "curl -i http://offshore-mitra-" + sim.env + "-alb.eu-north-1.elb.amazonaws.com/";
    if (!sim.healthy) {
      writeConsole(
        cmd,
        "HTTP/1.1 502 Bad Gateway\n" +
          JSON.stringify({ error: "ALB drained connection from unhealthy target; trigger Replace EC2" }, null, 2),
        "ALB draining unhealthy target while ASG provisions replacement"
      );
      return;
    }
    sim.visits += 1;
    var key = "instances/" + sim.instanceId + ".txt";
    if (sim.s3Objects.indexOf(key) === -1) sim.s3Objects.push(key);
    writeConsole(
      cmd,
      "HTTP/1.1 200 OK\n" +
        JSON.stringify({
          service: "offshore-mitra-app",
          instance_id: sim.instanceId,
          availability_zone: sim.az,
          rds_host: "offshore-mitra-" + sim.env + "-mysql.c1xyz.eu-north-1.rds.amazonaws.com",
          rds_total_visits: sim.visits,
          s3_bucket: "offshore-mitra-" + sim.env + "-artifacts",
          s3_object_count: sim.s3Objects.length,
          log_group: "/aws/ec2/offshore-mitra-" + sim.env + "-app"
        }, null, 2),
      "CloudWatch: GET / served by " + sim.instanceId + "; total_visits=" + sim.visits + "; S3 key=" + key
    );
  }

  function renderPlan() {
    var spec = ENV_SPECS[sim.env];
    var cmd = "terraform " + (sim.nat ? "apply" : "plan") + ' -var-file="' + spec.file + '"';
    if (sim.env === "dev" && sim.nat) cmd += ' -var="enable_nat_gateway=true"';
    writeConsole(
      cmd,
      JSON.stringify({
        environment: sim.env,
        vpc_cidr: spec.cidr,
        enable_nat_gateway: sim.nat,
        nat_gateway: sim.nat ? "1 NAT + 1 EIP (azs[0])" : "0 (disabled, $0)",
        compute_asg: spec.ec2,
        rds_mysql: spec.rds,
        log_retention: spec.logs,
        backend_key: spec.key,
        locking: "use_lockfile = true (native S3 .tflock, $0 DynamoDB)"
      }, null, 2),
      "Plan config updated for " + spec.file
    );
  }

  if (el("btn-env-dev")) {
    el("btn-env-dev").addEventListener("click", function () {
      sim.env = "dev";
      sim.nat = false;
      renderPlan();
    });
    el("btn-env-prod").addEventListener("click", function () {
      sim.env = "prod";
      sim.nat = true;
      renderPlan();
    });
    el("btn-nat-toggle").addEventListener("click", function () {
      sim.nat = !sim.nat;
      renderPlan();
    });
    el("btn-health").addEventListener("click", renderHealth);
    el("btn-visit").addEventListener("click", renderVisit);
    el("btn-plan").addEventListener("click", renderPlan);
    el("btn-failover").addEventListener("click", function () {
      if (sim.healthy) {
        sim.healthy = false;
        writeConsole(
          "# Fault drill: terminate " + sim.instanceId + " in " + sim.az,
          "503 ALARM\n" +
            JSON.stringify({
              alarm: sim.env + "-alb-unhealthy-hosts",
              state: "ALARM",
              sns_topic: "offshore-mitra-" + sim.env + "-alerts",
              action: "ASG ELB health check replacing target (180s grace)"
            }, null, 2),
          "SNS alert sent; ASG launching healthy replacement in eu-north-1b"
        );
        return;
      }
      sim.healthy = true;
      sim.instanceId = sim.instanceId === "i-0f2caf0b94df4e290" ? "i-09a7d4c12e88b3104" : "i-0f2caf0b94df4e290";
      sim.az = sim.az === "eu-north-1a" ? "eu-north-1b" : "eu-north-1a";
      sim.ip = sim.az === "eu-north-1b" ? "10.0.12.42" : "10.0.11.150";
      var key = "instances/" + sim.instanceId + ".txt";
      if (sim.s3Objects.indexOf(key) === -1) sim.s3Objects.push(key);
      renderHealth();
    });
    el("btn-reset").addEventListener("click", function () {
      sim.env = "dev";
      sim.nat = false;
      sim.visits = 4;
      sim.instanceId = "i-0f2caf0b94df4e290";
      sim.az = "eu-north-1a";
      sim.ip = "10.0.11.150";
      sim.healthy = true;
      sim.s3Objects = ["instances/i-0f2caf0b94df4e290.txt"];
      renderVisit();
    });
  }

  if (el("console-out")) {
    sim.visits = 4;
    renderVisit();
  }

  // -------------------------------------------------------------------------
  // 4. RCA Stepper
  // -------------------------------------------------------------------------
  var RCA_STEPS = [
    '1/5 · Apply finished 50 resources, DNS dropped state upload\n$ terraform apply -var-file="environments/dev.tfvars" -var="enable_nat_gateway=true"\n\nError: Put "https://<tfstate-bucket>.s3.eu-north-1.amazonaws.com/multi-tier/dev/terraform.tfstate": no such host\nSaved local errored.tfstate (113,826 bytes); S3 .tflock remained held.',
    "2/5 · Inspect lock metadata from 412 PreconditionFailed\n$ terraform state push errored.tfstate\n\nError acquiring the state lock (If-None-Match: *)\nLock ID:   71591b52-1fb8-8a23-f347-f604611c4963\nOperation: OperationTypeApply",
    "3/5 · Verify no active Terraform process, then force-release stale .tflock\n$ terraform force-unlock -force 71591b52-1fb8-8a23-f347-f604611c4963\n\nDeleted s3://<tfstate-bucket>/multi-tier/dev/terraform.tfstate.tflock\nTerraform state lock cleared!",
    "4/5 · Sync errored.tfstate to S3 and remove local copy\n$ terraform state push errored.tfstate && rm errored.tfstate\n\nUploaded 113,826 bytes to s3://<tfstate-bucket>/multi-tier/dev/terraform.tfstate\nRemoved local errored.tfstate (*.tfstate stays gitignored).",
    '5/5 · Smoke test live endpoints then destroy all 50 resources\n$ curl -s $ALB_URL/health && terraform destroy -var-file="environments/dev.tfvars" -var="enable_nat_gateway=true"\n\n{"status": "ok", "instance_id": "i-0f2caf0b94df4e290", "az": "eu-north-1a"}\nDestroy complete! Resources: 50 destroyed. AWS CLI audits returned [].'
  ];
  var rcaIdx = 0;

  function renderRca() {
    if (!el("rca-screen")) return;
    el("rca-screen").textContent = RCA_STEPS[rcaIdx];
    el("rca-next").textContent =
      rcaIdx === RCA_STEPS.length - 1
        ? "Restart Replay (5 / 5)"
        : "Next Step (" + (rcaIdx + 1) + " / 5)";
    el("rca-prev").disabled = rcaIdx === 0;
  }

  if (el("rca-next") && el("rca-prev")) {
    el("rca-next").addEventListener("click", function () {
      rcaIdx = (rcaIdx + 1) % RCA_STEPS.length;
      renderRca();
    });
    el("rca-prev").addEventListener("click", function () {
      if (rcaIdx > 0) {
        rcaIdx -= 1;
        renderRca();
      }
    });
    renderRca();
  }

  // -------------------------------------------------------------------------
  // 5. Hero Topology / Live Capture Switcher + Zoom
  // -------------------------------------------------------------------------
  var mosaicImg = el("mosaic-img");
  var mosaicLabel = el("mosaic-label");
  var stageViewport = el("stage-viewport");
  var stageExpandBtn = el("stage-expand-btn");
  var stageMode = "svg";

  function replayArchWipe() {
    if (!mosaicImg) return;
    mosaicImg.classList.remove("stage-img-wipe");
    void mosaicImg.offsetWidth;
    mosaicImg.classList.add("stage-img-wipe");
  }

  if (el("btn-show-svg") && el("btn-show-live") && mosaicImg) {
    el("btn-show-svg").addEventListener("click", function () {
      stageMode = "svg";
      mosaicImg.src = "./assets/architecture.svg";
      mosaicImg.alt = "Multi-tier AWS Terraform architecture diagram showing public ALB, toggleable NAT Gateway, private EC2 ASG, private RDS MySQL 8.0, S3, SSM, and CloudWatch";
      mosaicLabel.textContent = "eu-north-1 topology (7 modules)";
      if (stageViewport) stageViewport.classList.remove("is-dark-media");
      el("btn-show-svg").className = "tab-btn is-active";
      el("btn-show-live").className = "tab-btn";
      replayArchWipe();
    });
    el("btn-show-live").addEventListener("click", function () {
      stageMode = "live";
      mosaicImg.classList.remove("stage-img-wipe");
      mosaicImg.src = "./assets/screenshots/01-alb-app-json-response.webp";
      mosaicImg.alt = "Live ALB GET / JSON response showing rds_total_visits 5 and S3 marker count 1";
      mosaicLabel.textContent = "Live ALB GET / (rds_total_visits: 5)";
      if (stageViewport) stageViewport.classList.add("is-dark-media");
      el("btn-show-live").className = "tab-btn is-active";
      el("btn-show-svg").className = "tab-btn";
    });
  }

  if (stageExpandBtn) {
    stageExpandBtn.addEventListener("click", function () {
      if (stageMode === "live") {
        openShot(0, stageExpandBtn);
      } else {
        openMediaModal(
          {
            src: "./assets/architecture.svg",
            caption: "Multi-tier AWS Terraform topology in eu-north-1: Public ALB, Toggleable NAT, Private EC2 ASG (IMDSv2), Private RDS MySQL 8.0, S3, SSM, CloudWatch, and native S3 .tflock."
          },
          stageExpandBtn,
          true
        );
      }
    });
  }

  // -------------------------------------------------------------------------
  // 6. 7-Module + Environments Tile Board Inspector
  // -------------------------------------------------------------------------
  var MODULES = {
    vpc: {
      title: "modules/vpc",
      summary: "for_each 2-AZ subnets and toggleable NAT",
      items: [
        "aws_vpc + aws_internet_gateway across eu-north-1a and eu-north-1b",
        "Public and private subnets created with for_each over AZ map (prevents index-shift recreation)",
        "Conditional single NAT Gateway + EIP in azs[0] controlled by enable_nat_gateway"
      ],
      outputs: "Outputs: vpc_id, public_subnet_ids, private_subnet_ids"
    },
    s3: {
      title: "modules/s3",
      summary: "AES256 artifacts bucket and 30d lifecycle",
      items: [
        "Private application artifacts bucket with AES256 SSE-S3 encryption",
        "All 4 aws_s3_bucket_public_access_block flags enforced true",
        "Versioning enabled with 30-day noncurrent expiry and 7-day multipart cleanup"
      ],
      outputs: "Outputs: bucket_id, bucket_arn"
    },
    rds: {
      title: "modules/rds",
      summary: "Private MySQL 8.0 and SSM SecureString",
      items: [
        "aws_db_subnet_group across private_subnet_ids with publicly_accessible = false",
        "MySQL 8.0.46 (db.t3.micro in dev, Multi-AZ db.t3.small in prod)",
        "random_password stored in SSM Parameter Store SecureString ($0 vs Secrets Manager)"
      ],
      outputs: "Outputs: db_address, db_endpoint, db_password_ssm_parameter_name"
    },
    iam: {
      title: "modules/iam",
      summary: "Exact-ARN EC2 policy and SSM Core",
      items: [
        "EC2 IAM role + instance profile with zero static credentials on instances",
        "Inline policy scoped strictly to exact S3 bucket, SSM parameter, and Log Group ARNs",
        "AmazonSSMManagedInstanceCore attached for Session Manager shell access without SSH"
      ],
      outputs: "Outputs: instance_profile_arn"
    },
    alb: {
      title: "modules/alb",
      summary: "Public HTTP listener and /health target group",
      items: [
        "Internet-facing Application Load Balancer across public subnets on port 80",
        "Target Group configured with GET /health check",
        "ALB security group with create_before_destroy forwarding solely to EC2 security group"
      ],
      outputs: "Outputs: alb_dns_name, target_group_arn, alb_security_group_id"
    },
    compute: {
      title: "modules/compute",
      summary: "IMDSv2 AL2023 ASG with ELB health checks",
      items: [
        "Amazon Linux 2023 AMI lookup with encrypted 8 GiB gp3 root volume",
        "http_tokens = required (IMDSv2), PublicIpAddress: null, zero port 22 SSH ingress",
        "ELB Auto Scaling health check (180s grace) running Python service via systemd"
      ],
      outputs: "Outputs: asg_name"
    },
    observability: {
      title: "modules/observability",
      summary: "7d CloudWatch logs and 3 SNS alarms",
      items: [
        "7-day (dev) / 30-day (prod) CloudWatch Log Group /aws/ec2/<project>-<env>-app",
        "3 alarms: alb-unhealthy-hosts, alb-5xx, rds-high-cpu wired to SNS",
        "treat_missing_data = notBreaching prevents false alarms during instance bootstrap"
      ],
      outputs: "Outputs: log_group_name, sns_topic_arn"
    },
    environments: {
      title: "environments/*.tfvars + CI + backend.tf",
      summary: "10.0.0.0/16 vs 10.1.0.0/16, CI, and .tflock",
      items: [
        "dev.tfvars (10.0.0.0/16, NAT off, Single-AZ) vs prod.tfvars (10.1.0.0/16, Multi-AZ, deletion protection)",
        "S3 remote backend with native conditional-write .tflock locking (use_lockfile = true, $0 DynamoDB)",
        "GitHub Actions CI checks: terraform fmt -check -recursive, validate, and tflint --call-module-type=all"
      ],
      outputs: "Files: environments/dev.tfvars, environments/prod.tfvars, backend.tf"
    }
  };

  function renderModule(modKey, scrollTab) {
    var mod = MODULES[modKey];
    var drawer = el("mod-drawer");
    if (!mod || !drawer) return;
    drawer.innerHTML = "";

    var left = document.createElement("div");
    var h3 = document.createElement("h3");
    h3.textContent = mod.title;
    var sum = document.createElement("p");
    sum.className = "mod-drawer-summary";
    sum.textContent = mod.summary;
    var p = document.createElement("p");
    p.className = "mod-drawer-outputs";
    p.textContent = mod.outputs;
    left.appendChild(h3);
    left.appendChild(sum);
    left.appendChild(p);

    var ul = document.createElement("ul");
    mod.items.forEach(function (itemText) {
      var li = document.createElement("li");
      li.textContent = itemText;
      ul.appendChild(li);
    });

    drawer.appendChild(left);
    drawer.appendChild(ul);

    document.querySelectorAll("[data-mod]").forEach(function (tile) {
      var active = tile.getAttribute("data-mod") === modKey;
      tile.classList.toggle("is-selected", active);
      tile.setAttribute("aria-selected", active ? "true" : "false");
      if (active && scrollTab && typeof tile.scrollIntoView === "function") {
        tile.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      }
    });
  }

  document.querySelectorAll("[data-mod]").forEach(function (tile) {
    tile.addEventListener("click", function () {
      renderModule(tile.getAttribute("data-mod"), true);
    });
  });
  renderModule("vpc", false);

  // -------------------------------------------------------------------------
  // 7. Footer Clipboard Utilities (git clone + email)
  // -------------------------------------------------------------------------
  function copyText(text, btn, defaultLabel, copiedLabel) {
    if (!btn) return;
    function markCopied() {
      btn.textContent = copiedLabel;
      btn.classList.add("is-copied");
      window.setTimeout(function () {
        btn.textContent = defaultLabel;
        btn.classList.remove("is-copied");
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        markCopied();
      } catch (err) {}
      document.body.removeChild(ta);
    }
  }

  var btnCopyClone = el("btn-copy-clone");
  var cloneCmd = el("clone-cmd");
  if (btnCopyClone && cloneCmd) {
    btnCopyClone.addEventListener("click", function () {
      copyText(cloneCmd.textContent.trim(), btnCopyClone, "Copy", "Copied");
    });
  }

  var btnCopyEmail = el("btn-copy-email");
  if (btnCopyEmail) {
    btnCopyEmail.addEventListener("click", function () {
      copyText("prathameshlonare9@gmail.com", btnCopyEmail, "prathameshlonare9@gmail.com", "Copied email");
    });
  }
})();

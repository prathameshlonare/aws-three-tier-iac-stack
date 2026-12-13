locals {
  name_prefix    = "${var.project_name}-${var.environment}"
  log_group_name = "/aws/ec2/${local.name_prefix}-app"
}
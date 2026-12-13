variable "name_prefix" {
  description = "Prefix for alarm and SNS topic names."
  type        = string
}

variable "log_group_name" {
  description = "CloudWatch Log Group name for EC2 application logs."
  type        = string
}

variable "log_retention_days" {
  description = "Number of days to retain CloudWatch application logs."
  type        = number
  default     = 7
}

variable "alb_arn_suffix" {
  description = "ALB ARN suffix for CloudWatch dimensions."
  type        = string
}

variable "target_group_arn_suffix" {
  description = "Target Group ARN suffix for CloudWatch dimensions."
  type        = string
}

variable "rds_instance_id" {
  description = "RDS DB instance identifier for CPU alarm."
  type        = string
}

variable "alert_email" {
  description = "Optional email address subscribed to the SNS alerts topic (leave empty to skip)."
  type        = string
  default     = ""
}
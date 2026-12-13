variable "name_prefix" {
  description = "Prefix for IAM role, policy, and instance profile names."
  type        = string
}

variable "aws_region" {
  description = "AWS region used to scope the CloudWatch Logs ARN."
  type        = string
}

variable "s3_bucket_arn" {
  description = "ARN of the S3 artifacts bucket EC2 is allowed to access."
  type        = string
}

variable "ssm_parameter_arn" {
  description = "ARN of the SSM Parameter storing the RDS password."
  type        = string
}

variable "log_group_name" {
  description = "CloudWatch Log Group name EC2 writes application logs into."
  type        = string
}
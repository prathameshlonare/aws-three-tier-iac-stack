variable "name_prefix" {
  description = "Prefix for Launch Template, ASG, and Security Group names."
  type        = string
}

variable "project_name" {
  description = "Project tag propagated to EC2 instances launched by ASG."
  type        = string
}

variable "environment" {
  description = "Environment tag propagated to EC2 instances launched by ASG."
  type        = string
}

variable "aws_region" {
  description = "AWS region passed to EC2 user_data."
  type        = string
}

variable "vpc_id" {
  description = "VPC ID for the EC2 Security Group."
  type        = string
}

variable "private_subnet_ids" {
  description = "Private subnet IDs where EC2 instances run."
  type        = list(string)
}

variable "alb_security_group_id" {
  description = "ALB Security Group ID allowed to reach EC2 app port."
  type        = string
}

variable "rds_security_group_id" {
  description = "RDS Security Group ID that accepts MySQL traffic from EC2."
  type        = string
}

variable "target_group_arn" {
  description = "ALB Target Group ARN for ASG target registration."
  type        = string
}

variable "iam_instance_profile_arn" {
  description = "IAM Instance Profile ARN attached to EC2 instances."
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type (t3.micro for Free Tier in eu-north-1)."
  type        = string
  default     = "t3.micro"
}

variable "app_port" {
  description = "Port on which the Python app listens."
  type        = number
  default     = 80
}

variable "asg_min_size" {
  description = "Minimum ASG instance count."
  type        = number
  default     = 1
}

variable "asg_desired_capacity" {
  description = "Desired ASG instance count."
  type        = number
  default     = 1
}

variable "asg_max_size" {
  description = "Maximum ASG instance count."
  type        = number
  default     = 2
}

variable "db_host" {
  description = "RDS hostname passed to user_data."
  type        = string
}

variable "db_port" {
  description = "RDS port passed to user_data."
  type        = number
}

variable "db_name" {
  description = "RDS database name passed to user_data."
  type        = string
}

variable "db_username" {
  description = "RDS master username passed to user_data."
  type        = string
}

variable "ssm_param_name" {
  description = "SSM Parameter Store name storing the DB password."
  type        = string
}

variable "s3_bucket_id" {
  description = "S3 artifacts bucket name passed to user_data."
  type        = string
}

variable "log_group_name" {
  description = "CloudWatch Log Group name passed to user_data."
  type        = string
}
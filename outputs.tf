output "vpc_id" {
  description = "ID of the deployed VPC."
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "IDs of the public subnets."
  value       = module.vpc.public_subnet_ids
}

output "private_subnet_ids" {
  description = "IDs of the private subnets."
  value       = module.vpc.private_subnet_ids
}

output "alb_url" {
  description = "HTTP endpoint of the Application Load Balancer."
  value       = "http://${module.alb.alb_dns_name}"
}

output "s3_bucket_name" {
  description = "Name of the S3 application artifacts bucket."
  value       = module.s3.bucket_id
}

output "rds_endpoint" {
  description = "Private RDS MySQL endpoint (host:port)."
  value       = module.rds.db_endpoint
}

output "db_password_ssm_parameter" {
  description = "SSM Parameter Store name storing the RDS master password."
  value       = module.rds.db_password_ssm_parameter_name
}

output "asg_name" {
  description = "Name of the Auto Scaling Group."
  value       = module.compute.asg_name
}

output "log_group_name" {
  description = "CloudWatch Log Group name for application logs."
  value       = module.observability.log_group_name
}

output "sns_alerts_topic_arn" {
  description = "ARN of the SNS operational alerts topic."
  value       = module.observability.sns_topic_arn
}
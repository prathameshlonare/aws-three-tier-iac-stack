output "db_address" {
  description = "RDS hostname without port."
  value       = aws_db_instance.this.address
}

output "db_endpoint" {
  description = "RDS connection endpoint (host:port)."
  value       = aws_db_instance.this.endpoint
}

output "db_port" {
  description = "RDS listening port."
  value       = aws_db_instance.this.port
}

output "db_name" {
  description = "Initial database name."
  value       = aws_db_instance.this.db_name
}

output "db_username" {
  description = "Master database username."
  value       = aws_db_instance.this.username
}

output "db_password_ssm_parameter_name" {
  description = "SSM Parameter Store name holding the DB password."
  value       = aws_ssm_parameter.db_password.name
}

output "db_password_ssm_parameter_arn" {
  description = "ARN of the SSM Parameter holding the DB password."
  value       = aws_ssm_parameter.db_password.arn
}

output "rds_security_group_id" {
  description = "Security Group ID attached to the RDS instance."
  value       = aws_security_group.rds.id
}

output "rds_instance_id" {
  description = "RDS DB instance identifier for CloudWatch alarms."
  value       = aws_db_instance.this.identifier
}
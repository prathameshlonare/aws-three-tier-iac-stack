output "alb_dns_name" {
  description = "Public DNS name of the Application Load Balancer."
  value       = aws_lb.this.dns_name
}

output "alb_arn_suffix" {
  description = "ALB ARN suffix for CloudWatch metrics."
  value       = aws_lb.this.arn_suffix
}

output "target_group_arn" {
  description = "ARN of the application Target Group."
  value       = aws_lb_target_group.app.arn
}

output "target_group_arn_suffix" {
  description = "Target Group ARN suffix for CloudWatch metrics."
  value       = aws_lb_target_group.app.arn_suffix
}

output "alb_security_group_id" {
  description = "Security Group ID attached to the ALB."
  value       = aws_security_group.alb.id
}
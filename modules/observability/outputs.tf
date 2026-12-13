output "log_group_name" {
  description = "CloudWatch Log Group name for application logs."
  value       = aws_cloudwatch_log_group.app.name
}

output "sns_topic_arn" {
  description = "ARN of the SNS operational alerts topic."
  value       = aws_sns_topic.alerts.arn
}
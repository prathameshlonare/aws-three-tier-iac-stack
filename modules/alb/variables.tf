variable "name_prefix" {
  description = "Prefix for ALB, Target Group, and Security Group names."
  type        = string
}

variable "vpc_id" {
  description = "VPC ID where ALB and Target Group reside."
  type        = string
}

variable "vpc_cidr" {
  description = "VPC CIDR block used to restrict ALB outbound traffic to internal targets."
  type        = string
}

variable "public_subnet_ids" {
  description = "List of public subnet IDs across at least 2 AZs for the ALB."
  type        = list(string)
}

variable "app_port" {
  description = "TCP port on which EC2 instances serve HTTP traffic."
  type        = number
  default     = 80
}
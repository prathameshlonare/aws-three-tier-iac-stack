variable "aws_region" {
  description = "AWS region where resources are deployed."
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Project identifier used in resource names and default tags."
  type        = string
  default     = "offshore-mitra"
}

variable "environment" {
  description = "Deployment environment name (dev or prod)."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be either 'dev' or 'prod'."
  }
}

variable "vpc_cidr" {
  description = "IPv4 CIDR block for the VPC."
  type        = string

  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "vpc_cidr must be a valid IPv4 CIDR block (e.g., 10.0.0.0/16)."
  }
}

variable "azs" {
  description = "List of Availability Zones across which subnets are distributed (minimum 2)."
  type        = list(string)

  validation {
    condition     = length(var.azs) >= 2
    error_message = "At least 2 Availability Zones are required for ALB and RDS subnet groups."
  }
}

variable "public_subnet_cidrs" {
  description = "IPv4 CIDR blocks for public subnets, aligned 1:1 with azs."
  type        = list(string)

  validation {
    condition     = length(var.public_subnet_cidrs) == length(var.azs) && alltrue([for c in var.public_subnet_cidrs : can(cidrnetmask(c))])
    error_message = "public_subnet_cidrs must contain valid IPv4 CIDRs and match the length of azs."
  }
}

variable "private_subnet_cidrs" {
  description = "IPv4 CIDR blocks for private subnets, aligned 1:1 with azs."
  type        = list(string)

  validation {
    condition     = length(var.private_subnet_cidrs) == length(var.azs) && alltrue([for c in var.private_subnet_cidrs : can(cidrnetmask(c))])
    error_message = "private_subnet_cidrs must contain valid IPv4 CIDRs and match the length of azs."
  }
}

variable "enable_nat_gateway" {
  description = "Create a single NAT Gateway in the first public subnet for private subnet egress."
  type        = bool
  default     = false
}
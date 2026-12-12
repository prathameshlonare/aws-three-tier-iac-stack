variable "name_prefix" {
  description = "Prefix for resource Name tags."
  type        = string
}

variable "vpc_cidr" {
  description = "IPv4 CIDR block for the VPC."
  type        = string
}

variable "azs" {
  description = "Ordered list of Availability Zones."
  type        = list(string)
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets, matching azs."
  type        = list(string)
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets, matching azs."
  type        = list(string)
}

variable "enable_nat_gateway" {
  description = "When true, creates one NAT Gateway in the first public subnet."
  type        = bool
  default     = false
}
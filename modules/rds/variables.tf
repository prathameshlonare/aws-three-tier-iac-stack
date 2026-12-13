variable "name_prefix" {
  description = "Prefix for RDS, Security Group, and SSM parameter names."
  type        = string
}

variable "vpc_id" {
  description = "VPC ID where the RDS Security Group is created."
  type        = string
}

variable "private_subnet_ids" {
  description = "List of private subnet IDs across at least 2 AZs for the DB subnet group."
  type        = list(string)
}

variable "db_instance_class" {
  description = "RDS instance class (db.t3.micro for Free Tier dev)."
  type        = string
  default     = "db.t3.micro"
}

variable "db_allocated_storage" {
  description = "Allocated storage in GiB."
  type        = number
  default     = 20
}

variable "db_name" {
  description = "Initial MySQL database name (alphanumeric/underscores only)."
  type        = string
  default     = "appdb"
}

variable "db_username" {
  description = "Master database username."
  type        = string
  default     = "admin"
}

variable "multi_az" {
  description = "Enable Multi-AZ standby (false for Free Tier dev, true for prod)."
  type        = bool
  default     = false
}

variable "backup_retention_period" {
  description = "Automated backup retention in days (0 disables automated backups in dev)."
  type        = number
  default     = 0
}

variable "skip_final_snapshot" {
  description = "Skip final snapshot on destroy (true for dev teardown)."
  type        = bool
  default     = true
}

variable "deletion_protection" {
  description = "Prevent accidental RDS deletion (false in dev, true in prod)."
  type        = bool
  default     = false
}
variable "name_prefix" {
  description = "Prefix for S3 bucket naming and tags."
  type        = string
}

variable "force_destroy" {
  description = "Allow Terraform to delete non-empty bucket on destroy (true in dev, false in prod)."
  type        = bool
  default     = false
}
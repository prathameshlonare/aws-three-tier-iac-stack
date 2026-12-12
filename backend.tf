terraform {
  backend "s3" {
    bucket       = "offshore-mitra-tfstate-201158794154"
    key          = "multi-tier/dev/terraform.tfstate"
    region       = "eu-north-1"
    encrypt      = true
    use_lockfile = true
  }
}
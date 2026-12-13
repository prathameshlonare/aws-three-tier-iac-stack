module "vpc" {
  source = "./modules/vpc"

  name_prefix          = local.name_prefix
  vpc_cidr             = var.vpc_cidr
  azs                  = var.azs
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  enable_nat_gateway   = var.enable_nat_gateway
}

module "s3" {
  source = "./modules/s3"

  name_prefix   = local.name_prefix
  force_destroy = var.s3_force_destroy
}

module "rds" {
  source = "./modules/rds"

  name_prefix             = local.name_prefix
  vpc_id                  = module.vpc.vpc_id
  private_subnet_ids      = module.vpc.private_subnet_ids
  db_instance_class       = var.db_instance_class
  db_allocated_storage    = var.db_allocated_storage
  db_name                 = var.db_name
  db_username             = var.db_username
  multi_az                = var.multi_az
  backup_retention_period = var.backup_retention_period
  skip_final_snapshot     = var.skip_final_snapshot
  deletion_protection     = var.deletion_protection
}

module "iam" {
  source = "./modules/iam"

  name_prefix       = local.name_prefix
  aws_region        = var.aws_region
  s3_bucket_arn     = module.s3.bucket_arn
  ssm_parameter_arn = module.rds.db_password_ssm_parameter_arn
  log_group_name    = local.log_group_name
}

module "alb" {
  source = "./modules/alb"

  name_prefix       = local.name_prefix
  vpc_id            = module.vpc.vpc_id
  vpc_cidr          = var.vpc_cidr
  public_subnet_ids = module.vpc.public_subnet_ids
  app_port          = var.app_port
}

module "observability" {
  source = "./modules/observability"

  name_prefix             = local.name_prefix
  log_group_name          = local.log_group_name
  log_retention_days      = var.log_retention_days
  alb_arn_suffix          = module.alb.alb_arn_suffix
  target_group_arn_suffix = module.alb.target_group_arn_suffix
  rds_instance_id         = module.rds.rds_instance_id
  alert_email             = var.alert_email
}

module "compute" {
  source = "./modules/compute"

  name_prefix              = local.name_prefix
  project_name             = var.project_name
  environment              = var.environment
  aws_region               = var.aws_region
  vpc_id                   = module.vpc.vpc_id
  private_subnet_ids       = module.vpc.private_subnet_ids
  alb_security_group_id    = module.alb.alb_security_group_id
  rds_security_group_id    = module.rds.rds_security_group_id
  target_group_arn         = module.alb.target_group_arn
  iam_instance_profile_arn = module.iam.instance_profile_arn
  instance_type            = var.instance_type
  app_port                 = var.app_port
  asg_min_size             = var.asg_min_size
  asg_desired_capacity     = var.asg_desired_capacity
  asg_max_size             = var.asg_max_size
  db_host                  = module.rds.db_address
  db_port                  = module.rds.db_port
  db_name                  = module.rds.db_name
  db_username              = module.rds.db_username
  ssm_param_name           = module.rds.db_password_ssm_parameter_name
  s3_bucket_id             = module.s3.bucket_id
  log_group_name           = module.observability.log_group_name
}
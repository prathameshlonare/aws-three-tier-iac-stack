# Incident RCA: S3 Remote State Upload Failure & Stale Lock Recovery

| Field | Detail |
| :--- | :--- |
| **Date** | 2026-12-13 |
| **Severity** | Low (no impact to live AWS resources; state sync delayed ~2 minutes) |
| **Component** | Terraform S3 Backend (`<tfstate-bucket>/multi-tier/dev/terraform.tfstate`) |
| **Status** | Resolved |

---

## Impact

- All `50` AWS resources provisioned cleanly (`aws_autoscaling_group` finished creation).
- Terraform exited `1` before uploading state to S3, writing `errored.tfstate` (`113,826` bytes) locally and leaving a stale `.tflock` lock in S3.

---

## Root Cause

A transient local DNS lookup failure blocked the final S3 `PutObject` and `.tflock` delete calls right after `terraform apply` finished creating resources:

```text
Put "https://<tfstate-bucket>.s3.eu-north-1.amazonaws.com/multi-tier/dev/terraform.tfstate?x-id=PutObject":
dial tcp: lookup <tfstate-bucket>.s3.eu-north-1.amazonaws.com: no such host
```

---

## Timeline

1. **Apply Start**: Acquired S3 `.tflock` (`71591b52-1fb8-8a23-f347-f604611c4963`) via `If-None-Match: *`.
2. **Apply Completion (+6m 30s)**: All `50` resources created; S3 state upload and lock release failed on DNS lookup; `errored.tfstate` written locally.
3. **Lock Detection (+7m 30s)**: `terraform state push errored.tfstate` failed with `412 PreconditionFailed`, identifying Lock ID `71591b52-1fb8-8a23-f347-f604611c4963`.
4. **Recovery (+8m 10s)**: Confirmed no active Terraform process remained, unlocked state, pushed `errored.tfstate` to S3, and deleted the local fallback file.
5. **Verification (+8m 50s)**: `terraform output -json` and live `/health` + `/` checks returned `200 OK`.

---

## Resolution Commands

```bash
# 1. Inspect the lock error to confirm Lock ID, Who, and Operation
terraform state push errored.tfstate

# 2. Release only after verifying the lock owner process is dead
terraform force-unlock -force 71591b52-1fb8-8a23-f347-f604611c4963

# 3. Sync local fallback state to S3, then remove the local copy
terraform state push errored.tfstate
rm errored.tfstate
```

---

## Action Items

- Keep `*.tfstate` in `.gitignore` so `errored.tfstate` is never committed during recovery.
- Verify `terraform state push` exits `0` before deleting `errored.tfstate`.
- Check Lock `Who`, `Operation`, and `Created` timestamp before running `terraform force-unlock`.

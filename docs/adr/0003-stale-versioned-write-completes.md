# A stale versioned write completes

A write whose `sync.version` is lower than the version stored for the same **Sync ID** resolves `{ status: 'completed' }`, and the store keeps the newer version. Both HealthKit and Health Connect drop such writes natively. `completed` on a versioned write means "the store now holds this Sync ID at this version or newer". That makes it convergence, not the fake success ADR-0001 forbids, and offline retry queues can replay old writes harmlessly.

## Considered Options

- **A per-item `superseded` outcome:** needs an extra read-back query on every write, and with write-only access it could only report `unverifiable`.
- **Reject stale writes:** offline retry queues would throw on writes that are harmless.

# Deletes act on whole Records and report only what the store can observe

`deleteRecordsByIds` accepts **Record** identities only. A **Record child** is removed by passing its parent explicitly, because its id may be synthetic and deleting it would silently remove its siblings (#52). Deletes are best-effort, not atomic. The deleted count is `known` where the store reports one (iOS) and `unverifiable` where it doesn't (Android, where Health Connect silently skips ids the app doesn't own). On iOS, a delete-by-ID whose known count is 0 rejects, because the caller named specific records and none matched. A time-range delete that matches nothing still completes.

`deleteRecordsBySyncIds` also completes when nothing matches (#163). Record identities come from records the app has just read, but sync ids come from the app's own database, often in a retry after the record is already gone. The app wanted it gone, so rejecting would only make every iOS caller catch `not-found` and treat it as success.

## Considered Options

- **All-or-nothing delete-by-ID** (promised in #52): would need an ownership check on every id before deleting, which Health Connect doesn't expose. On both stores the check and the delete are two steps, so another app can change the store in between.

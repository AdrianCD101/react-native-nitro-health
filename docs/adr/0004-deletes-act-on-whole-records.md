# Deletes act on whole Records and report only what the store can observe

`deleteRecordsByIds` accepts **Record** identities only. A **Record child** is removed by passing its parent explicitly, because its id may be synthetic and deleting it would silently remove its siblings (#52). Deletes are best-effort, not atomic. The deleted count is `known` where the store reports one (iOS) and `unverifiable` where it doesn't (Android, where Health Connect silently skips ids the app doesn't own). On iOS, a delete-by-ID whose known count is 0 rejects, because the caller named specific records and none matched. A time-range delete that matches nothing still completes.

`deleteRecordsBySyncIds` also completes when nothing matches (#163). Record identities come from records the app has just read, but sync ids come from the app's own database, often in a retry after the record is already gone. The app wanted it gone, so rejecting would only make every iOS caller catch `not-found` and treat it as success.

On iOS, a nutrition **Record** has one HealthKit permission per nutrient, and HealthKit won't delete a nutrient whose write access is off. A delete, or a versioned re-save that drops a nutrient, that would leave one behind changes nothing and rejects with `permission-required`, naming the nutrient. If the nutrient's read access is off too, HealthKit hides it even from the app that saved it. The delete then completes, and the nutrient stays in the store.

The distance and active energy that `saveWorkout` wrote are part of the workout. Deleting it removes them, a re-save replaces or drops them, and either one rejects with `permission-required` and changes nothing if it would have to leave one behind. Distance the app saved separately is not part of the workout and stays. On Android, the library sees a total only if the app may still read or write its data type, and a delete by sync id needs write access to find one. Without that, the workout is deleted and the total stays. A re-save on Android looks for dropped totals up to a day around the workout's new time.

## Considered Options

- **Delete the nutrients HealthKit allows:** rejected because the rest would stay in the user's totals with no **Record** left to delete them by.
- **All-or-nothing delete-by-ID** (promised in #52): would need an ownership check on every id before deleting, which Health Connect doesn't expose. On both stores the check and the delete are two steps, so another app can change the store in between.

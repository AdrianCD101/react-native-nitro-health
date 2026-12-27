# Nitro Health

One React Native API for reading and writing a user's health data in Apple HealthKit (iOS) and Health Connect (Android).

## Language

### Identity

**Record**:
One item the health store keeps as a unit. A **Record** is what gets deleted and what a change reports.
_Avoid_: uuid, entry

**Record child**:
A reading or stage stored inside a parent **Record**. It can't be deleted on its own, and its id may be synthetic and unstable.
_Avoid_: child sample, sub-record

**Sample**:
One item a read returns, either a whole **Record** or a **Record child**, with its time, **Origin** and recording method.
_Avoid_: reading, entry (as a general term)

**Sync ID**:
The logical identity the app chooses for a write. It stays the same across versioned re-saves, while the **Record**'s own id can change.
_Avoid_: client record id, external id

### Provenance

**Origin**:
The app that recorded a **Sample**, identified by a platform-native id (bundle id on iOS, package name on Android). An **Origin** is only meaningful on the platform that recorded it.
_Avoid_: source, data source

**Own origin**:
The **Origin** the calling app's own writes are recorded under. Only **Records** with this **Origin** can be deleted.
_Avoid_: caller-owned, self

### Change tracking

**Changes token**:
An opaque, durable checkpoint in one data type's change history on one device. Apps store it between runs.
_Avoid_: change token, checkpoint, anchor

**Change**:
One **Record** created, updated or deleted since a **Changes token**. A created or updated **Change** carries the **Record**'s complete current content.
_Avoid_: delta, diff

**Cursor**:
An opaque, short-lived continuation of one paged read. It is never stored.
_Avoid_: page token

**Change notification**:
A hint that some data types may have **Changes**. It carries no **Records** and can be delayed, duplicated or coalesced.
_Avoid_: delivery, event

### Access

**Availability**:
Whether the health service can be used on this device right now, and what the user must do if it can't.
_Avoid_: support, installed

**Permission**:
Read or write access to one data type.
_Avoid_: scope, grant

**Additional access**:
Access beyond **Permissions** that extends when or how far back reads reach: background reads and history reads.
_Avoid_: extra permission, special permission

**Capability**:
How **Change notifications** reach the app on this device, and which **Additional access** applies.
_Avoid_: feature, support

**Unverifiable**:
The answer when the platform won't disclose a fact, such as an iOS read **Permission** or an Android deleted count. It is never guessed.
_Avoid_: unknown, denied

### Errors

**Error code**:
The stable reason a call failed, with the same meaning on both platforms. Apps branch on it; the message is for people.
_Avoid_: error type, error status

### Sleep

**Sleep session**:
One period of sleep treated as a unit, optionally divided into **Stages**.
_Avoid_: sleep record

**Session envelope**:
The **Sample** that marks a **Sleep session**'s overall start and end.
_Avoid_: in-bed sample

**Stage**:
A **Sample** covering one interval of a **Sleep session** in a single sleep state.
_Avoid_: phase, segment

### Activity

**Activity summary**:
One **Day** of the user's Activity rings (Move, Exercise and Stand), with the goals that applied that day. Only iOS has them. A missing summary or goal means there is none, never zero.
_Avoid_: ring data, daily goals

### Statistics

**Statistics**:
Aggregates computed by the health store (sum, average, minimum, maximum, duration) over **Buckets**.
_Avoid_: aggregation, totals

**Bucket**:
One time window in a **Statistics** result. A missing **Bucket** means no data, never zero.
_Avoid_: interval, period

**Day**:
One calendar day in a time zone, from its first instant to the next day's. A clock change makes it shorter or longer than 24 hours.
_Avoid_: date, 24-hour period

**Statistics-only data type**:
A data type that exists only as **Statistics**, with no **Samples** of its own (basal and total energy, nutrient totals).
_Avoid_: aggregate-only, derived type

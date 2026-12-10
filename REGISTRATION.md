## Registration rollout

The public catalogue is at `/user.html`. The administrative entry is at `/index.html`.
Google sign-in is required to apply. A Google UID and an Indian WhatsApp number can each
be used once per course. A request starts at `new`. An administrator can confirm it
individually or assign it to a batch. The learner sees the approval, batch date and time in My Learning.

### Before publishing the pages

1. Export the current Realtime Database rules for rollback. This repository contains
   only the education module. Merge the five entries from `education.rules.json`
   into the active rules of the configured database. Review inherited grants at the
   root and ancestor paths. A permissive parent grant overrides child restrictions.
   Keep unrelated application rules. The emulator configuration is for local tests.
2. Check existing admin UIDs have the boolean value `true` under `admins`.
   Use a trusted Firebase console or Admin SDK account to provision roles.
3. Check legacy applications have ownerUid, courseId, mobile and a corresponding
   mobileIndex entry. Resolve missing indices, duplicate legacy applications or
   orphan reservations with the temple before enabling registration. Existing index
   entries containing the owner's UID remain supported.
4. Schedule the cutover with registration disabled. Publish the merged rules, deploy
   both pages, check Google is enabled and the web host is an authorized Firebase Auth
   domain, then enable registration using the admin Courses tab. Verify anonymous
   browsing, sign-in and approval with a designated test course on the live host.
5. For rollback, turn registration off first. Keep the new index entries in place.
   Review index values and rules before restoring an older writer.

### Emulator regression

With Firebase CLI, Java and Node installed, run from the repository root:

```sh
firebase emulators:exec --config firebase.emulator.json --only database --project demo-education "node tests/registration.mjs"
```

The suite resets the local demo namespace. It exercises parallel application writes,
unique phone reservation, legacy reservations, private reads and administrator approval.

### Existing database rules and first-level courses

The public registration switch defaults to open for courses marked open when the
setting is absent. Explicit false pauses applications. Level 1 has no prerequisite.
The course editor removes stale Level 1 prerequisites when saving. Later levels keep
their configured completion requirements.

When the existing rules deny the owner-scoped list query, the portal reads individual
owned records. It uses the existing two-step reservation protocol until the new rules
are published. A disconnected legacy request can leave a reservation. Retrying with
the same Google account and number can finish that request. Publishing the supplied
rules enables atomic registration and server-enforced eligibility.

### Sequential levels

In the admin Levels tab, create the next missing level. Select its immediate predecessor when there are multiple courses at the previous level. Save the draft, activate it, and choose open when accepting applications. In Registrations, mark the learner's confirmed enrollment complete after they finish the course. The learner can then register for the next open level. Completion does not enroll them automatically.

Before rollout, review existing courses above level one for missing or incorrect prerequisites. Save corrected courses through the editor, which stores level numbers as integers. Deploy the merged database rules before publishing the pages. IndexedDB caches the public catalogue only. Enrollment and completion use Firebase.

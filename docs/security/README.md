# Security

| File                           | Contents                                                                                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [guardrails.md](guardrails.md) | Threat model, sign-in and roles, draft Firestore and Storage rules, forms, uploads, headers, privacy, lab isolation, incidents, release checklists and rules for AI agents |
| [review-log.md](review-log.md) | The independent security review: first review, recheck and final check                                                                                                     |

## Status

- Version: draft 3. Passed the independent review on 2026-12-14.
- The Firestore and Storage rules are drafts. They must be tested against the Firebase emulator before launch.
- 26 decisions are open. They are listed at the end of [guardrails.md](guardrails.md#open-decisions).

## Known low findings to fix during development

1. The limit that the CV processing function only writes `cvStatus` must be enforced in code, because IAM cannot limit writes to one field. Also name the function that sends the notification email.
2. Remove a stale `directory` comment in the rules.
3. Staged-file metadata must be set by the server, never taken from the uploader.

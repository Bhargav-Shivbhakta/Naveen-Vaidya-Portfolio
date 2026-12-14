# Security

| File                           | Contents                                                                                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [guardrails.md](guardrails.md) | Threat model, sign-in and roles, draft Firestore and Storage rules, forms, uploads, headers, privacy, lab isolation, incidents, release checklists and rules for AI agents |
| [review-log.md](review-log.md) | The independent security review: first review, recheck and final check                                                                                                     |

## Status

- Version: draft 5. Passed the independent review on 2026-12-14 (five rounds: review, recheck, final check, v4 check, v5 check).
- The Firestore and Storage rules are drafts. They must be tested against the Firebase emulator before launch.
- Decisions were made on 2026-12-14: all proposals accepted, and two-step sign-in is required for every account. Items that need SDSU (domain, privacy notice, records schedule, FERPA review), the mail provider and the two project owners are still open.

## Known low findings to fix during development

1. Name the function that keeps `accountLabs` (the labs each user belongs to) in sync, since two-step sign-in resets depend on it.
2. Use a rolling 24-hour window for the shared export limit instead of a midnight reset.
3. After a two-step sign-in reset, re-enrolment must restore every lab the user belongs to, not just one.
4. The export limit and alert levels are starting values to tune in staging.

# 0001. Next.js on Firebase

- Status: accepted
- Date: 2026-12-13

## Context

The professor must edit all content himself, members need a private app, and other SDSU labs should be able to reuse the platform.

## Decision

Use Next.js on Firebase App Hosting, with Firebase Authentication, Cloud Firestore, Cloud Storage and Cloud Functions.

## Consequences

- One hosting and auth provider for all three products.
- Access control lives in Firestore and Storage security rules, which must be tested.

# 0002. One platform, separate data per lab

- Status: accepted
- Date: 2026-12-13

## Context

The platform should be adoptable by any SDSU lab.

## Decision

Store each lab's data under `labs/{labId}/...` and enforce in security rules that members can reach only their own lab.

## Consequences

- Every query and rule is scoped by lab.
- A lab can change its name, logo, accent colour and header style, but not fonts, spacing or accessibility rules.

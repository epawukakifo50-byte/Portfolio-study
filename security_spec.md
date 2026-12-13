# Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Global Deny by Default**: Any path not explicitly matched is rejected (`allow read, write: if false;`).
2. **Verified Identity**: All authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates document IDs via `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. **PII Isolation**: User email addresses are isolated in `/users/{userId}/private/{docId}` and readable only by the owner (`request.auth.uid == userId`) or a verified admin.
5. **Anti-Privilege Escalation**: Users creating their profile in `/users/{userId}` can only assign `role == 'student'` unless they are the bootstrapped admin (`epawukakifo50@gmail.com`). Only verified admins can update a user's `role`.
6. **Project Ownership & Moderation Gate**: Students can only create projects where `authorId == request.auth.uid` and initial `status == 'pending'`. Only moderators or admins can transition `status` to `'approved'` or `'rejected'`.
7. **Temporal Integrity**: `createdAt` must equal `request.time` on `create` and remain immutable on `update`; `updatedAt` must equal `request.time` on every write.
8. **Secure List Queries**: Every `allow list` rule evaluates `existing()` fields without calling `get()` or `exists()`.

## 2. The "Dirty Dozen" Payloads
1. **Payload 1 (Self-Admin Escalation on Create)**: User creates `/users/u1` with `role: "admin"` from non-admin email.
2. **Payload 2 (Shadow Field Injection on Project)**: User creates `/projects/p1` with extra field `isFeatured: true`.
3. **Payload 3 (Unverified Email Spoof)**: Attacker with `email: "epawukakifo50@gmail.com"` and `email_verified: false` tries to approve a project.
4. **Payload 4 (PII Cross-Read)**: User `u2` attempts `get` on `/users/u1/private/info`.
5. **Payload 5 (Direct Approved Project Creation)**: Student creates `/projects/p1` with `status: "approved"` bypassing moderation.
6. **Payload 6 (Author Impersonation)**: User `u1` creates `/projects/p1` with `authorId: "u2"`.
7. **Payload 7 (Immutable Field Mutation)**: Author updates `createdAt` or `authorId` on `/projects/p1`.
8. **Payload 8 (Fake Client Timestamp)**: Client sends `createdAt` in the past or future instead of `request.time`.
9. **Payload 9 (Denial of Wallet Oversized String)**: Attacker sends 600KB `concept` string to `/projects/p1`.
10. **Payload 10 (ID Poisoning)**: Attacker creates `/projects/invalid$id!@#` or 200-char ID.
11. **Payload 11 (Cross-User Message Tampering)**: User `u3` tries to update `replyText` on a message where `recipientId == "u1"`.
12. **Payload 12 (Orphaned Message Creation)**: User creates a message referencing a non-existent `projectId`.

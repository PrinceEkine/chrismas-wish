# Security Specification — Christmas Wishes Firestore Rules

## 1. Data Invariants

1. Every document in `wishes/{wishId}` MUST contain exactly the keys `visitorName`, `wishText`, and `createdAt` (no shadow or injected fields).
2. `visitorName` must be a non-empty string with length `1..80`.
3. `wishText` must be a non-empty string with length `1..280`.
4. `createdAt` must equal `request.time` (server-generated timestamp only).
5. `wishId` must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
6. Only a verified administrator (`request.auth.token.email == 'princedagogoekine@gmail.com' && request.auth.token.email_verified == true` or existence in `/admins/{uid}`) may `get`, `list`, or `delete` wishes.
7. Wishes are immutable after creation (`allow update: if false`).
8. Visitors cannot read, scrape, or alter `/admins/{userId}` documents (clients may only read their own doc; no client writes).
9. No catch-all path outside `/wishes/{wishId}` and `/admins/{userId}` permits access.

## 2. The "Dirty Dozen" Malicious Payloads (All Must Yield PERMISSION_DENIED)

1. **Ghost/Shadow Field**: `{ visitorName: "Sam", wishText: "Peace", createdAt: <serverTime>, isAdmin: true }`
2. **Oversized Wish Text**: `{ visitorName: "Sam", wishText: "<281+ chars>", createdAt: <serverTime> }`
3. **Oversized Visitor Name**: `{ visitorName: "<81+ chars>", wishText: "Joy", createdAt: <serverTime> }`
4. **Empty Wish Text**: `{ visitorName: "Sam", wishText: "", createdAt: <serverTime> }`
5. **Empty Visitor Name**: `{ visitorName: "", wishText: "Joy", createdAt: <serverTime> }`
6. **Spoofed Client Timestamp**: `{ visitorName: "Sam", wishText: "Joy", createdAt: "2020-01-01T00:00:00Z" }`
7. **Wrong Field Type**: `{ visitorName: 12345, wishText: ["Joy"], createdAt: <serverTime> }`
8. **Missing Required Field**: `{ visitorName: "Sam", createdAt: <serverTime> }`
9. **ID Poisoning**: Creating `wishes/invalid$id!with/spaces` or a 150-char document ID
10. **Unauthorized Read/List**: Unauthenticated or non-owner user running `getDocs(collection(db, 'wishes'))`
11. **Spoofed Unverified Admin Email**: User signed in with `email == 'princedagogoekine@gmail.com'` and `email_verified == false` attempting to read `wishes`
12. **Self-Assigned Admin Escalation**: Non-admin user writing `{ role: "owner" }` to `/admins/{theirUid}`

## 3. Verification Matrix

- Valid guest `create` on `/wishes/{validId}` with exact fields and `serverTimestamp()` → **ALLOW**
- Guest `get` / `list` / `update` / `delete` on `/wishes/*` → **DENY**
- Verified owner `get` / `list` / `delete` on `/wishes/*` → **ALLOW**
- Unverified matching email `list` on `/wishes` → **DENY**
- Non-owner signed-in user `list` / `get` / `delete` on `/wishes/*` → **DENY**
- Any client `create` / `update` / `delete` on `/admins/*` → **DENY**

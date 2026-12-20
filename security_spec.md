# Security Specification — AG Organizing & Cleaning Services LLC

## 1. Data Invariants

1. **Public Catalog vs. Private PII**: `settings/pricingConfig`, `locations`, `gallery`, and `reviews` are publicly readable, but strictly writable only by a verified Owner (`isOwner()`).
2. **PII Isolation (`users/{userId}`)**: User documents contain `email` and `address`. Reads (`get`) are strictly restricted to the owning user (`request.auth.uid == userId`) or `isOwner()`. Listing all users is strictly `isOwner()` only.
3. **No Role Escalation**: A customer creating `users/{userId}` MUST have `role == 'customer'` and `userId == request.auth.uid`. Updates to `users/{userId}` by a customer MUST NOT modify `role` or `createdAt` (`affectedKeys().hasOnly(['name', 'email', 'address', 'updatedAt'])`).
4. **Quote Ownership & Terminal State Locking (`quotes/{quoteId}`)**:
   - Every quote's `userId` MUST match `request.auth.uid` on creation, and `status` MUST be `'draft'` or `'submitted'` (never `'reviewed'` on creation by a customer).
   - `allow list` strictly evaluates `resource.data.userId == request.auth.uid || isOwner()` — never delegates query scoping to the client.
   - A customer can ONLY update a quote when `existing().status == 'draft'`, and ONLY via `affectedKeys().hasOnly(['status', 'updatedAt'])` to transition `draft -> submitted`. Once `submitted` or `reviewed`, customers cannot alter pricing, details, or status.
   - Only `isOwner()` can transition a quote to `'reviewed'`.
5. **Temporal Integrity & Bounded Payloads**:
   - All `createdAt` timestamps on create MUST equal `request.time`; all `updatedAt` timestamps on update MUST equal `request.time`.
   - Every string field enforces explicit `.size()` bounds matching `firebase-blueprint.json`.
   - `quotes.breakdown` list is strictly bounded (`size() <= 30`) with element type checking.
   - Single-document paths enforce `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).
6. **Verified Email Gate**: All authenticated write operations require `request.auth.token.email_verified == true`, including bootstrapped owner recognition (`ariadnagarcia522@outlook.com`).

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Class | Target Path & Action | Malicious Payload | Expected Result |
|---|---|---|---|---|
| 1 | Self-Promotion to Owner | `CREATE /users/{uid}` | `{ name: "Mallory", email: "m@x.com", address: "1 St", role: "owner", createdAt: serverTime, updatedAt: serverTime }` | `PERMISSION_DENIED` |
| 2 | Role Escalation via Update | `UPDATE /users/{uid}` | `{ role: "owner", updatedAt: serverTime }` | `PERMISSION_DENIED` |
| 3 | Ghost / Shadow Field Injection | `CREATE /quotes/{id}` | Valid quote + `{ isDiscounted: true }` | `PERMISSION_DENIED` |
| 4 | PII Blanket Read | `GET /users/victim-uid` (as attacker) | Read another user's email & address | `PERMISSION_DENIED` |
| 5 | Unscoped List Scraping | `LIST /quotes` (without owner/uid match) | Customer reading quotes where `resource.data.userId != request.auth.uid` | `PERMISSION_DENIED` |
| 6 | Identity Spoofing on Quote | `CREATE /quotes/{id}` | `{ userId: "victim-uid", ... }` by attacker | `PERMISSION_DENIED` |
| 7 | Terminal State Tampering | `UPDATE /quotes/{id}` (customer on `submitted` quote) | `{ status: "draft", total: 1, updatedAt: serverTime }` | `PERMISSION_DENIED` |
| 8 | State Shortcutting to Reviewed | `CREATE /quotes/{id}` (customer) | `{ ..., status: "reviewed" }` | `PERMISSION_DENIED` |
| 9 | Value Poisoning (Oversized String) | `CREATE /quotes/{id}` | `{ ..., summaryText: "A".repeat(2000) }` | `PERMISSION_DENIED` |
| 10 | Array Bombing | `CREATE /quotes/{id}` | `{ ..., breakdown: Array(100).fill({ label: "x", amount: 1 }) }` | `PERMISSION_DENIED` |
| 11 | Client-Forged Timestamp | `CREATE /quotes/{id}` | `{ ..., createdAt: "2020-01-01T00:00:00Z" }` (not `request.time`) | `PERMISSION_DENIED` |
| 12 | Unverified Admin Email Spoof | `WRITE /settings/pricingConfig` | Auth token `{ email: "ariadnagarcia522@outlook.com", email_verified: false }` | `PERMISSION_DENIED` |

# Security Specification

## 1. Data Invariants
- **Identity Invariant**: A user's profile can only be modified by the matching authenticated user ID.
- **Role Alteration Guard**: A regular user cannot escalate their privilege or self-assign the `admin` role.
- **Resource Integrity**: Leader profiles, event descriptions, and chapter patron configurations can only be created or modified by users validated as administrators.
- **RSVP Constraint**: When a user RSVPs, their email in the request must match their authentication email token.

## 2. The Dirty Dozen (Malicious Payloads)
1. **Privilege Escalation**: Non-owner/non-admin trying to update `/users/someUser` to `role: 'admin'`.
2. **Anonymous Write**: Attempting to register or create a profile without being authenticated.
3. **Identity Impersonation**: Creating a user document where the user ID does not match the authenticated user UID.
4. **Event Poisoning**: Unauthenticated or non-admin user trying to create or delete a chapter event document under `/events/*`.
5. **RSVP Email Spoofing**: User "alice@elc.com" attempting to RSVP to an event by adding "bob@elc.com" to the `registeredEmails` array.
6. **Malicious Leadership Modification**: A non-admin user attempting to overwrite `/leaders/lead-1`.
7. **Patron Fraud**: A regular member attempting to replace `/patrons/current` with custom information.
8. **Malicious Post Forgery**: Trying to create a forum post with `userEmail` differing from the authenticated user's email.
9. **Forum Like Hijacking**: Attempting to modify another user's post content or tamper with the `likedBy` array in a disallowed manner.
10. **Admin Bypass Attack**: Non-admin attempting to register as Admin without submitting the valid Admin Code.
11. **Timestamp Spoofing**: Attempting to supply arbitrary client-side timestamps instead of `request.time` for creation times.
12. **System Config Tampering**: Attempting to delete critical chapter patron credentials under `/patrons/*`.

## 3. Rules Implementation Plan
We will draft standard rules that address these constraints.
Since we draft and compile rules matching the Firestore Enterprise database, we will deploy standard, optimized security rules checking user identity and administrative status.

Let's construct the firestore rules to support user registrations, logins, and chapter resources securely.

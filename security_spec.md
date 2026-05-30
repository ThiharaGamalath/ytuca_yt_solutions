# Security Specification for YTUCA YT Solutions Firestore

## 1. Data Invariants
- **Wallet Invariant**: A user's wallet balance can only be created at exactly zero (`0`).
- **Reward Balance Alignment**: A user's wallet balance can only be updated in two fashions: (a) non-financial edits (no balance change), or (b) balance increases that are atomically paired in a batch with a newly written `/users/{userId}/completed_watches/{videoId}` document yielding the exact same reward amount.
- **Admin Invariance**: Only an existing admin or the hardcoded bootstrapped owner (`samwicks5740@gmail.com`) can authorize new admins or publish/modify video campaigns.
- **Completed Watch Immutability**: All records in the `completed_watches` subcollection are write-once; they cannot be modified or deleted.
- **Audience Locality Isolation**: A user must view the video campaign targeting their active selected VPN country. (Simulated at client side with secure validation).

## 2. The "Dirty Dozen" Payloads (Exploit Scenarios)
1. **Initial Wealth Exploit**: Register a new user profile with a starting balance of Rs. 50,000.
2. **Shadow Balance Update**: Manually update user wallet balance from Rs. 0 to Rs. 100 without any watch history written.
3. **Ghost Reward Exploitation**: Update user wallet balance by Rs. 20 and submit a related `CompletedWatch` claim with a mismatched reward of only Rs. 5.
4. **Identity Hijacking**: Try to modify another user's profile metadata or balance.
5. **Private Profile Exposure**: Try to read another user's private wallet and profile details as a normal authenticated user.
6. **Watch History Forgery**: Inject a completed watch record for another user's ID.
7. **Finished Watch Replay**: Attempt to update or delete a completed watch log.
8. **Campaign Tampering**: As a regular user, attempt to update a video campaign reward to Rs. 1,000.
9. **Fake Video Inject**: Inject a video campaign as a malicious normal user.
10. **Unauthorized Admin Elevation**: Create a document in `/admins/` to declare oneself as a system administrator.
11. **Spoofed Admin Injection**: Attempt to create an admin entry with email `samwicks5740@gmail.com` but with `email_verified` as `false`.
12. **Denial of Wallet Document Flooding**: Write a 1.5MB junk-character string as a document ID to crash or bloated database costs.

## 3. Test Runner Design for Rules
The Firestore configuration and schema blocks are verified in our client queries and atomic write operations. During execution, any operation violating these checks returns `PERMISSION_DENIED`.

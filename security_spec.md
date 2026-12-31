# Security Specification — Peace Seeds Survey (`surveyResponses`)

## 1. Data Invariants
1. **Strict Anonymity (PII Isolation):** Survey submissions MUST NOT contain names, emails, addresses, phone numbers, or arbitrary shadow fields. Only the exact 37 documented questionnaire fields are permitted.
2. **Consent & Eligibility Gate:** Every stored record MUST have `consent == 'yes'`, `q2LivesInNRW == 'yes'`, and integer `q1Age` between `1` and `120`.
3. **Immutable Submissions:** Once created, survey responses cannot be modified (`allow update: if false`).
4. **Researcher-Only Reads & Deletes:** Public/anonymous visitors and arbitrary signed-in users CANNOT read, list, or delete any survey response. Only the verified researcher email (`knhp2111@gmail.com` with `request.auth.token.email_verified == true`) can `get`, `list`, or `delete`.
5. **Bounded Types & Sizes:** Every string has strict `.size()` caps matching `firebase-blueprint.json` (`200` for Other fields, `1000` for open-ended Q9/Q15, `20` for `surveyVersion`). Every array enforces its questionnaire maximum (`<= 3` for Q7/Q8/Q10/Q12/Q13, `<= 4` for Q14a, `<= 9` for Q4, `<= 11` for Q5) and validates elements against static allowlists via `.hasOnly(...)`.
6. **Temporal Integrity:** `createdAt` MUST strictly equal `request.time`.
7. **Path Hardening:** Single-document `get`, `create`, and `delete` enforce `isValidId(responseId)` (`^[a-zA-Z0-9_-]+$`, `<= 128`).

## 2. The "Dirty Dozen" Attack Payloads (All MUST return `PERMISSION_DENIED`)
1. **Shadow Field Injection:** Valid payload + `"isAdmin": true`.
2. **PII Injection:** Valid payload + `"email": "alice@example.com"`.
3. **Non-Consent Bypass:** `consent: "no"`.
4. **NRW Eligibility Bypass:** `q2LivesInNRW: "no"`.
5. **Age Type Poisoning:** `q1Age: "twenty-five"` or `q1Age: 999`.
6. **Oversized Open Text (Denial of Wallet):** `q9OwnIdea` with 1001+ characters.
7. **Array Limit Bypass:** `q7Motivations` with 4 items (max is 3) or `q14aUsefulFeatures` with 5 items (max is 4).
8. **Invalid Option Poisoning:** `q3MarketplaceUse: "Hacked"` or `q10Unsure: ["invalid"]`.
9. **Client-Spoofed Timestamp:** `createdAt` set to a fixed past date instead of `request.time`.
10. **ID Poisoning:** Document ID containing spaces, slashes, or length > 128.
11. **Unauthorized Read / List / Delete:** Unauthenticated or non-researcher signed-in user attempting `get`, `list`, or `delete` on `/surveyResponses`.
12. **Unverified Email Spoofing:** Signed-in user with `email == "knhp2111@gmail.com"` and `email_verified == false` attempting `list` or `delete`.

## 3. Prototype User Signups (`prototypeUsers`)
- **Strict Keys:** Only `['email', 'username', 'role', 'createdAt']` allowed; `role` MUST equal `'user'`.
- **PII Isolation:** Public visitors can only `create` (informational signup); `get`, `list`, and `delete` are strictly restricted to the verified researcher email (`knhp2111@gmail.com`). Updates are forbidden (`allow update: if false`).
- **Temporal & Size Validation:** `email` (`5..254`, email pattern), `username` (`1..80`), `createdAt == request.time`.

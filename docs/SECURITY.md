# AFTERHOURS — Security and Safety Baseline

## Secrets
- Never commit `.env`, service-role keys, OAuth client secrets, Apple private keys, signing credentials or webhook secrets.
- `EXPO_PUBLIC_*` variables are embedded in the client and must never contain privileged secrets.
- Supabase publishable/anon keys are designed for client use only when RLS and server authorization are correctly configured.
- Rotate any credential that is accidentally committed; deleting it in a later commit does not make it safe.

## Authorization and data
- Enable RLS on every table exposed through the Supabase API.
- Deny access by default and add narrow policies per operation.
- Users may edit only their own permitted profile fields and content.
- Keep age-verification evidence and sensitive identity data outside public profile tables.
- Use server-side functions for privileged writes and reward issuance.
- Test cross-user access denial, blocked-user restrictions and unauthorized room access.

## Age assurance and minors
- Product eligibility is 16–25 inclusive; verification is server-side.
- A typed date of birth is not verification.
- Use a privacy-preserving, jurisdiction-appropriate age-assurance vendor after legal and privacy review.
- Minimize collection and retention of age-related data.
- Provide stricter defaults and protections for users aged 16–17.
- Do not launch features that create uncontrolled adult-to-minor discovery or contact.

## User-generated content
- Provide report and block actions wherever users encounter other users or their content.
- Validate uploads by actual content type, file size and ownership.
- Use moderation queues, escalation procedures and audit records.
- Rate-limit posting, comments, follows, room creation and authentication attempts.
- Establish retention, appeals and account deletion procedures before public launch.

## Game integrity
- Server-authoritative scoring for competitive games.
- Validate session membership, allowed moves, timing windows and state transitions.
- Never accept client-submitted currency, achievements or leaderboard totals as authoritative.
- Add replay/idempotency protection to reward-granting operations.

## Release checklist
- [ ] RLS enabled and negative tests passing for every exposed table
- [ ] No privileged keys in source, build artifacts or app config
- [ ] Age-assurance and under-18 protections reviewed
- [ ] Report/block and moderation workflow operational
- [ ] Upload validation and rate limits enabled
- [ ] Account deletion and privacy disclosures ready
- [ ] Dependency and static analysis checks passing
- [ ] Production monitoring and incident response owner assigned

## Current implementation notes (2026-12-09)

The first migration (`supabase/migrations/202612090001_core_social.sql`) enables RLS for its core tables and keeps age-assurance status pending by default. Client inserts cannot set a verified status. The migration is a starting point, not a completed security review: it has not yet been applied to a Supabase instance or exercised with two-user negative tests. Do not provision production credentials or launch user-generated content until those tests, trusted age-assurance callbacks, moderation operations, rate limits, upload validation and deletion workflows are available.

The app only accepts the Supabase project URL and publishable/anon key in public Expo configuration. No service-role key is used by the client. Local solo game scores are not submitted as official results.

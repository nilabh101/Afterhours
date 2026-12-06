# AFTERHOURS — Product Specification

**Status:** Initial product definition  
**Platforms:** Android and iOS  
**Launch scope:** Global-ready architecture; launch jurisdictions subject to legal, age-assurance and store-policy review  
**Audience:** 16–25 inclusive

## 1. Product vision

AFTERHOURS is a social entertainment universe where friends can play lightweight games, take part in daily challenges, share moments and express themselves through customizable public avatars.

The product should feel energetic, spontaneous and social—not like a collection of disconnected mini-games.

## 2. Core navigation

The planned primary navigation is:

- **Home:** friend activity, posts, featured challenges and continue-playing.
- **Play:** game catalogue, categories, quick play and multiplayer.
- **Create:** publish a post, share a result or start a room.
- **Discover:** find games, public profiles and curated challenges with age-aware discovery.
- **Profile:** avatar, achievements, activity and privacy settings.

Navigation and labels may be refined after usability testing.

## 3. First release scope

### Foundation
- Animated launch and welcome experience
- Eligibility gate and account creation
- Secure session restoration and sign-out
- Username and profile setup
- Public-facing 2D avatar with safe customization options
- Dark design system and accessible interaction states

### Social
- Profile viewing and follow/friend relationships
- Text and image posts
- Likes and comments
- Shareable game results
- Block, report and account privacy controls

Direct messaging and ephemeral stories are not launch blockers. They should only be enabled after age-separated safety controls, moderation operations, abuse reporting and retention rules are implemented and tested.

### Games
The first playable set should be built as small, independently testable experiences:

1. Word Connect
2. Daily Word Guess
3. Emoji Decode
4. Guess the Movie
5. Guess the Series
6. Trivia Blitz
7. Reaction Rush
8. Memory Match
9. Number Sprint
10. Draw & Guess (room-based)

The long-term catalogue target is 100+ modes. That is a roadmap target, not a launch commitment. Games must use original or properly licensed content.

### Multiplayer
- Room creation and joining
- Invite codes and room membership
- Turn-based or casual realtime synchronization
- Server-validated outcomes and rewards
- Reconnection and timeout handling

Realtime database subscriptions are suitable for turn-based and low-frequency casual games. Fast action gameplay may require a dedicated authoritative game server.

## 4. Age eligibility and youth safety

- Eligibility range is 16–25 inclusive.
- Eligibility decisions must be made server-side using an age-assurance provider appropriate to each launch market.
- Do not treat a user-entered birth date as verified age.
- Collect the minimum data needed; avoid retaining identity documents or raw biometric data unless a reviewed provider/legal basis requires it.
- Apply stricter defaults for 16–17-year-old users, including limits on adult discovery and unsolicited contact.
- Provide clear reporting, blocking, safety education and human escalation paths.
- Obtain jurisdiction-specific legal review before launch. Product age rules do not replace applicable law or platform requirements.

## 5. Music and third-party media

Music guessing and music discovery must use a provider whose terms explicitly permit the intended use. Do not scrape services, rip streams or bundle unlicensed recordings. Store provider IDs and permitted metadata rather than copyrighted media files unless a licence expressly allows storage.

## 6. Non-functional requirements

- Accessible contrast, scalable text and screen-reader labels
- Responsive layouts across common phone sizes
- Fast cold start and graceful offline/error states
- Secure token storage and session handling
- Database RLS and server-side authorization
- Abuse prevention, rate limiting and auditability
- Account export/deletion process and clear privacy disclosures
- Automated tests for critical eligibility, permissions and game scoring paths

## 7. Release gates

A feature is not considered complete until it has:
1. A defined user story and acceptance criteria
2. Loading, empty, success and failure states
3. Input validation and authorization
4. Automated tests for critical logic
5. Accessibility and device checks
6. Logging/monitoring appropriate to its risk
7. Abuse and privacy review where user-generated content is involved

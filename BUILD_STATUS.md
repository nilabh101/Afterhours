# AFTERHOURS build status

Updated: 2026-12-09

## Implemented in this milestone

- Expo SDK 58 / React Native / TypeScript / Expo Router scaffold merged into the existing repository; original documentation and Git history preserved.
- Dark AFTERHOURS visual foundation and five-tab navigation.
- Five local solo experiences: Reaction Rush, Daily Word, Trivia Blitz, Memory Match and Emoji Decode.
- Email/password Supabase Auth client with PKCE and native secure session storage; it displays a configuration state when credentials are missing.
- Initial PostgreSQL migration for profiles, blocks, follows, posts, comments, likes, reports and local-only game sessions, with constraints, indexes and RLS enabled.
- Unit tests for core age-range and game rules.
- EAS development/preview/production profiles and CI checks.

## Implemented but awaiting configuration

- Email auth requires a Supabase project, URL, publishable key, email confirmation configuration and redirect settings.
- Database and RLS policies require applying the migration to a disposable Supabase project and running the security test plan.
- Android/iOS app identifiers, store assets, EAS project ID and signing credentials are not configured.

## Partial

- Age assurance has no provider adapter or trusted callback yet. Self-entered age is not verified. Users cannot become age-verified or access social features using this client.
- Profiles and social feed UI are placeholders/states; there are no production feed queries, media uploads, follows, reactions or comments from the app.
- Solo game scores remain on-device. They are never represented as leaderboard or challenge results.
- Privacy, settings, notifications, reports, blocking, moderation and admin workflows have database foundations or entry points only; operational workflows are not complete.
- The word game uses a fixed local answer. Content authoring and daily server seed/attempt validation are not implemented.
- Accessibility labels, reduced-motion preference and responsive web layout need a full audit.

## Not implemented

- Multiplayer rooms, realtime game synchronization, trusted score validation, leaderboard/XP/achievement backend.
- Complete 10-game first-release catalogue or the broader game list.
- Mystery campaign, notifications delivery, moderation/admin web dashboard, deletion/export workflows, communities and media storage.
- Production age-separation rules and jurisdictional legal review.

## Verification

- Passed: `npm run typecheck`.
- Passed: `npm test` (4 game/eligibility rule tests).
- Passed: `npm run lint`.
- Passed: `npm run build` (`expo export --platform web`, static app bundle).
- Passed: `npx expo install --check` (after aligning React Native to Expo's supported patch version).
- Pending: database/RLS integration tests; no Supabase project is configured.
- `npm audit --omit=dev` reports 3 moderate `minimatch` advisories through Expo tooling. npm's only suggested fix would force an Expo SDK downgrade; review for a compatible upstream patch before release.
- Migration has not been run against Supabase; RLS has not been empirically tested. It is not release ready.

## Release blockers

1. Age assurance provider selection, legal/privacy review, trusted callback and age-separated policy tests.
2. Supabase environments, migrations, RLS negative tests, edge functions, rate limits and service monitoring.
3. Moderation staffing and incident/appeal processes.
4. Auth provider setup and store/privacy disclosures.
5. Complete functional tests, native device testing and security review.

# AFTERHOURS build status

Updated: 2026-12-09

## Development stats

| Metric | Current |
| --- | ---: |
| Registered solo game modes | 5 |
| Modes with start, play and results loops | 5 / 5 |
| Modes saving round results locally | 5 / 5 |
| Automated game/data/stats tests | 13 |
| Supabase-validated competitive modes | 0 |
| Multiplayer modes | 0 |
| Production backend integrations | 0 |

The 5/5 figure covers the five solo modes currently shipped in the app. It does not mean the broader platform or the 40-mode roadmap is complete. Profile stats include rounds, wins, win rate, best/last score, time played and last-played date. Stats use device storage and are not leaderboard results.

## Implemented in this milestone

- Expo SDK 58 / React Native / TypeScript / Expo Router scaffold merged into the existing repository; original documentation and Git history preserved.
- Dark AFTERHOURS visual foundation and five-tab navigation.
- Five complete local solo rounds: Reaction Rush, Daily Word, Trivia Blitz, Memory Match and Emoji Decode. Each has instructions, active gameplay, results, replay and share actions.
- Local play statistics persist across launches: rounds, wins, best/last score, total score, elapsed time and last-played date, with an all-games profile summary.
- Daily Word uses a stable UTC-day word, a local allowed-word list and duplicate-aware Wordle tile feedback.
- Email/password Supabase Auth client with PKCE and native secure session storage; it displays a configuration state when credentials are missing.
- Initial PostgreSQL migration for profiles, blocks, follows, posts, comments, likes, reports and local-only game sessions, with constraints, indexes and RLS enabled.
- Unit tests for game data/rules, daily word rotation, answer normalization, memory pair identity, trivia input, age eligibility and stats aggregation.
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
- Daily Word is locally seeded and can be replayed; server-issued seeds, one-attempt enforcement and shared daily leaderboards are not implemented.
- Accessibility labels, reduced-motion preference and responsive web layout need a full audit.

## Not implemented

- Multiplayer rooms, realtime game synchronization, trusted score validation, leaderboard/XP/achievement backend.
- Complete 10-game first-release catalogue or the broader game list.
- Mystery campaign, notifications delivery, moderation/admin web dashboard, deletion/export workflows, communities and media storage.
- Production age-separation rules and jurisdictional legal review.

## Verification

- Passed: `npm run typecheck`.
- Passed: `npm test` (13 game/data/stats/eligibility tests).
- Passed: `npm run lint`.
- Passed: `npm run build` (`expo export --platform web`, static app bundle).
- Passed: `npx expo install --check` (after aligning React Native to Expo's supported patch version).
- Passed: local home and game paths return HTTP 200; manual in-browser gameplay check was blocked by the browser origin security gate.
- Pending: database/RLS integration tests; no Supabase project is configured.
- `npm audit --omit=dev` reports 3 moderate `minimatch` advisories through Expo tooling. npm's only suggested fix would force an Expo SDK downgrade; review for a compatible upstream patch before release.
- Migration has not been run against Supabase; RLS has not been empirically tested. It is not release ready.

## Release blockers

1. Age assurance provider selection, legal/privacy review, trusted callback and age-separated policy tests.
2. Supabase environments, migrations, RLS negative tests, edge functions, rate limits and service monitoring.
3. Moderation staffing and incident/appeal processes.
4. Auth provider setup and store/privacy disclosures.
5. Complete functional tests, native device testing and security review.

# AFTERHOURS

**The night is yours.**

AFTERHOURS is a social entertainment platform for people aged **16–25**, combining casual games, shared challenges, creator-led entertainment, public avatars and friend activity in one mobile experience.

> Current status: early development. Five local solo games and the Expo application shell are implemented. Social and backend features are gated and not launch-ready. See [BUILD_STATUS.md](BUILD_STATUS.md).

## Product principles

- **Play first:** make it effortless to start a game with friends or discover a daily challenge.
- **Social by design:** profiles, avatars, activity and shareable results connect the experience.
- **Safe by default:** age-aware discovery, privacy controls, blocking, reporting and moderation are core product requirements.
- **Fair play:** competitive outcomes, rewards and leaderboards are validated by trusted server-side logic.
- **Licensed media:** music and other third-party media are accessed only through appropriately licensed providers.

## Target and eligibility

- Intended audience: ages **16 through 25 inclusive**.
- Eligibility must be verified through an appropriate age-assurance process before account activation.
- A date-of-birth field alone is not treated as sufficient age verification.
- Users below 18 receive age-appropriate defaults and additional protections.
- Availability and age policy must be reviewed for each launch jurisdiction.

## Planned experience

1. Welcome, eligibility and account access
2. Profile setup and 2D avatar creation
3. Social home feed and friend activity
4. Play hub, daily challenges and game sessions
5. Multiplayer rooms and shareable results
6. Discovery, notifications and account safety

## Technology direction

- React Native + Expo + TypeScript
- Expo Router for navigation
- Supabase Auth, PostgreSQL, Realtime, Storage and Edge Functions
- Zod for runtime validation
- Zustand for small client-side state stores
- EAS Build for device builds and iOS cloud builds

Exact package versions will be selected by the Expo project generator and kept compatible with the installed Expo SDK.

## Repository layout (target)

```text
app/                    Expo Router routes
src/
  components/           Shared UI components
  features/             Auth, profiles, social, games, challenges
  lib/                  Supabase and shared infrastructure
  theme/                Design tokens
  types/                Shared TypeScript types
  validation/           Zod schemas
supabase/
  migrations/           Versioned database migrations
  functions/            Server-side Edge Functions
docs/                   Product, architecture and security docs
assets/                 Fonts, icons, illustrations and sounds
```

## Local development

Prerequisites: Node.js 22 LTS, Git and npm. Android Studio is optional for local Android emulator builds. iOS cloud builds use EAS.

```powershell
git clone https://github.com/nilabh101/Afterhours.git
Set-Location Afterhours
npm install
Copy-Item .env.example .env.local
npm run dev
```

Solo games work without a backend. For real email authentication, fill in the development Supabase URL and publishable key in `.env.local`, configure email confirmation/redirect URLs in Supabase, and restart Expo. Do not add a service-role key to the app.

Useful checks: `npm run typecheck`, `npm test`, `npm run lint`, `npm run build`. See [deployment instructions](docs/DEPLOYMENT.md).

## Security baseline

- Never commit service-role keys, OAuth client secrets, signing keys or private credentials.
- Client-side Supabase publishable keys are not privileged secrets; every exposed table must be protected by Row Level Security (RLS).
- Enforce authorization and eligibility on the server, not only in the UI.
- Validate uploads, rate-limit sensitive actions and maintain report/block/moderation workflows.
- Never trust client-submitted scores, currency, rewards or leaderboard positions.

See [Security](docs/SECURITY.md), [Product specification](docs/PRODUCT.md) and [Architecture](docs/ARCHITECTURE.md).

## Development status

The repository includes the Expo mobile shell, five offline-capable solo games, email auth wiring, an initial RLS migration, unit tests and CI. The platform does not yet include age assurance, validated scores, social feeds, operational moderation, multiplayer or administration. Do not interpret the roadmap as a claim that those features already exist.

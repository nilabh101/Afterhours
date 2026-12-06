# AFTERHOURS

**The internet gets better after hours.**

AFTERHOURS is a social entertainment platform for people aged **16–25**, combining casual games, shared challenges, creator-led entertainment, public avatars and friend activity in one mobile experience.

> Current status: foundation / early development. Features described in the roadmap are planned unless explicitly marked as implemented.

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

Prerequisites: Node.js LTS, Git, Android Studio (Android SDK + emulator), and a code editor. Windows can build and test Android locally; iOS builds are performed with EAS cloud build.

The first local bootstrap will use:

```powershell
git clone https://github.com/nilabh101/Afterhours.git
Set-Location Afterhours
npx create-expo-app@latest . --template tabs
```

If the Expo generator reports that the directory is not empty because of this repository's README and docs, do not delete them. Generate the app in a temporary sibling directory and copy the generated app files into this repository, preserving the existing docs and Git history.

Then install project-specific dependencies as needed and run:

```powershell
npx expo start
```

## Security baseline

- Never commit service-role keys, OAuth client secrets, signing keys or private credentials.
- Client-side Supabase publishable keys are not privileged secrets; every exposed table must be protected by Row Level Security (RLS).
- Enforce authorization and eligibility on the server, not only in the UI.
- Validate uploads, rate-limit sensitive actions and maintain report/block/moderation workflows.
- Never trust client-submitted scores, currency, rewards or leaderboard positions.

See [Security](docs/SECURITY.md), [Product specification](docs/PRODUCT.md) and [Architecture](docs/ARCHITECTURE.md).

## Development status

The repository currently contains the product foundation and planning documents. The runnable mobile application, backend schema, authentication, games and moderation system will be implemented and tested incrementally. Do not interpret the roadmap as a claim that those features already exist.

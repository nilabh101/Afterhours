# AFTERHOURS — Architecture

## 1. System overview

```text
Expo / React Native app
  ├── Expo Router screens
  ├── Feature modules and shared UI
  ├── Supabase client (publishable key only)
  └── Secure local session storage
          |
          v
Supabase
  ├── Auth
  ├── PostgreSQL + Row Level Security
  ├── Realtime (presence / casual rooms)
  ├── Storage (validated user media)
  └── Edge Functions (trusted business logic)
          |
          v
External providers
  ├── Age assurance (market-specific)
  ├── Apple / Google identity
  ├── Licensed music catalogue
  └── Push notification delivery
```

## 2. Mobile application

- React Native + Expo + TypeScript
- Expo Router for file-based navigation
- Feature-first code organization
- Shared design tokens and reusable components
- Zod schemas at untrusted input boundaries
- Zustand only for client state that needs to be shared across screens
- Expo SecureStore for sensitive local session material where supported

Use Expo-compatible package versions. Install native dependencies with `npx expo install` to avoid SDK mismatches.

## 3. Backend responsibilities

### Supabase Auth
Identity lifecycle, verified email, supported OAuth flows, session refresh and account recovery. Provider secrets must remain in trusted configuration, never in the mobile bundle.

### PostgreSQL
Canonical records for profiles, relationships, posts, game sessions, results, challenges and moderation. Use migrations for every schema change.

### Row Level Security
RLS is mandatory on every exposed table. Policies must be tested for both permitted and forbidden users. Hiding a button in the app is not authorization.

### Edge Functions
Use server-side functions for age eligibility, privileged profile transitions, reward grants, score validation, moderation actions, provider callbacks and other operations requiring trusted credentials.

### Realtime
Use for presence, room state and turn-based casual gameplay. Treat all client messages as untrusted and validate transitions server-side.

## 4. Initial data domains

- Identity: profiles, profile_settings, age_eligibility
- Social graph: follows, friendships, blocks
- User content: posts, post_media, comments, reactions
- Games: games, game_sessions, game_players, game_results
- Challenges: daily_challenges, challenge_attempts, achievements, rewards
- Safety: reports, moderation_actions, moderation_audit_events
- Operations: notifications, notification_preferences

Do not create all tables in one unreviewed migration. Add them in domain-sized migrations with RLS and tests.

## 5. Trust boundaries

- The mobile client is untrusted.
- Never ship Supabase service-role keys or provider secrets.
- Never trust client-calculated scores, reward balances or eligibility.
- Validate every server input and check the authenticated actor.
- Enforce per-user and per-IP limits for abuse-prone endpoints.
- Validate media type, size and ownership before accepting uploads.
- Use explicit allowlists for public profile fields.

## 6. Environments

Maintain separate development, staging and production Supabase projects. Keep local secrets in ignored environment files and use the hosting provider's secret manager for deployed functions. Do not use production user data for local development.

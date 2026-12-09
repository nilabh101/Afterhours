# Contributing

1. Use Node.js 22 LTS and npm.
2. Copy `.env.example` to `.env.local` and use a development Supabase project only.
3. Apply migrations with the Supabase CLI: `npx supabase start` then `npx supabase db reset` for local development.
4. Run `npm run typecheck`, `npm test`, and `npm run lint` before opening a pull request.
5. Never commit `.env*` files (except `.env.example`), user data, signing material or service-role keys.
6. Add tests for game rules, auth boundaries, RLS and safety changes. Do not label client-only scores as validated.

Read `docs/SECURITY.md` before changing auth, profile visibility, reports, moderation or score handling.

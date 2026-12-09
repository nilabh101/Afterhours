# Development and deployment

## Local Windows development

Use PowerShell 7 or Windows PowerShell and Node.js 22 LTS. From the repository root:

```powershell
Copy-Item .env.example .env.local
npm install
npx expo start
```

The current solo games work without Supabase. Email authentication needs a development project and values in `.env.local`. The app reads only the project URL and publishable key. Do not put the service-role key into any `EXPO_PUBLIC_*` setting.

## Supabase

Install the Supabase CLI, create a disposable development project, then run `npx supabase login`, `npx supabase link --project-ref <development-project-ref>`, and `npx supabase db push`. Inspect the migration and run the two-user RLS negative test plan before exposing any endpoint. Configure email confirmation and redirect URLs in Supabase Auth. Create separate staging and production projects; never use production user records in local development.

No trusted age-assurance callback or score-validation function is included yet. Do not mark users verified manually in production or expose community features until those functions and tests exist.

## iPhone with Expo Go

On iPhone, install Expo Go from the App Store. Run `npx expo start --tunnel` in PowerShell and scan the QR code from the Expo Go app. The native secure-session adapter and game UX need a device pass before any store release.

## Android builds

Install Android Studio and its Android SDK for local emulator testing, or install EAS CLI with `npm install -g eas-cli`, sign in with `eas login`, configure the app identifiers/EAS project, then use `eas build --platform android --profile preview` for an internal build and `eas build --platform android --profile production` for a store build.

## iOS builds

Expo Go supports development on iPhone without a Mac. For signed standalone iOS builds, configure Apple Developer credentials and EAS, then run `eas build --platform ios --profile preview` or `eas build --platform ios --profile production`. Neither store submission nor publication is configured or completed.

## Web and CI

Run `npx expo export --platform web` to produce a web bundle. The current interface is a mobile-first app shell; this is not yet a marketing site or authorized administration dashboard. GitHub Actions runs typecheck, unit tests, lint and web export. Add secrets to CI/EAS secret storage only when a trusted server integration requires them.

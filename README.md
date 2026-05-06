# Bloom

Bloom is an Expo emotional companion app. The current foundation keeps the app intentionally small: stack navigation, shared theme/copy, and service scaffolds for audio, permissions, notifications, storage, and future AI support.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npm start
   ```

## Project structure

```text
src/app            Expo Router stack routes
src/screens        Screen-level UI
src/components     Reusable UI components
src/features       Domain models and feature logic
src/services       Audio, notifications, permissions, storage, AI
src/store          Lightweight global state
src/hooks          Reusable hooks
src/utils          Helpers
src/constants      Theme and localized strings
src/assets         App-owned placeholder assets
```

All user-facing copy belongs in `src/constants/strings.ts`.

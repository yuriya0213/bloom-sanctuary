# Codex Instructions

## Styling & Theming

- Reuse the project's existing styling system or create one if not present.
- Prefer shared design tokens, theme values, or design system primitives over hardcoded values.
- Keep styling patterns consistent within each file and feature area.

## Components & Variants

- Check shared UI components first.
- Prefer reusable components over one-off implementations.
- Use the project's existing variant or composition patterns when available.

## Copy & Locales

- All user-facing strings must live in `src/constants/strings.ts` with at least `en` support.
- No inline strings.

## Hooks

- Never call hooks conditionally.

## Project Structure

- Source code lives under `src`.
- Expo Router routes live in `src/app`; use stack routes for the MVP.
- Screen components live in `src/screens`.
- Reusable UI belongs in `src/components`, with design-system primitives in `src/components/ui`.
- Domain models and feature logic belong in `src/features`.
- External integrations and platform capabilities belong in `src/services`.
- Lightweight global state lives in `src/store`.

## Foundation Choices

- Use `src/constants/theme.ts` for shared colors, spacing, radii, typography, and font tokens.
- Keep the home/check-in surface minimal until Story 1 adds the emotional check-in flow.
- Audio playback is scaffolded through `expo-audio` in `src/services/audio`.
- Notification scheduling is scaffolded through `expo-notifications` in `src/services/notifications`.
- Microphone and notification permission helpers live in `src/services/permissions`.

# 📘 STORIES.md – Emotional Companion App (MVP)

## Overview

This document defines the **first 6 core user stories** required to build the MVP of the Emotional Companion App.

Includes **Story 0 (Foundation)** to clean the default Expo boilerplate and establish a scalable base.

---

# 🧩 Story 0 — Foundation Cleanup & Project Structure (CRITICAL)

### User Story

As a developer, I want to clean the default Expo boilerplate and establish a scalable, minimal, and clear project structure so that future features can be built quickly and consistently.

---

## Goals

* Remove all unnecessary boilerplate
* Establish clear folder structure
* Prepare app for iterative feature development
* Ensure fast startup and clean mental model

---

## Requirements

### 1. Remove Boilerplate

* Delete unused components:

  * Example/demo screens
  * Unused assets
  * Default styles
* Remove Expo sample code (e.g. counters, links, demo UI)
* Clean App.tsx to minimal root

---

### 2. Define Project Structure

Create a clear, scalable folder architecture:

```
/src
  /app            → navigation, root setup
  /screens        → main screens (CheckIn, Session, Insights)
  /components     → reusable UI components
  /features       → domain logic (emotion, session, tracking)
  /services       → external logic (audio, storage, AI)
  /store          → global state (if needed)
  /hooks          → reusable hooks
  /utils          → helpers
  /constants      → static data (emotions, texts)
  /assets         → images, audio, avatar
```

---

### 3. Navigation Setup

* Install and configure navigation (stack-based)
* Define initial routes:

  * CheckInScreen (home)
  * SessionScreen
  * InsightsScreen
* Ensure clean navigation flow:

  * Check-in → Session → Back to home

---

### 4. Styling System

* Define base styling approach:

  * Consistent spacing scale
  * Color palette (calm, soft tones)
* Create:

  * `theme.ts` (colors, spacing, typography)
* Avoid inline styles everywhere

---

### 5. Audio System Preparation

* Install audio playback capability
* Create base audio service:

  * play
  * pause
  * stop
* No UI yet, just structure

---

### 6. State Management (Lightweight)

* Choose simple approach:

  * Local state OR minimal global store
* Prepare for:

  * Emotion state
  * Session state
  * Mood history

---

### 7. Permissions Setup

* Prepare for:

  * Microphone (voice input)
  * Notifications (later)
* Do not fully implement yet, just scaffold

---

### 8. Notification Infrastructure (Stub)

* Install notification library
* Create placeholder service:

  * scheduleNotification()
  * cancelNotification()
* No logic yet

---

### 9. Asset Preparation

* Add placeholder assets:

  * Cat avatar (static image for now)
* Prepare folder for future animations

---

### 10. Code Quality Setup

* Basic linting / formatting
* Consistent naming conventions
* Remove console clutter

---

## Acceptance Criteria

* App runs with a **clean blank home screen**
* Navigation works (basic routing)
* Folder structure is in place
* No unused boilerplate remains
* Audio + notification services are stubbed
* Project is easy to understand at a glance

---

## Definition of Done

* New developer can open repo and understand structure in <5 minutes
* No legacy/demo code remains
* Ready to implement Story 1 without refactoring

---

ONCE THIS STORY IS DONE, UPDATE AGENTS MD FILE WITH ALL RELEVANT INFORMATION INTRODUCED BY THIS REFACTORING 

# 🧩 Story 1 — Emotional Check-In (Core Entry)

### User Story

As a user, I want to quickly check in with my current emotion so that I can start receiving support immediately.

### Requirements

* Emotion selection UI:

  * Sad, Anxious, Angry, Empty, Calm (+ more)
* Optional:

  * Text input
  * Voice input
* ≤10 seconds interaction

### Acceptance Criteria

* 1-tap emotion selection
* Skip input allowed
* Data captured correctly
* Navigates to session

---

# 🧩 Story 2 — Adaptive Guided Voice Session

### User Story

As a user, I want a calming voice session based on my emotion so that I feel supported.

### Requirements

* 3–7 min audio session
* Emotion-based flows
* Light interaction

### Avatar

* Realistic cat avatar
* Subtle animation (optional later)

### Acceptance Criteria

* Starts within 2 seconds
* Smooth playback
* Pause/resume works

---

# 🧩 Story 3 — Panic / Distress Support Mode

### User Story

As a user in panic, I want immediate calming support so that I can stabilise.

### Requirements

* Fast trigger
* Breathing + grounding
* Minimal UI

### External Support (Light)

* Optional suggestion
* Optional contact action

### Acceptance Criteria

* Instant start
* Calm tone
* No aggressive alerts

---

# 🧩 Story 4 — Mood Tracking & Insights

### User Story

As a user, I want to see my emotional history.

### Requirements

* Store moods
* Show timeline + weekly summary
* Basic insights

### Acceptance Criteria

* View 7–30 days
* Auto updates
* Simple, non-stressful UI

---

# 🧩 Story 5 — Gentle Proactive Notifications

### User Story

As a user, I want gentle reminders.

### Requirements

* 1–2 notifications/day max
* Soft tone

### Acceptance Criteria

* Toggle on/off
* Opens check-in directly
* No intrusive wording

---

# 🔐 Constraints

* Fully private
* No social features
* Calm UX always
* Fast access (<3s)
* No ads

---

# 🚀 MVP Goal

Deliver core loop:
Check-in → Voice support (cat companion) → Relief → Awareness

---

# ✅ End of STORIES.md

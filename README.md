# Scoreline

Scoreline is a sports discovery app for Android, built with React Native. Users sign in, browse teams from a public sports API, open team details, and save favourites. Each favourite can also carry a personal note and photo.

Built for **IN3210 Mobile Applications Development, Assignment 2**.

> Screenshots and the demo video will be added once the features are complete. See [Project status](#project-status).

---

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [State management](#state-management)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Key decisions](#key-decisions)
- [Project status](#project-status)
- [AI usage](#ai-usage)

---

## Features

### Core

- **Authentication:** registration and login with input validation and clear error messages. The auth token is stored in the Android Keystore via `react-native-keychain`. Logout clears the session.
- **Navigation:** a separate auth flow, then bottom tabs (Home and Favourites) with a Home → Details stack. Route params are typed.
- **Home:** team cards with image, name and description, plus loading, error (with retry) and empty states.
- **Details:** receives a team ID, loads its own data and has a favourite toggle.
- **Favourites:** add and remove from Home and Details. Favourites persist across app restarts.
- **Theming:** colours, spacing and typography come from one theme module. All icons are Feather icons.

### Twist: Personal notes and photos

Each favourite can have a short note and a photo, taken with the camera or picked from the gallery.

- Notes and photos persist across restarts and appear on the details screen.
- Both can be edited or removed.
- Camera and gallery permissions are requested only when needed. If the user denies them, the app explains why and offers a way to continue.

---

## Screenshots

| Login | Home | Details | Favourites | Twist: notes and photos |
|---|---|---|---|---|
| _to add_ | _to add_ | _to add_ | _to add_ | _to add_ |

Screenshots are stored in `docs/screenshots/`.

---

## Tech stack

| Area | Choice |
|---|---|
| Framework | React Native 0.89 (CLI, TypeScript) |
| Navigation | React Navigation 7 (native stack and bottom tabs) |
| State and async | Redux Toolkit with RTK Query |
| Forms and validation | React Hook Form with Zod |
| Secure storage | react-native-keychain (Android Keystore) |
| Persistent storage | react-native-mmkv |
| Icons | Feather (react-native-vector-icons) |
| Photos and permissions | react-native-image-picker, react-native-permissions |
| Testing | Jest and React Native Testing Library |
| Code quality | TypeScript, ESLint, Prettier |

### APIs

- **Authentication:** [DummyJSON](https://dummyjson.com/docs/auth) (`POST /auth/login`, `POST /users/add` for simulated registration).
- **Sports data:** [TheSportsDB](https://www.thesportsdb.com/api.php) (free tier, public test key `3`).

---

## Architecture

The code is organised by feature. Each feature owns its screens, components and API or state logic, and shared code lives in `services`, `components` and `theme`.

```
src/
├─ app/              App root: providers, store, theme provider
├─ navigation/       Root navigator, auth stack, tabs, typed route params
├─ features/
│  ├─ auth/          Login and register screens, Zod schemas, auth slice
│  ├─ home/          Home screen, team list components, RTK Query endpoints
│  ├─ details/       Team details screen and components
│  ├─ favourites/    Favourites screen and slice (persisted with MMKV)
│  └─ notes/         Twist: note and photo editor, photo storage helpers
├─ services/
│  ├─ api/           RTK Query base API (base URL, auth header)
│  ├─ storage/       MMKV instance and typed helpers
│  └─ keychain/      Save, load and clear the auth token
├─ store/            Store setup, RootState and AppDispatch types
├─ components/ui/    Shared UI: Button, Card, Input, EmptyState, ErrorState
├─ theme/            Colours, spacing and typography tokens
├─ utils/            Pure helpers (formatters, validation messages)
└─ types/            Shared TypeScript types
```

**Layer rules:**

- Screens do not call `fetch` directly. They use RTK Query hooks or slice actions.
- Pure logic (validation, formatting) lives in `utils` or in schemas, so it can be unit tested without rendering.
- Only `services/` touches native modules (Keychain, MMKV, image picker).

---

## State management

Scoreline uses **Redux Toolkit**:

- **RTK Query** handles server data (teams, team details, login and registration requests). It provides caching, loading and error state, and refetching without custom thunks.
- **Slices** handle client state that must survive a restart: the auth session status and favourites. Favourites are written to MMKV through a small persistence layer.

Thunks and Redux-Saga were considered, but RTK Query already covers the request lifecycle, so writing it by hand would add code without adding value.

---

## Getting started

### Prerequisites

- Node.js 20 or newer (LTS recommended)
- JDK 17
- Android Studio with:
  - Android SDK Platform for API 37
  - Android SDK Build-Tools 37.0.0
  - NDK 28.2.13676358 (installed cleanly, not partially)
  - An emulator image (Device Manager)
- `ANDROID_HOME` set to your SDK folder (for example `C:\Users\<you>\AppData\Local\Android\Sdk`)

Run `npx react-native doctor` to check your setup.

### Install and run

```sh
# 1. Clone and install dependencies
git clone https://github.com/sulari-gamage/Scoreline.git
cd Scoreline
npm install

# 2. Start an Android emulator from Android Studio (Device Manager), then in one terminal:
npm start

# 3. In a second terminal:
npm run android
```

Metro may ask to use another port if 8081 is busy. Accept the suggested port.

### Test accounts (DummyJSON)

| Username | Password |
|---|---|
| `emilys` | `emilyspass` |

---

## Available scripts

| Command | What it does |
|---|---|
| `npm start` | Starts the Metro bundler |
| `npm run android` | Builds and installs the app on the emulator or device |
| `npm test` | Runs the Jest test suite |
| `npm run lint` | Runs ESLint |

---

## Testing

The test suite covers:

- **Validation rules:** Zod schemas for login and registration (for example, password length and email format).
- **Reducer:** favourites add, remove and persistence behaviour.
- **Utilities:** pure helper functions.

Run with:

```sh
npm test
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Another process is running on port 8081` | Accept the suggested port (8082), or stop the other process. |
| `NDK ... did not have a source.properties file` | The NDK install is partial. In SDK Manager, uninstall and reinstall that NDK version. |
| `There is not enough space on the disk` during build | Free at least 10 GB on the drive that holds the Gradle cache (`%USERPROFILE%\.gradle`) and the Android SDK. |
| `Timeout waiting to lock build logic queue` | Another Gradle build is running. Run `cd android && .\gradlew.bat --stop`, then build again. |
| `Project with path ':react-native-nitro-modules' could not be found` | Install the peer dependency: `npm install react-native-nitro-modules`. |

---

## Key decisions

1. **RTK Query over hand-written thunks.** Server data needs caching, loading and error states, and refetching. RTK Query provides these by default, so the API layer stays small and every endpoint is typed in one place.
2. **Feature-based folders.** Each feature keeps its own screens, logic and API code. A reader can find everything about favourites in one folder, and shared code stays in `services`, `components` and `theme`.
3. **Keychain for the token, MMKV for everything else.** The auth token is sensitive, so it goes to the Android Keystore through `react-native-keychain`. Favourites and notes are not secrets and need fast synchronous reads, so they use MMKV. AsyncStorage was rejected for the token because it is not encrypted.
4. **Zod schemas separate from the UI.** Validation rules live in plain schema files that can be unit tested. React Hook Form uses them through a resolver, so the screens only display messages.
5. **Twist designed around the favourite ID.** Notes and photos are keyed by the favourite's team ID, not stored on the team object. Photos are copied into the app's private storage at selection time, so they still exist if the original gallery file is removed.

---

## Project status

- [x] Project setup (React Native CLI, TypeScript, ESLint, Jest)
- [x] Dependencies installed and native setup configured
- [ ] Theme and shared UI components
- [ ] Navigation (auth stack, bottom tabs, typed params)
- [ ] Authentication with validation and Keychain storage
- [ ] Home list with loading, error and empty states
- [ ] Details screen
- [ ] Favourites with MMKV persistence
- [ ] Twist: notes and photos with permission handling
- [ ] Unit tests
- [ ] Screenshots and demo video

---

## AI usage

AI coding tools were used during development. See [AI_USAGE.md](AI_USAGE.md) for what was used, and for the changes made to AI-generated code.

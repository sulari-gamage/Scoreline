# Scoreline

Scoreline is a React Native app for discovering football teams. Users sign in, browse the teams in the English Premier League, open a team's details, and save favourites. Each saved team can also have a personal note and a photo.

Built for IN3210 Assignment 2 (Sports domain, personal notes and photos twist).

## Features

- **Sign in** with validated fields. The session token is stored in the device Keychain, never in app storage.
- **Home** lists teams with loading, error (with retry), and empty states. Pull to refresh.
- **Team details** loads a single team by ID, with its stadium, country and description.
- **Favourites** are saved on the device and survive restarts. The heart is solid blue when a team is saved.
- **Personal notes and photos** on saved teams. Notes are up to 280 characters. Photos come from the camera or the photo library, and camera permission is requested before use.
- **Typed navigation** with an auth flow, bottom tabs (Home and Favourites), and a stack for team details.

## Screenshots

Add screenshots to `docs/screenshots/` before submission and link them here:

| Login | Home | Team details | Favourites | Notes and photo |
| --- | --- | --- | --- | --- |
| `login.png` | `home.png` | `details.png` | `favourites.png` | `notes.png` |

## Tech stack

| Area | Choice |
| --- | --- |
| App | React Native 0.89, React 19, TypeScript |
| State | Redux Toolkit, RTK Query, React Redux |
| Navigation | React Navigation 7 (native stack, bottom tabs) |
| Forms | React Hook Form with Zod 4 schemas |
| Secure storage | `react-native-keychain` (auth token) |
| Local storage | `react-native-mmkv` (favourites, notes, photos) |
| Camera | `react-native-image-picker`, `react-native-permissions` |
| Icons | Feather via `react-native-vector-icons`, heart drawn with `react-native-svg` |

## Project structure

Code is grouped by feature. Each feature holds its own components, screens, API slice and state.

```
src/
  app/            Providers (Redux, safe area, navigation container)
  components/ui/  Shared UI: Button, TextField, Card, Screen, states, HeartIcon
  config/         Environment settings (API base URLs, timeouts, default league)
  features/
    auth/         Login, register, session restore, sign-out
    teams/        Team list, team details, API parsing
    favourites/   Saved teams, notes and photos, storage listener
  navigation/     Typed navigators and route parameter types
  services/
    api/          Error classification and friendly messages
    camera/       Photo capture and library picker with permission handling
    keychain/     Secure token storage
    storage/      MMKV instance, favourites persistence
  store/          Redux store and typed hooks
  theme/          Colours, spacing, typography, touch target size
  utils/          Small helpers (HTTPS URL check)
__tests__/        Unit tests for schemas, reducers and utilities
```

## Setup

Complete the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) first.

```sh
npm install
npm start            # terminal 1: Metro bundler
npm run android      # terminal 2: build and run on an emulator or device
```

Other commands:

```sh
npm test             # Jest unit tests
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript type check
```

### Demo account

Sign in with the public demo account from DummyJSON:

- Username: `emilys`
- Password: `emilyspass`

Accounts created in the app are demo-only. The sign-up form sends the request to DummyJSON, which does not store the account, so these accounts cannot sign in later. The app tells the user this after registering.

## Data sources

- **Authentication:** [DummyJSON](https://dummyjson.com) (`/auth/login`, `/auth/me`).
- **Teams:** [TheSportsDB](https://www.thesportsdb.com/api.php) (`search_all_teams.php`, `lookupteam.php`). The app uses the public test key `123`.

API addresses are in `src/config/env.ts`. The file contains no secrets.

## Security

- The auth token is stored only in the device Keychain (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`). It is never written to MMKV or to Redux persistence. Signing out clears it and the cached API data.
- Only HTTPS URLs are used. Insecure badge images are dropped.
- API responses and stored favourites are validated with Zod. Corrupted local data is removed, and the app starts with an empty list.
- Login errors use one generic message, so the app does not reveal whether a username exists.
- Photos must be JPEG or PNG and under about 750 KB. Other file types are rejected.
- Camera permission is requested only when the user asks to take a photo. If it is blocked, the app explains this and offers to open Settings.

## Key decisions

> Replace this section with your own explanations before submission.

- **Redux Toolkit with RTK Query:** server data (teams, auth) is handled by RTK Query. Favourites are local state, saved by a listener middleware, so the reducer stays pure and testable.
- **Keychain for the token, MMKV for everything else:** the token is sensitive and needs hardware-backed storage. Favourites, notes and photos are not secrets, and MMKV is fast enough for them.
- **Photos as data URIs:** photos are resized, compressed and stored as small base64 strings. This keeps the storage model simple. The size limit keeps reads fast.
- **Feature folders:** each feature owns its screens, components and state, so changes stay local.

## Known limitations

- Android is the tested platform. The iOS project has no camera or photo-library usage text in `Info.plist` yet, so the camera will not work on iOS until that is added.
- The DummyJSON login is a demo service. New accounts cannot sign in.
- Photos are stored inside the app, so they are lost if the app is uninstalled.
- Change password is not available. The demo sign-in service does not store a new password, so a change would not take effect.
- Edits to name and email are kept on this device only. They are not sent to the sign-in service, and they apply only to the account they were made on.

## AI usage

See [AI_USAGE.md](AI_USAGE.md).

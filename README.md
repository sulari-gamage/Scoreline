# Scoreline

Scoreline is a React Native app for discovering sports , leagues, teams and players. Users sign in, pick a sport, browse its leagues, open a league, team or player, and save favourites. Every saved league, team or player can have a personal note and a photo.

My last two digits are 9 and 4 .
So i have to create Sports domain, personal notes and photos twist.

## Features

- **Sign in** with validated fields. The session token is stored in the device Keychain, never in app storage. The session is restored on restart.
- **Home**
  - A sport picker for football, basketball, cricket, rugby, volleyball and badminton. Swipe the row or use the arrow buttons.
  - The league list is sorted with the newest season first.
  - A banner shows upcoming matches.
  - Search finds teams and players.
  - Every list has loading, error (with retry) and empty states, and supports pull to refresh.
- **League details**, in three tabs:
  - **Details:** facts, a collapsible About text, a link to the league's YouTube channel, and recent and upcoming matches.
  - **Teams:** a grid of the league's teams.
  - **Table:** the live league table, refreshed every 60 seconds while the screen is open.
- **Team details:** stadium, country, a collapsible description and the squad.
- **Player details:** position, nationality, date of birth, height and a collapsible biography.
- **Favourites:** leagues, teams and players are saved on the device, survive restarts, and are shown in three groups.
- **Personal notes and photos (twist):**
  - Any saved league, team or player can have a note of up to 280 characters and a photo from the camera or photo library.
  - The note and photo are shown on the details screen. Both can be edited or removed, and both survive restarts.
  - If camera permission is denied, the app shows a message. If it is blocked, the app offers to open Settings.
- **Profile and settings:**
  - Edit your display name and email (kept on this device).
  - Turn team badges on or off, and choose whether to confirm before signing out.
  - **Dark mode** (bonus) is remembered after a restart.
- **Rate-limit handling:** TheSportsDB allows about 30 requests a minute. Rejected or failed requests are retried after 2, 5 and 10 seconds. If some leagues still fail, the others are shown anyway. If all of them fail, the app explains that there were too many requests.

## Screenshots

Screenshots are stored in `docs/screenshots/`.

| Login | Home | League details | Team details |
| --- | --- | --- | --- |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![League details](docs/screenshots/league.png) | ![Team details](docs/screenshots/details.png) |

| Favourites | Notes and photo (twist) | League table | Dark mode |
| --- | --- | --- | --- |
| ![Favourites](docs/screenshots/favourites.png) | ![Notes and photo](docs/screenshots/notes.png) | ![League table](docs/screenshots/table.png) | ![Dark mode](docs/screenshots/dark.png) |

## Tech stack

| Area | Choice |
| --- | --- |
| App | React Native 0.89, React 19, TypeScript |
| State | Redux Toolkit, RTK Query, React Redux |
| Navigation | React Navigation 7 (native stack, bottom tabs) |
| Forms | React Hook Form with Zod 4 schemas |
| Secure storage | `react-native-keychain` (auth token) |
| Local storage | `react-native-mmkv` (favourites, notes, photos, profile, settings) |
| Camera | `react-native-image-picker`, `react-native-permissions` |
| Graphics | `react-native-svg` (sport art, banner gradient, filled heart) |
| Icons | Feather via `react-native-vector-icons` |

## Architecture

```
Screens (features/*/screens)
   │  read state with selectors, send actions, call RTK Query hooks
   ▼
Redux store (store/)
   ├── RTK Query APIs ── authApi (DummyJSON), teamsApi (TheSportsDB)
   │        └── withRetry(fetchBaseQuery): retries rate limits and network errors
   ├── auth, favourites, profile, settings slices (pure reducers)
   └── listener middleware ── saves favourites, profile and settings to MMKV
                              after each change
Services (services/)
   ├── keychain/  auth token
   ├── storage/   MMKV, with Zod validation on load
   ├── camera/    permissions, camera and photo library
   └── api/       error classification and user-friendly messages
```

- **Data flow:** screens call RTK Query hooks for remote data. API responses go through Zod parsers before the UI uses them. A bad payload becomes an error state rather than a crash.
- **Local data:** reducers stay pure. Listener middleware writes changes to MMKV. When the app starts, stored data is checked with Zod, and anything corrupted is discarded.
- **Theme:** all colours come from `src/theme/colors.ts`, with a light and a dark palette. Components use `useThemedStyles`, so the theme switches without a restart.

### State management choice

- **Redux Toolkit with RTK Query.** RTK Query handles server data, with caching, loading and error states, refetch, and polling for the live table. Wrapping its base query also gave one place to add retries.
- **Plain slices for app data.** Favourites, notes, profile and settings are plain Redux slices, and listener middleware saves them. The reducers have no side effects, so they are tested directly in Jest without native modules.

## Project structure

Code is grouped by feature. Each feature holds its own screens, components, schemas and state.

```
src/
  app/            Providers (Redux, safe area, theme, navigation container)
  components/
    layout/       App header, header band, theme toggle
    ui/           Shared UI: Button, TextField, Card, Screen, states, ExpandableText, HeartIcon
  config/         Environment settings (API base URLs, timeout)
  features/
    auth/         Login, register, session restore, sign-out
    teams/        Home, leagues, teams, players, matches, league table, search
    favourites/   Saved leagues, teams and players, notes and photos
    profile/      Profile and edit profile
    settings/     App settings, including dark mode
  navigation/     Typed navigators and route parameter types
  services/
    api/          Retrying base query, error classification and messages
    camera/       Photo capture and library picker with permission handling
    keychain/     Secure token storage
    storage/      MMKV instance and per-feature persistence
  store/          Redux store and typed hooks
  theme/          Colours, spacing, radius, typography, touch target size
  utils/          Small helpers (HTTPS URL check)
__tests__/        Unit tests for schemas, reducers, selectors and utilities
```

## Setup

Complete the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) first. Node 22.11 or later is required.

```sh
npm install
npm start            # terminal 1: Metro bundler
npm run android      # terminal 2: build and run on an emulator or device
```

Other commands:

```sh
npm test             # Jest unit tests (105 tests)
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
- **Sports data:** [TheSportsDB](https://www.thesportsdb.com/api.php), using the public test key `123`. Endpoints used:
  - Leagues: `lookupleague.php`
  - Teams: `search_all_teams.php`, `lookupteam.php`, `searchteams.php`
  - Players: `lookup_all_players.php`, `lookupplayer.php`, `searchplayers.php`
  - Matches: `eventsnextleague.php`, `eventspastleague.php`
  - League table: `lookuptable.php`

The leagues are Premier League, NBA, IPL, Premiership Rugby, the Italian Volleyball League and the BWF World Tour. Their IDs are in `src/features/teams/leagues.ts`.

API addresses are in `src/config/env.ts`. The file contains no secrets.

## Security

- The auth token is stored only in the device Keychain (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`). It is never written to MMKV or Redux persistence. Signing out clears it and the cached API data.
- Only HTTPS URLs are used. Insecure image URLs are dropped.
- API responses and all stored data are validated with Zod. Corrupted local data is removed, and the app starts with defaults.
- Login errors use one generic message, so the app does not reveal whether a username exists.
- Photos must be JPEG or PNG and under about 750 KB. Other file types are rejected.
- Camera permission is requested only when the user asks to take a photo.
- No API keys or passwords are stored in the code or config. The YouTube link opens the league's public channel, so no YouTube API key is needed.

## Key decisions

> **To the author:** the brief asks for these in your own words. Rewrite each point before you submit, and delete this note.

- **Redux Toolkit with RTK Query:** server data is handled by RTK Query. Favourites, notes, profile and settings are local state, saved by listener middleware, so the reducers stay pure and testable.
- **Keychain for the token, MMKV for everything else:** the token is sensitive and needs hardware-backed storage. Favourites, notes and photos are not secrets, and MMKV is fast enough for them.
- **Photos as data URIs:** photos are resized, compressed and stored as small base64 strings next to the note. This keeps the storage model simple, and the size limit keeps reads fast.
- **One notes card for leagues, teams and players:** a single `FavouriteNotesCard` takes the favourite's kind and ID. All three kinds share the same validation, storage and UI.
- **Retry inside the base query:** the free API key is rate-limited. Retrying in one wrapper covers every endpoint, and showing partial results is better than a blank screen.
- **Feature folders:** each feature owns its screens, components and state, so changes stay local.

## Known limitations

- **Android only:** Android is the tested platform. The iOS project has no camera or photo-library usage text in `Info.plist` yet, so the camera will not work on iOS until that is added.
- **League table:** with the free API key, `lookuptable.php` returns only the top 5 rows, and only for some leagues (for example the Premier League). Other leagues show a "No table available" message.
- **Rate limit:** opening many screens quickly can hit TheSportsDB's limit. The app retries, but the user may still need to wait a minute.
- **Demo accounts:** the DummyJSON login is a demo service. New accounts cannot sign in.
- **Photo storage:** photos are stored inside the app, so they are lost if the app is uninstalled.
- **Change password** is not available. The demo sign-in service does not store a new password, so a change would not take effect.
- **Profile edits** to name and email are kept on this device only. They are not sent to the sign-in service, and they apply only to the account they were made on.

## AI usage

See [AI_USAGE.md](AI_USAGE.md).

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
- **Low data use:** images are most of the data the app downloads. The app asks TheSportsDB for smaller copies sized for the screen: `/small` (about 250 px) for team and league badges, and `/medium` (about 500 px) for league photos and player pictures. This cuts image data by about two thirds. For example, a team badge goes from about 128 KB to 46 KB, and a player picture from about 304 KB to 139 KB.
- **Rate-limit handling:** TheSportsDB allows about 30 requests a minute. To stay under it:
  - At most 3 requests run at the same time. The rest wait their turn instead of arriving in one burst.
  - Data is cached: league, team and player details for 30 minutes, and matches and search results for 5 minutes. Going back to a page doesn't fetch it again, and pull to refresh still gets fresh data.
  - Rejected or failed requests are retried after 2, 5 and 10 seconds.
  - If some leagues still fail, the others are shown anyway. If all of them fail, the app explains that there were too many requests.

## Screenshots

All screenshots are stored in `docs/screenshots/`. They were taken on an Android emulator. The profile name was changed to "Sulari Gamage" with the in-app Edit profile screen.

### Required screens

| Login | Home | Details | Favourites | Notes and photo (twist) |
| --- | --- | --- | --- | --- |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Team details](docs/screenshots/details.png) | ![Favourites](docs/screenshots/favourites.png) | ![Notes and photo](docs/screenshots/notes.png) |

The twist screenshot shows a photo taken with the camera and a saved note on a favourite team. Both were still there after a full app restart.

### More screens

| League details | Live league table | Player details |
| --- | --- | --- |
| ![League details](docs/screenshots/league.png) | ![League table](docs/screenshots/table.png) | ![Player details](docs/screenshots/player.png) |

| Profile | Dark mode (bonus) |
| --- | --- |
| ![Profile](docs/screenshots/profile.png) | ![Dark mode](docs/screenshots/dark.png) |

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
   │        └── withRetry(withRequestLimit(fetchBaseQuery)):
   │              max 3 requests at once, retries rate limits and network errors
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
npm test             # Jest unit tests (112 tests)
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

While building the app I asked myself five main questions. These are my answers.

### 1. Technology: why did I use RTK Query instead of writing thunks?

- **Less code to write.** Most of my app reads data from TheSportsDB: leagues, teams, players, matches and the league table. With thunks, I would have to write the loading, error and caching logic by hand for every request. RTK Query gives me all of that from one endpoint definition, plus hooks like `useGetLeagueTableQuery`.
- **Polling and refetching are built in.** For the live league table I only had to set a 60-second `pollingInterval`. Pull to refresh only needed `refetch`.
- **One place for retries.** The free API key is rate-limited. I wrapped the base query in one `withRetry` function, so every request retries automatically and I didn't have to change each screen.
- **Thunks only where they fit.** I still use thunks for sign-in, sign-out and session restore, because those also need to read and write the Keychain, not just call an API.

### 2. Tech stack: how did I structure the folders, and where is each kind of data stored?

- **Folders by feature.** I grouped the code by feature (`auth`, `teams`, `favourites`, `profile`, `settings`) instead of by file type. Each feature has its own screens, components, schemas and Redux slice. When I added notes for leagues and players, almost all the changes stayed inside the `favourites` folder.
- **Shared code is separate.** Code that every feature uses is kept apart: UI components in `components/ui`, and storage, camera and API helpers in `services`.
- **Storage depends on how sensitive the data is.** The login token is the only secret, so it goes in the Keychain. Favourites, notes, photos, profile and settings are not secret, so I store them in MMKV, which is fast and simple.
- **Pure reducers.** Saving to MMKV is done by listener middleware, so I can test the reducers in Jest without any native modules.

### 3. Feature: how does my twist (personal notes and photos) work?

- **Only for saved items.** A note and a photo can only be added to something the user has saved. So the "My notes" card only appears on a league, team or player page after it is added to favourites. I built one `FavouriteNotesCard` component that takes the type and ID, so all three pages share the same code.
- **Validation and photo storage.** Notes are limited to 280 characters. Photos must be JPEG or PNG and under about 750 KB. The photo is resized and stored as a small base64 string next to the note, so both are saved together.
- **Survives restarts.** Everything is saved to MMKV and checked with Zod when the app starts, so notes and photos are still there after a restart. Bad or corrupted data is thrown away instead of crashing the app.
- **Camera permission.** The app only asks for camera permission when the user taps "Take photo". If the user denies it, the app shows a message. If it is blocked, the app offers to open Settings. The photo library needs no extra permission on modern Android.
- **Edit or remove.** The user can change or remove the photo and edit the note at any time.

### 4. Problem: why does the app sometimes take a few seconds to load and show "Try again", and what did I do about it?

- **The cause.** I use TheSportsDB's free API key, which allows only about 30 requests a minute. Opening Home sent 12 requests at once, and each league, team or player page added more. The cache was also cleared after 60 seconds, so going back to a page fetched it again. When the limit was reached, the server refused requests. The app retried after 2, 5 and 10 seconds, which caused the wait, and showed "Try again" if the limit was still active.
- **Fewer repeat requests.** I keep data in the cache longer: 30 minutes for league, team and player details, because they rarely change, and 5 minutes for matches and search results. Going back to a page now shows the saved copy instantly. Pull to refresh and the live table's 1-minute refresh still get fresh data.
- **No more bursts.** I added a small request limiter (`withRequestLimit`), so at most 3 requests run at the same time and the rest wait their turn. It sits inside the retry wrapper, so a request waiting to retry doesn't block the others.
- **Still friendly when it happens.** If the limit is reached anyway, the app retries automatically. Home still shows the leagues that loaded, and only if everything fails does the user see "Too many requests right now. Please wait a minute and try again." with a Try again button.
- **Tested.** Jest tests check that no more than 3 requests ever run at once and that a failed request doesn't block the queue. On the emulator, a league page reopened after 75 seconds came from the cache without loading again.

### 5. Data usage: how much mobile data does my app use, and how did I reduce it?

- **Where the data goes.** I measured the downloads. The sports data itself is small: a league's details are about 19 KB, a whole league's team list about 42 KB, and the league table about 1 KB. The images were the real cost. The app loaded full-size originals: about 128 KB per team badge, 182 KB per league photo and 304 KB per player picture, even though they are shown much smaller. A first look at Home, one league's teams and one player used about 5 MB, and over 95% of that was images.
- **Smaller images.** TheSportsDB gives smaller copies of each image when you add a size to the end of the link. I wrote a small helper, `sizedImageUrl`, that asks for `/small` (about 250 px) for badges and `/medium` (about 500 px) for league photos and player pictures. 250 px matches the largest size a badge is shown at, so badges still look sharp. A badge is now about 46 KB and a player picture about 139 KB, so the same browse uses about 1.5–2 MB instead of 5 MB.
- **One place to change it.** I apply the sizes in the schema files that read the API data, so every screen gets smaller images without changing any screen. The helper only changes TheSportsDB image links and keeps a size the API already chose, such as `/tiny` on the league table badges.
- **Other things that keep data low.** Data is cached for 30 minutes, so going back to a page doesn't download it again. The live table only refreshes while it is on screen, at about 1 KB a minute. Search waits until the user stops typing. Android also keeps downloaded images on the device, so they are not downloaded again.
- **Tested.** Jest tests check that the size is added, that an existing size is kept, and that links from other sites are left alone. On the emulator, badges, league photos and the player picture still looked sharp.

## Known limitations

- **Android only:** Android is the tested platform. The iOS project has no camera or photo-library usage text in `Info.plist` yet, so the camera will not work on iOS until that is added.
- **League table:** with the free API key, `lookuptable.php` returns only the top 5 rows, and only for some leagues (for example the Premier League). Other leagues show a "No table available" message.
- **Rate limit:** the cache and the request limit make it much less likely, but opening many new screens very quickly can still hit TheSportsDB's limit. The app retries, but the user may still need to wait a minute.
- **Demo accounts:** the DummyJSON login is a demo service. New accounts cannot sign in.
- **Photo storage:** photos are stored inside the app, so they are lost if the app is uninstalled.
- **Change password** is not available. The demo sign-in service does not store a new password, so a change would not take effect.
- **Profile edits** to name and email are kept on this device only. They are not sent to the sign-in service, and they apply only to the account they were made on.

## AI usage

See [AI_USAGE.md](AI_USAGE.md).

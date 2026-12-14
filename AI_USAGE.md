# AI usage

This project was built with Claude Code (an AI coding assistant). This file records how it was used and where its output had to be corrected.

## How it was used

- **Planning:** breaking the assignment requirements into build steps, and suggesting libraries.
- **Code generation:** first drafts of screens, slices, schemas and components. Each step was type-checked and run on an Android emulator before the next step started.
- **Debugging:** reading build errors, Metro errors and emulator behaviour, and proposing fixes.
- **API research:** checking which TheSportsDB endpoints and league IDs work with the free key, and what they return.
- **Review and tests:** running ESLint, the TypeScript check and Jest, and fixing what they reported.

The author decided which features to build, reviewed and ran all AI output, and made every commit.

## Where the AI output was corrected

These cases come from this project's history.

1. **New accounts could not sign in.** The sign-up form was built on DummyJSON's registration endpoint, which accepts the request but does not store the account. The problem only appeared when the author reported "Invalid password" after registering. The fix was to tell users that accounts are demo-only, to point them at the demo account, and to document this in the README.

2. **Zod 4 failed to load in the app.** Metro returned a 500 error because Zod 4 uses `export * as core`, which the React Native Babel preset does not compile. The fix was to add `@babel/plugin-transform-export-namespace-from` to `babel.config.js`.

3. **Disabled sports API key.** The first configuration used TheSportsDB key `3`, which the provider had disabled, so no teams loaded. The app was switched to the public test key `123`, which was confirmed to return data.

4. **No filled heart in the icon set.** The Feather icon set only has an outline heart. The fix was to draw Feather's heart path with `react-native-svg` in a `HeartIcon` component with a `filled` prop.

5. **Lint and test failures.**
   - The generated code passed the type check but failed ESLint: an unused variable, several `void` promise handlers, and components defined inside render functions. The code was changed to fix these, rather than turning the rules off.
   - The template `App.test.tsx` failed because the navigation packages were not transformed for Jest. The Jest config was updated so Redux Toolkit's ES-module dependency (`immer`) is transformed.
   - Tests at that point covered the URL helper, the team parser, the favourites reducer, and the note and photo validation (26 tests). There are now 123.

6. **Swiping the sport row selected a sport.** The first scrolling sport picker treated a slow finger drag as a tap: lifting the finger selected the sport where the drag started. The author found this on the emulator. The fix records where the finger first touched, and ignores the tap if the finger moved more than 10 points or the row was dragged.

7. **Rate-limit errors were not recognised.** When TheSportsDB rate-limits a client, it returns an HTML page with status 429. RTK Query reports this as a `PARSING_ERROR` with `originalStatus` 429, not as a plain 429. As a result, a burst of requests made the whole league list fail. The fix was a retry wrapper that recognises both forms. In addition, the list shows the leagues that did load, and a clear "Too many requests" message appears only if every league fails.

8. **Banner gradient was too pale.** The first gradient was drawn inside the artwork's SVG, which is scaled and cropped to fit the card. The gradient was stretched with it, and the whole banner looked washed out. The fix moved the gradient into its own SVG the size of the card, behind the artwork.

9. **Wrong expected value in a test.** For a season written as "2099/00", the AI's test expected an end year of 2000. The correct value is 2100. The test was fixed, and the season parser now handles the change of century.

10. **League table assumptions.** The AI first assumed the table endpoint returns a full table for every league. Testing showed that the free key returns only the top 5 rows, and only for some leagues (for example the Premier League). The screen now shows an empty state for leagues without a table, and the README documents the limit.

11. **Notes bugs found by the author.**
    - "Save note" needed two taps. The pages with the notes card scroll, and while the keyboard was open the first tap only closed it. The fix was `keyboardShouldPersistTaps="handled"` on those pages.
    - The Profile and Settings count of favourites "with notes or photos" only looked at teams, so notes on leagues and players were missed. The fix was one selector that counts all three kinds, with tests.
    - The author then asked for several notes per favourite, shown in two boxes: saved notes and a new note. The single `note` field became a `notes` list. The storage schema moves an old single note into the list, so notes saved before the change are kept, and a test checks this.

12. **Working process.**
    - The AI sometimes wrote several steps of code in one go, which made review harder. The author asked for step-by-step check-ins, so the work was split into smaller steps, each with a status update.
    - The author also asked the AI to make only the changes requested and never to commit or push.

## What was checked on the emulator

- Sign-in, session restore on restart, and sign-out.
- **Sport picker:** arrow buttons, finger swipes, and taps selecting the right sport.
- **League list:** sorted newest season first, including rugby, volleyball and badminton.
- **League table:** the Premier League table with its last-updated time, opening a team from a row, and the empty state for leagues without a table.
- **League details:** the YouTube card opening the league's channel, and "See more" / "See less" on About text.
- **Rate limit:** the "Too many requests" message appearing when TheSportsDB rejected requests.
- **Favourites:** leagues, teams and players, and the blue filled heart.
- **Notes:**
  - Saving a note on a team and on a league, and seeing it after a full app restart.
  - The notes card appearing on a saved player's page.
- **Photos:**
  - Choosing a photo from the library and seeing it in the notes card.
  - Taking a photo with the camera, saving it with a note, and seeing both after a full app restart.
- **Camera permission:** denied (shows a message) and blocked (offers to open Settings).
- **Expired session:** after the DummyJSON token expired (60 minutes), a restart correctly returned to the sign-in screen.

Not yet checked on the emulator:
- The two-box notes card (saving several notes, deleting a note) and the Profile count after saving a league or player note.
- The show/hide password button on the sign-in screen.
- Tabs opening on their main page after switching.
- Removing a photo.
- Dark mode being remembered after a restart.

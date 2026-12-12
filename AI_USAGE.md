# AI usage

This project was built with Claude Code (an AI coding assistant). This file records how it was used and where its output had to be corrected.

## How it was used

- **Planning:** breaking the assignment requirements into build steps, and suggesting libraries.
- **Code generation:** first drafts of screens, slices, schemas and components. Each step was type-checked and run on an Android emulator before the next step started.
- **Debugging:** reading build errors, Metro errors and emulator behaviour, and proposing fixes.
- **Review and tests:** running ESLint and Jest, and fixing what they reported.

The author reviewed and ran all AI output and made the commits.

## Where the AI output was corrected

These cases come from this project's history.

1. **New accounts could not sign in.** The sign-up form was built on DummyJSON's registration endpoint, which accepts the request but does not store the account. The problem only appeared when the author reported "Invalid password" after registering. The fix was to tell users that accounts are demo-only, to point them at the demo account, and to document this in the README.

2. **Zod 4 failed to load in the app.** Metro returned a 500 error because Zod 4 uses `export * as core`, which the React Native Babel preset does not compile. The fix was to add `@babel/plugin-transform-export-namespace-from` to `babel.config.js`.

3. **Disabled sports API key.** The first configuration used TheSportsDB key `3`, which the provider had disabled, so no teams loaded. The app was switched to the public test key `123`, which was confirmed to return data.

4. **No filled heart in the icon set.** The Feather icon set only has an outline heart. The fix was to draw Feather's heart path with `react-native-svg` in a `HeartIcon` component with a `filled` prop.

5. **Lint and test failures.** The generated code passed the type check but failed ESLint: an unused variable, several `void` promise handlers, and components defined inside render functions. The template `App.test.tsx` also failed because the navigation packages were not transformed for Jest. The code was changed to fix these, rather than turning the rules off. The Jest config was updated so Redux Toolkit's ES-module dependency (`immer`) is transformed. Tests now cover the URL helper, the team parser, the favourites reducer and the note and photo validation (26 tests).

6. **Working process.** The AI sometimes wrote several steps of code in one go, which made review harder. The author asked for step-by-step check-ins, and the work was split into smaller steps, each with a status update.

## What was checked on the emulator

- Sign-in, session restore on restart, and sign-out.
- Home list loading, and the blue filled heart on saved teams.
- Adding a note, saving it, and seeing it after an app restart.
- Choosing a photo from the library and seeing it in the notes card.
- Camera permission denied (shows a message) and blocked (offers to open Settings).

Not yet checked on the emulator: taking a photo with the camera, removing a photo, and a photo persisting across a restart.

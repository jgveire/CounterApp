# Count

Counts your exercise out loud: "Get ready", 3 to 1, "Go", then every ten seconds.
Stop pauses the count, Start continues it, and the reset button goes back to 0.
After every full minute it adds a random motivation.
The settings button turns the countdown and the motivations on or off.

- Run locally: `node serve.mjs`, then open http://localhost:4321
- Run the tests: `node --test`

There is no build step. To host it, put these on any https host:
`index.html`, `style.css`, `app.js`, `counting.js`, `speech.js`, `wake-lock.js`, `ticker.js`, `motivation.js`, `settings.js`, `press.js`,
`sw.js`, `manifest.webmanifest` and `icons/`.
Keeping the screen on, installing and offline use need https (or localhost).

When you add a file the app needs, also add it to `FILES` in `sw.js`.

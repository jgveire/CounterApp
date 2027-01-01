# Count

Counts your exercise out loud: "Get ready", 3 to 1, "Go", then every ten seconds.
Stop pauses the count, Start continues it, and the reset button goes back to 0.
The count is kept on the device: after closing the app, Continue picks up where it was.
After every full minute it adds a random motivation.
The settings can also count in minutes: it then says every minute, with a motivation every five minutes.
The settings button turns the countdown and the motivations on or off, and sets the language:
English or Dutch, by default the one of the device. All texts are in `texts.js`.

- Run locally: `node serve.mjs`, then open http://localhost:4321
- Run the tests: `node --test`
- Check the types: `npm ci` once, then `npm run check`. The types are in JSDoc comments, so there is nothing to compile.
- Run with Docker: `docker run -p 8080:8080 ghcr.io/jgveire/counterapp`, then open http://localhost:8080

Every push to `main` runs the tests and publishes a new image, tagged `latest` and `sha-<commit>`.
See `deploy/README.md` for running it on the server.

There is no build step. To host it, put these on any https host:
`index.html`, `style.css`, `app.js`, `counting.js`, `speech.js`, `wake-lock.js`, `ticker.js`, `motivation.js`, `settings.js`, `press.js`, `language.js`, `texts.js`, `storage.js`,
`sw.js`, `manifest.webmanifest` and `icons/`.
Keeping the screen on, installing and offline use need https (or localhost).

When you add a file the app needs, also add it to `FILES` in `sw.js`.

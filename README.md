# Counterpunch

*They cloned your CFO. Now what?*

**A playable simulator of AI-powered fraud.** You lead AI security at a fictional freight company. You have 90 days, a short budget and room for two hires. Then a campaign arrives by email, cloned voice and fake video, and you see what your choices were worth.

It runs in the browser, takes about five minutes and is available in **English, Português (Brasil) and Español**.

![A round of the campaign: the cloned CFO calls, with the result with and without a program](docs/images/round.png)

> **Everything is made up.** The company, the people and the messages are fictional. The odds are design assumptions of this simulator, not statistics about real fraud. See [the model](docs/MODEL.md).

## How it plays

1. **Build.** Hire up to two people and launch up to five controls: verified callback, dual approval, 48-hour hold, multichannel drills and an executive exposure audit. Order matters, because a control launched early has time to become a habit.
2. **Take the hit.** Six rounds of the same scam, side by side: a company without a program and yours. Along the way you may have to answer for an exception to the rules and for a payment run about to close.
3. **Answer to the board.** A one-page report with money lost, time to detect, friction for the business, the odds over 4,000 simulated campaigns, what each choice was worth and what to do next.

![The report to the board, comparing results with and without the program](docs/images/report.png)

## What it argues

- **People will be fooled, so the process has to hold.** Winning over the employee makes the attack stronger, but only the last two rounds move money.
- **One lucky day proves nothing.** The report shows the campaign you played and the odds behind it.
- **Security has a price.** Friction counts. Freezing everything works, and the business feels it.
- **An exception is a decision.** Skipping a rule "just this once" weakens every process control on the day it matters.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. The game itself has no dependencies.

```
git clone https://github.com/gcsoares8/counterpunch.git
cd counterpunch
```

**Windows:** double-click `play.cmd`. It starts the game and opens the browser. Close its window to stop.

**Any system:** run this and open `http://127.0.0.1:8790`.

```
node scripts/serve.mjs
```

The address only works on your machine, while the server is running. `npm start` does the same thing. If PowerShell answers that running scripts is disabled, use `npm.cmd` instead of `npm`.

| Goal | Command |
|---|---|
| Play locally | `node scripts/serve.mjs` |
| Run the tests | `npm test` |
| Build one HTML file that opens with a double click | `npm install`, then `npm run build` (writes `dist/counterpunch.html`) |

The page is static, so any static host can serve the repository root as it is.

## How it is built

| Path | What it holds |
|---|---|
| `src/scenario.js` | every number: costs, effects, budget, odds |
| `src/engine.js` | the simulation, as pure functions with no page code |
| `src/views.js`, `src/art.js` | screens and illustrations |
| `src/main.js` | state and events |
| `src/locales/` | the texts in three languages |
| `tests/` | simulation, balance and translation tests |

Both companies face the same random draws, so the only difference between them is the program. The same trick powers the **challenge link** in the report: it carries the campaign, and whoever opens it builds their own plan.

**To add a language**, copy `src/locales/en.json`, translate the values, and add the code to `LANGUAGES` in `src/i18n.js` and to the list in `scripts/build.mjs`. The tests check for missing keys and placeholders.

## Related

[Sparring](https://github.com/gcsoares8/llm-sparring) attacks the model. Counterpunch tests the people and the process around it.

## License

[MIT](LICENSE). The Barlow typeface is under the [SIL Open Font License](src/fonts/OFL.txt).

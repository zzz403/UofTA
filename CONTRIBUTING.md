# Contributing to UofTA

[Open an issue](https://github.com/zzz403/UofTA/issues/new/choose) to suggest a feature, report a bug or correct a campus detail. A game link, a place code or a nearby landmark helps others reproduce what you saw. For a building correction, a link to a public reference photo is useful. Please remove personal information from screenshots.

## Set up a local copy

Use Node.js 24 and a browser with WebGL 2. [Fork the repository](https://github.com/zzz403/UofTA/fork), clone your fork and create a branch from `main`. Run these commands from the project directory.

```sh
npm ci
npm run dev
```

Open [the local game](http://127.0.0.1:4179/uoft?lang=en). The server builds once at startup. After editing, stop it with Ctrl+C and rerun `npm run dev`. The local leaderboard uses SQLite in `data/` and needs no external service or credentials.

### Local practice

`npm run dev` serves a separate build from `.cache/dev/` on the loopback interface. Select **After the Rain** and enable **Practice**, or use the [practice link](http://127.0.0.1:4179/uoft?lang=en&track=classic&practice=1). Press **V** for triple speed and **R** to restart. Practice has unlimited time and stamina and saves no scores.

For a release preview, run `npm run build:web` and then `npm start`. The release in `dist/` and the standalone `index.html` exclude the practice controls, even on localhost. The practice query parameter only preselects the checkbox in local development.

## Find the relevant code

| Area | Starting points | What to check |
| --- | --- | --- |
| Map and search | [Place directory](src/city/places.js), [map interface](src/city/atlas.js) | Keep existing place IDs stable so saved progress and shared links still work. Check searches in both languages. |
| Campus stories | [Story text](src/city/notes.js), [source index](docs/field-guide.md) | Update both language versions for the same place ID and cite the source in the index. |
| Buildings and paths | [Building models](src/city/monuments.js), [geometry](src/city/geometry.js), [campus notes](CAMPUS.md) | Inspect the building from several angles. Check nearby entrances, steps and passages in both directions. |
| Vehicles and garage | [Floor plan](src/city/landmark/plan.js), [clearance](src/city/landmark/chassis.js), [vehicles](src/city/landmark/fleet.js) | Check steering, slopes, low obstacles and room to exit a vehicle. |
| Controls and interface | [Game loop](src/tour.js), [touch input](src/touch.js), [page layout](src/page.html) | Try keyboard and touch controls, including pause and resume. Check English and Chinese labels. |
| Races and scores | [Track definitions](src/tracks.js), [race rules](src/race.js), [trials](src/trials.js), [score API](server/api.mjs) | Check timing, replay validation and compatibility with existing scores. |

## Choose checks for your change

- **Documentation** — Preview the Markdown and follow the links you changed.
- **A single feature** — Run the relevant [tests](test). For example, `node --test test/free-drive.test.mjs` checks vehicle clearance.
- **Full suite** — Run `npm run build:web` followed by `npm test`. The web build uses the checked-in map and course data.
- **Buildings or paths** — Follow the [map rebuild instructions](CAMPUS.md#rebuild-and-verify) to refresh collision data and test navigation. Changes to baked lighting around the lawn may also require `npm run bake` and a C++17 compiler.
- **Course geometry or rules** — Run `npm run build` and `npm test`. Discuss changes to race versions, scoring or replay compatibility with the maintainer.

## Submit a pull request

Push your branch to your fork and open a pull request against `zzz403/UofTA` on `main`. Explain the change, how to try it and which checks you ran. For visual changes, include before-and-after screenshots when possible.

Keep the change focused. Include relevant source files and game data. Leave out build outputs, credentials, local databases, player records, private photos and licensed recordings. Only contribute assets you have permission to share, and include their sources and terms.

Original code contributions fall under the [MIT License](LICENSE). Music and external materials have [separate terms](CREDITS.md). The maintainer reviews and publishes game releases separately from merging pull requests.

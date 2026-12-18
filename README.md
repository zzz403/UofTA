# UofTA · Front Campus

UofTA is an unofficial 3D game set on the University of Toronto’s St. George campus. Built with Three.js, it runs in desktop and mobile browsers.

**[Play in English](https://augz.ai/uoft?lang=en) · [中文试玩](https://augz.ai/uoft?lang=zh)**

![Convocation Hall reflected in puddles on the Front Campus lawn](assets/intro_classic.webp)

In free roam, you can walk, cycle or drive around campus by day or night. The searchable map includes 200 locations and short stories about campus history, student life and research. Timed races turn familiar streets and footpaths into courses, each with its own leaderboard.

The [gameplay guide](GAMEPLAY.md), [campus modelling notes](CAMPUS.md) and [sources for campus stories](docs/field-guide.md) are in Chinese.

## Run locally

Use Node.js 24 and a browser with WebGL 2 support.

```sh
git clone https://github.com/zzz403/UofTA.git
cd UofTA
npm ci
npm run dev
```

Open [the local game](http://127.0.0.1:4179/uoft?lang=en). Restart `npm run dev` after editing to rebuild the game. The local leaderboard uses SQLite and stays separate from the public one.

## Contributing

[Open an issue](https://github.com/zzz403/UofTA/issues/new/choose) to report a bug or suggest a change. See the [contribution guide](CONTRIBUTING.md) for a tour of the codebase, tests and pull request guidelines.

## Credits and license

The [MIT License](LICENSE) covers the original program code. Music, recordings, artwork, fonts, map data and third-party materials have separate terms. See [Credits](CREDITS.md) for sources and licensing details.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

# UofTA · Front Campus

[![UofTA • A rainy afternoon at King's College Circle](assets/front-campus.jpg)](https://augz.ai/uoft?lang=en)

**[Play in English](https://augz.ai/uoft?lang=en) · [中文试玩](https://augz.ai/uoft?lang=zh) · [Contribute / 参与开发](CONTRIBUTING.md) · [Suggest a change / 提建议](https://github.com/zzz403/UofTA/issues/new/choose)**

You have 50 seconds to get from Gerstein Library to Convocation Hall. Cut across the wet grass or try to squeeze past everyone on the ring road. In free roam, take the afternoon off and explore the University of Toronto's St. George campus on foot, by bike or by car.

从 Gerstein 图书馆跑到 Convocation Hall，只有 50 秒。想慢慢逛，可以从地下车库开上大草坪，去看白求恩铜像，或者骑车穿过校园。这个独立制作的 Three.js 游戏支持电脑、手机、中英文和昼夜切换。

| [Drive out of P1 · 从地库出发](https://augz.ai/uoft?lang=zh&place=P1) | [Find Bethune · 白求恩铜像](https://augz.ai/uoft?lang=zh&place=BETH) | [After dark · 玻璃亭夜景](https://augz.ai/uoft?lang=zh&place=PAV&time=night) |
| :---: | :---: | :---: |
| [![P1 parking deck](docs/landmark/parking.jpg)](https://augz.ai/uoft?lang=en&place=P1) | [![Bronze statue of Dr. Norman Bethune](docs/landmark/bethune.jpg)](https://augz.ai/uoft?lang=en&place=BETH) | [![Glass pavilion at night](docs/landmark/pavilion-night.jpg)](https://augz.ai/uoft?lang=en&place=PAV&time=night) |

## Play · 玩法

| Mode | Where to go | Goal |
| --- | --- | --- |
| [After the Rain · 雨后赶课](https://augz.ai/uoft?lang=en&track=classic) | Gerstein → Convocation Hall | 50 s |
| [St. George Rush · 圣乔治街竞速](https://augz.ai/uoft?lang=en&track=george) | Bahen → Robarts | 150 s |
| [Finals Drive · 期末赶考](https://augz.ai/uoft?lang=en&track=exam) | Jackman → Exam Centre | 150 s |
| [Free roam · 自由漫游](https://augz.ai/uoft?lang=en&place=LAWN) | 200 map stops, including the garage under Front Campus | No timer |

**WASD** moves, **Shift** speeds up, **M** opens the map and **N** switches day and night. Press **B** beside a car or bike to get on or off. Use **Space** to jump on foot or brake in a vehicle. On mobile, drag the stick to move and swipe to look around.

**从地库试车**　到 P1 的 8c 柱旁按 B 上车。沿北墙的 Vehicle Exit 标志右转，驶出坡道。车宽和底盘允许时，可以开上广场、草坪和小路。查看[驾车路线](docs/landmark.md)、[操作说明](GAMEPLAY.md)或[校园路线与建模](CAMPUS.md)。

## Run locally · 本地运行

Use **Node.js 24** and a WebGL 2 browser. If you're planning a change, [fork the repo](https://github.com/zzz403/UofTA/fork) first and clone your fork.

```sh
git clone https://github.com/zzz403/UofTA.git
cd UofTA
npm ci
npm run dev
```

Open [the game](http://127.0.0.1:4179/uoft?lang=en) or [直接进本机 P1](http://127.0.0.1:4179/uoft?lang=zh&place=P1). The command builds once and starts a local server. Stop it with Ctrl+C and rerun `npm run dev` after editing. You can also open the generated `index.html` offline.

开发版使用本地 SQLite 排行榜，无需注册、云端数据库或密钥。首次运行按上面四条命令操作。更新源码后按 Ctrl+C 停止服务，再运行 `npm run dev`。本地成绩与线上榜单相互独立。

## Build something · 一起做校园

- **Have an idea?** [Open an issue](https://github.com/zzz403/UofTA/issues/new/choose) with the place code and what you saw or hoped to find. 中文和英文都可以。不会写代码也欢迎提供路线、照片来源和细节纠错。
- **Want to code?** Follow [the short contribution guide](CONTRIBUTING.md) to change a landmark, a campus story or how a car handles. Fork, make a branch and send a pull request to `main`. Game releases are reviewed separately.
- **Explore the sources.** [Places](src/city/places.js) · [Campus stories](docs/field-guide.md) · [Buildings](src/city/monuments.js) · [Vehicles](src/city/landmark/fleet.js) · [Tests](test)

## Credits and license · 许可

[MIT](LICENSE) covers the original program code. Music and recordings, non-code assets, map data and third-party materials are excluded. The public build keeps the synthesized radio stations and sound effects. It omits the licensed background recording from the hosted game. See [credits and license scope](CREDITS.md).

原创程序代码采用 MIT 许可。音乐、录音、非代码美术素材、地图数据及其他第三方材料另行说明。参见[素材与授权范围](CREDITS.md)。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

An independent, unofficial game. The campus is a playable reconstruction. Use official maps for real-world directions.

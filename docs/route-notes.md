# St. George 校区步道校准

地图坐标以米计，X 向校园东侧递增，Z 向校园南侧递增。下面的点位用于游戏内复测。

- Sir Daniel Wilson Residence 门洞穿行线从 (−115, −135.11) 到 (−205.8, −135.11)。西侧接 St. George 人行道，横穿道路处保留车行面。校准基于 [Wilson 步道](https://www.openstreetmap.org/way/7685351)、[门口接线](https://www.openstreetmap.org/way/27991262) 和 [Toronto 2024 正射影像](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer)。
- Huron 西侧在 X ≈ −328。Bancroft Avenue 从 Huron 向西穿过两根石柱，中心线在 Z ≈ 5.3。路面在 X ≈ −351 以西由砖面过渡到沥青，两旁延续步行铺装。Earth Sciences 南北长廊位于 X ≈ −352.3，ES1050 接入点在 (−355.5, 14.1) 附近。对照了 [ClassFind ES1050 步行照片](https://classfind.com/toronto/room/ES1050) 与 [原始长廊线](https://www.openstreetmap.org/way/395458520)，将长廊中心调整到立柱和墙之间。
- Willcocks 的 Huron 至 St. George 段采用连续步行铺装。参考 [多大步行街项目](https://www.utoronto.ca/news/u-t-s-pedestrian-friendly-street-seeks-major-revival) 和 [市议会记录](https://secure.toronto.ca/council/agenda-item.do?item=2024.TE12.41)。
- Harbord 与 Hoskin 的绿色自行车停等区、保护岛、花坛、登车区参考 [多伦多市 2025 年改造项目](https://www.toronto.ca/services-payments/streets-parking-transportation/cycling-in-toronto/torontos-cycling-infrastructure/harbord-street-and-hoskin-avenue-upgrades/) 和 [东段平面图](https://www.toronto.ca/wp-content/uploads/2024/12/8cc5-Plan-Bathurst-to-Queens-Park-2-of-2.pdf)。Elmsley Place 与 St. Joseph 街交界的彩虹横道参考 [市议会项目](https://secure.toronto.ca/council/agenda-item.do?item=2024.MM19.33)。
- 校准还覆盖 [UC 北院](https://www.openstreetmap.org/way/27944891)、Hart House 前廊、Trinity、Galbraith 和 Discovery Lane。路线来自 [OpenStreetMap 贡献者，ODbL](https://www.openstreetmap.org/copyright)。市政图纸及照片仅用来核对位置、材质和外观。

## 容易绕行的窄道

[St. Hilda’s 南侧人行道](https://www.openstreetmap.org/way/58754802)与 Massey College 北墙之间，游戏内最窄处约 1.1 米。把道路转折对准 (−88.29, −427.19) 和 (−67.91, −427.05)，避免指向宿舍墙内。[Engineering Annex 南巷](https://www.openstreetmap.org/way/1561743403)沿 Z ≈ 234.29 向西走，经过[附屋](https://www.openstreetmap.org/way/804457478)北墙。[Athletic Centre 西北角](https://www.openstreetmap.org/way/680723654)绕过运动馆外墙斜角后接到 [Harbord 北门](https://www.openstreetmap.org/way/628597951)。

[Larkin 南立面](https://www.openstreetmap.org/way/34081918)一段步道沿柱廊向南微调，X = −32 米处与主墙相距约 1.45 米。另将 [Koffler House 门前步道](https://www.openstreetmap.org/way/1275869710) 接至 (−449.38, 5.90) 的门槛外侧。

一般通行网格边长为 1.25 米，直接取格子中心会使狭道内的某些格子落在墙上。Hilda、Engineering Annex 和 [Renaissance Plaza 人行巷](https://www.openstreetmap.org/way/1187939192) 这三段改为在格子内沿路中线取样，每个点和相邻边仍做角色尺寸的净空检查。以同一版铺面和同一组坐标，分别启用和关闭局部采样复测，路线均可往返。

| 位置 | 出发 | 到达 | 修正前导航距离 | 修正后导航距离 |
| --- | --- | --- | --- | --- |
| St. Hilda’s 南侧全程 | (−108.93, −429.97) | (−55.31, −428.41) | 约 237 米 | 约 54 米 |
| Engineering Annex 南巷 | (−110.91, 234.29) | (−70.41, 234.29) | 约 53 米 | 约 41 米 |
| Renaissance Plaza | (384.32, −725.91) | (385.84, −812.10) | 约 215 米 | 约 87 米 |

铺装宽度、花坛边缘、交通标线的长度与间距、树冠或屋檐遮挡下的路面均为近似值。游戏内不模拟施工围挡、门禁时段和实时交通。

运行 `node --test test/walkways.test.mjs` 可以检查游玩区内各过街线的双向碰撞，以及 20 段重点路线每半米的地表连续性和 4 个点对的双向寻路距离。

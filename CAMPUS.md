# CLASS DASH · St. George 自由漫游

[从草坪进入](https://augz.ai/uoft?lang=zh&place=LAWN) · [从威尔逊宿舍内院进入](https://augz.ai/uoft?lang=zh&place=SDQ) · [English](https://augz.ai/uoft?lang=en&place=SDQ)

## 校园活动

- 走近建筑时点浮标或按 I 了解这里发生过的事、学生上的课和实验室研究的问题。[校园导览来源](docs/field-guide.md)收录198 个地点的资料，另有两个游戏互动地点，多个书签可能属于同一栋楼。186 个有独立观察目标的点位可显示楼前浮标，纯景观视角等只在地图上介绍。
- 从草坪出发按 G 可挑战大鹅。30 秒内按箭头提示取回三页讲义。按 E 吹口哨。这项活动只属于漫游模式。
- 走到路边的自行车或圣乔治街的汽车旁才可以按 B 上车。停车后再按 B 下车。车铃和喇叭共用 E 键，汽车停稳后按 E 会尝试掉头。
- 按 N 可切换雨后日光与夜晚。试试[夜游杰克曼儿童研究所](https://augz.ai/uoft?lang=zh&place=ANNEX&time=night)和[考试中心](https://augz.ai/uoft?lang=zh&place=EX&time=night)。[赛道与渲染说明](docs/after-rain.md)记录了门窗、车流、道路和近似部分。

## 怎么走

[本地实机预览](docs/landmark/index.html)可直接进入 P1、东南玻璃亭、坡道或白求恩铜像。进入地下后，地图会显示停车平面，绿色是充电位，蓝色是无障碍位。沿 SE 出口可到电梯，按 E 或点电梯按钮换层。在 P1 走到车旁按 B 上车，朝北开到 N 标志，右转驶向 Hart House Circle。坡底弯道可松开转向、保持油门。停稳后按 E 在有空间的地方掉头。见[Landmark 建模记录](docs/landmark.md)。

从[医学院入口](https://augz.ai/uoft?lang=zh&place=MS)直行上台阶，在玻璃门前左转。顺着蓝色吊牌，经室外庭院和桥下通道可以走到 Queen’s Park 一侧。从另一头回来时，认准 King’s College Circle 的箭头。[沿途参考和近似范围](docs/medical-sciences.md)

按 M 或点地图，在八个区域中选择地点。支持楼名、中文名及游戏内缩写。选中后可以预览路线、跟随指向下一处转弯的箭头，或直接前往。按 R 回到草坪。当前有 200 个定位点，部分短码是游戏书签。把链接中的 `place` 换成 [places.js](src/city/places.js) 中的编号就能分享起点。

步行速度为每秒 1.85 米。按住 Shift 可用每秒 8.4 米的速度跑，手机上按住「跑步」或轻点一次锁定。导航时间按步行估算。计时赛的体力、速度、碰撞和回放校验独立。

| 推荐路线 | 看点 |
| --- | --- |
| PNW → P1 → PAV → BETH | 从西北楼梯进入车库，穿过停车区从东南展廊上楼，再经医学院连廊走到白求恩铜像。 |
| SDQ → SD → SS | 从内院面朝西，沿绿篱间的路直行，上三级踏步，穿过拱顶下的侧门与灯具，再下三级踏步到 St. George Street。反向也能走。 |
| TR → HH → TC → TCQ | 从纪念塔穿到后校园，绕到 Hart House，再沿 Hoskin 到 Trinity，内院东侧设有通道。 |
| RL → RB → RBW → COMMON | Robarts 主入口、Thomas Fisher 珍本馆外的扶手与台阶、向西突出的玻璃自习楼。 |
| BA → GB → SF → KCR | 从 Bahen 穿过 St. George Street，沿 Galbraith 南侧到工程区步行街，走近 Fleming 的弧形门厅。 |
| VC → BW → UB → BUR → BWN | Old Vic 大台阶、Burwash 餐厅的尖拱与爬藤、上院宿舍的凸窗，以及穿到 Charles Street 的拱门。Lower Burwash 的十字门廊另见 BWW。 |
| ROM → WALK → BEN | 从博物馆 Bloor 一面走到 Alexandra Gates，经 Philosopher’s Walk 向南到 Hoskin。 |
| SP → STUDIO | 绕 One Spadina 的圆形街区，从南面的旧塔走到北面的玻璃工作室。 |

[地图编号与复核清单](docs/coverage.md) · [中央街区建模记录](docs/central.md) · [东区](docs/east-landmarks.md) · [西区](docs/west-notes.md) · [南区](docs/south-campus.md) · [步道记录](docs/route-notes.md)

## 桌面漫游

从 [University College 正门外](https://augz.ai/uoft?lang=zh&place=UC) 直走可登三级台阶。木门是校园外景的碰撞边界，向后退一步或转身即可离开。按 P 暂停，可在左上角切换「自动」「流畅」和「高清」。自动模式会在持续掉帧时减小绘制负载。仅转头时仍会逐帧更新。

## 空间范围和精度

游戏单位为米。原点在 Front Campus 附近，约 43.6617582° N，79.3951709° W。经纬差转为米后旋转约 16.7°，Z 轴朝校园南。漫游初始视线约朝真北偏西 17°，对准 University College 的南门。站立视高为地面以上 1.65 米。

[外边界](tools/campus/survey_mesh.py)圈起约 2.87 平方公里，含道路、楼体占地和周边街区。这个数值不能用作大学土地面积或扣除障碍后的可走面积。范围覆盖 St. George 主校园及 Bloor、Queen’s Park、Spadina 和 College 周边，向北延伸至 Annex 的教学点，向南到牙医学院和 Chestnut Residence。没有包含 UTSC、UTM。

外景选取夏季有叶、雨后放晴的状态。不同年份资料有差异，例如博物馆北入口采用 OpenROM 施工前的状态。建筑以室外为主，开放标出的穿楼门廊、内院及部分门前平台。另可走入大草坪下方的 Landmark 车库。教学楼室内、屋顶和其他地下通道未开放。大部分地面坡度作了简化，门阶和可攀登的平台有实际高度。主要建筑按测绘屋顶、立面照片和入口详图细化，一般楼体的窗数、房间、楼层分隔、材质和遮阳构件按类型推断。行人、天气、植被季相及零散街具是游戏化近似。远景以简化体量为主。

导航使用游戏内的几何和碰撞表，优先选择铺装路、路口过街线和步行道。地图标记为方便观察入口，有些位于门外或街对面。开放时间、真实路权、门禁、施工和无障碍信息请以学校为准。游戏为独立作品，与校方及市府没有隶属或背书关系。

## 参考资料

下列地图、航拍和地面照片用于定位、对照和手工建模。游戏没有打包街景、网页照片或视频。草坪环路的照片、漫步视频及材质授权另见 [素材说明](CREDITS.md)。

- [U of T 校园地图](https://map.utoronto.ca/) · [St. George Campus Plan](https://updc.utoronto.ca/wp-content/uploads/2026/08/UofT-St-George-Campus-Plan-Executive-Summary-Summer-2026.pdf#page=20) · [校区索引](https://www.sgs.utoronto.ca/wp-content/uploads/2019/07/EssentialGuideforGrads.pdf#page=13) · [楼名缩写](https://hcp2010.physics.utoronto.ca/Map_of_Campus.pdf) · [工学院校舍](https://undergrad.engineering.utoronto.ca/exams/schedules-location/) · [多伦多市正射影像](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer)。
- [Landmark Project](https://updc.utoronto.ca/project/the-landmark-project/) · [Hart House](https://harthouse.ca/about/history) · [Soldiers’ Tower](https://alumni.utoronto.ca/community/soldiers-tower/features-of-soldiers-tower) · [Sir Daniel Wilson Residence](https://www.uc.utoronto.ca/about-our-buildings-sir-daniel-wilson-uc) · [St. George 一面](https://commons.wikimedia.org/wiki/File:Sir_Daniel_Wilson_Residence_from_St._George_Street.jpg) · [西门踏步](https://www.openstreetmap.org/way/27991262)。
- [Trinity 主楼](https://www.trinity.utoronto.ca/2025/09/10/did-you-know-fascinating-facts-about-6-hoskin-avenue/) · [内院景观](https://www.gh3.ca/work/trinity-college-quadrangle) · [主门](https://commons.wikimedia.org/wiki/File:Front_portal_of_Trinity_College,_Toronto.jpg) · [Philosopher’s Walk 两端](https://www.torontojourney416.com/philosophers-walk/)。
- [Robarts 建筑展](https://features.library.utoronto.ca/robarts50/exhibit/architecture/) · [图书馆抵达指引](https://east.library.utoronto.ca/visit) · [Robarts Common](https://www.toronto.ca/wp-content/uploads/2023/06/986e-city-planning-tuda-2023-all-submission-part1.pdf#page=125) · [Thomas Fisher](https://commons.wikimedia.org/wiki/Category:Thomas_Fisher_Rare_Book_Library) · [26 级踏步](https://www.openstreetmap.org/way/395458836) · [Sidney Smith](https://commons.wikimedia.org/wiki/Category:Sidney_Smith_Hall)。
- [Bahen](https://updc.utoronto.ca/project/bahen-centre/) · [Myhal](https://commons.wikimedia.org/wiki/Category:Myhal_Centre_for_Engineering_Innovation_and_Entrepreneurship) · [Galbraith 入口景观](https://www.gh3.ca/work/uoft-galbraith-landscape) · [钢雕塑](https://news.engineering.utoronto.ca/landscaping-project-revitalizes-galbraith-entrance-as-gathering-place/) · [Sandford Fleming](https://commons.wikimedia.org/wiki/Category:Sandford_Fleming_Building) · [下段五级](https://www.openstreetmap.org/way/1429119238) · [上段七级](https://www.openstreetmap.org/way/1429119240)。
- [Victoria University 校园图](https://www.vicu.utoronto.ca/assets/Vic_Campus_Map.pdf) · [Old Vic](https://commons.wikimedia.org/wiki/Category:Old_Vic_(Victoria_University,_Toronto)) · [正门踏步](https://www.openstreetmap.org/way/81458551) · [Burwash](https://commons.wikimedia.org/wiki/Category:Burwash_Hall) · [爬藤门廊](https://commons.wikimedia.org/wiki/File:Toronto_University_2007_003.JPG) · [Regis](https://commons.wikimedia.org/wiki/Category:Regis_College,_Toronto)。
- [One Spadina](https://www.daniels.utoronto.ca/about/one-spadina) · [Koffler House](https://www.eastasianlib.org/CEAL/AnnualMeeting/CEAL2017_GettingAround_byUT.pdf#page=9) · [议会大楼](https://www.ola.org/en/ON-parliament-podcast/ep-25) · [OpenROM](https://www.rom.on.ca/about-rom/openrom) · [ROM 入口方案](https://www.hariripontarini.com/projects/rom-welcome-project)。
- [Rotman 扩建](https://updc.utoronto.ca/project/rotmans-expansion/) · [建筑师协会资料](https://torontosocietyofarchitects.ca/buildings/rotman-school-of-managagement-university-of-toronto/) · [旧屋保留工程](https://www.eraarch.ca/projects/rotman-school-of-management/) · [St. Michael’s 校园图](https://stmikes.utoronto.ca/about-us/contact-us/maps-parking) · [学院照片](https://commons.wikimedia.org/wiki/Category:University_of_St._Michael%27s_College)。

## 数据与授权

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). OpenStreetMap data and the derived map database are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

街道中心线、路径、建筑轮廓、过街设施及部分植被来自 OpenStreetMap。市府数据包括 [3D Massing](https://open.toronto.ca/dataset/3d-massing/)、[道路边缘](https://open.toronto.ca/dataset/topographic-mapping-edge-of-road/)、[人行道](https://open.toronto.ca/dataset/topographic-mapping-physical-area-of-sidewalks/)、[树木测绘点](https://open.toronto.ca/dataset/topographic-mapping-physical-location-of-trees/)、[街树清单](https://open.toronto.ca/dataset/street-tree-data/)、[路灯及杆件](https://open.toronto.ca/dataset/topographic-mapping-poles/)、停车场和市政街具。完整数据集编号在 [fetch_topo.py](tools/campus/fetch_topo.py)。街树清单的市府网页标有 OGL Toronto，CKAN 接口许可字段为空缺。

地图底栏提供下列数据下载。分发时请保留来源和授权。材质、字体和音频来源见 [素材说明](CREDITS.md)。

| 文件 | 解码 |
| --- | --- |
| [streets.bin](assets/streets.bin) | zlib 解压后为 UTF-8 JSON。街道与轮廓点以分米存储，朝向用度数。额外的立面碰撞段 `sections` 使用厘米，以 x、z、x′、z′ 为一组。 |
| [blocks.bin](assets/blocks.bin) | zlib 解压后，首四字节为小端头部长度。JSON 头记录模型、材质、楼高和点面数量。其后为按列差分的 16 位点和索引，坐标格为 5 厘米。见 [data.js](src/city/data.js)。 |
| [skyline.bin](assets/skyline.bin) | zlib 解压后为 1792 × 2432 双通道字节。每像素一米，建筑高以米计，树冠以分米计。用于窗面和地面反射、遮蔽估算。 |

## 更新地图

日常开发只需随源码分发的上述文件和 Node.js 24。改动立面、门廊、楼梯或通行边界后，先运行 `npm run build:sections`，让碰撞段与渲染形状一致。运行 `npm ci`、`npm run build`、`npm test`。另可运行 `npm run check:campus` 检验每一对定位点的双向路线、经过的每一段碰撞及专门的台阶和门洞断言。

仅在重新生成地理数据时需要 Python、GDAL、osmium-tool 及包含多伦多的区域 OSM PBF。使用新的构建目录，脚本会把市府数据及本地缓存放在其中。不要从第三方导入 pickle 缓存。市府版本、OSM 快照和几何库版本变化可能改变几何与构件编号。原版用 2026 年 WGS84 Multipatch 和局部 OSM XML，制作新版可使用 [Ontario 提取包](https://download.geofabrik.de/north-america/canada/ontario.html) 裁剪生成 XML。

```sh
export CAMPUS="$(mktemp -d)"
python3 -m venv "$CAMPUS/env"
source "$CAMPUS/env/bin/activate"
python -m pip install -r tools/campus/requirements.txt
python tools/campus/prepare_inputs.py /path/to/ontario.osm.pbf
python tools/campus/pack.py
npm run build:sections
npm run build
npm run check:campus
```

如果系统 GDAL 不在默认路径，用 `LIBGDAL` 指定同版本动态库。更换输入数据请换新的缓存目录。特定立面在 [src/city](src/city) 中，墙体开口、柱子、台阶和导航分别由 gates、access 和 walking 模块控制。线上仅进入漫游才请求这三个数据文件。离线 HTML 已内嵌。

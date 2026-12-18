# Credits · 场景与素材来源

## License scope · 许可范围

The [MIT License](LICENSE) covers the original UofTA program code. The author of each contribution keeps their copyright. Music, recordings, non-code artwork, photographs, fonts, map data and third-party materials are outside this grant. Keep the respective notices with those files.

The Web Audio synthesis and playback code is MIT-licensed. The musical works, including melodies and arrangements expressed in [grooves.js](src/city/life/grooves.js), are excluded from the MIT grant. The licensed background recording from the hosted game is absent from this repository and its builds.

MIT 许可适用于本项目的原创程序代码，包括声音合成和播放逻辑。音乐作品及录音、非代码美术资源、地图数据、字体与其他第三方材料不属于这项授权。车载电台的旋律与编曲也保留单独的权利。发布游戏或再分发素材时，请保留相应许可声明。

## Sources · 资料来源

This is an independent project set on the University of Toronto campus. Campus photographs were used as visual references. The game renders its buildings from geometry and ships no street photography.

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived map database is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See the [map data and rebuild notes](CAMPUS.md).
- Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).
- The textures listed below from [Poly Haven](https://polyhaven.com/license) are CC0. The Anton and Outfit font files have their own OFL notices. Builds include the Three.js MIT notice and both font notices.
- The public game synthesizes its sound effects and radio programmes with Web Audio. The recording used in the hosted game is excluded.

## 位置与尺度

以校园轴线为基准，场景单位为米。底图原点采用 Front Campus 公园多边形重心，约 43.6617582° N、79.3951709° W。将经纬差换算成当地东西、南北距离，旋转约 16.7°，使 University College 主立面与场景 X 轴大致平行。+Z 指校园南，漫游地图向上是校园北。地图右上角的指北针指向真北。

| 校准项 | 采用的数值 |
| --- | --- |
| 草坪重心 | 43.661731° N、79.395150° W，场景坐标 (0.78, 3.35) |
| 草坪 | 不规则草地轮廓约 1.52 公顷。环路中心线约 499 米 |
| University College 门厅南立面中轴 | (0, −90.06)，距漫游起点约 93.4 米。起始水平视线约 343°，即真北偏西约 17° |
| 赶课起点 | Gerstein 正门外的平台 (95.39, −17.00)，站立时视线在平台以上 1.65 米 |
| 赶课终点 | Convocation Hall 东北门廊，目标约 (−36.1, 80.62)，门廊两侧都能抵达 |
| 站立视高 | 1.65 米，台阶上随高度变化 |
| 自由漫游步速 | 步行 1.85 米/秒，跑步 8.4 米/秒。行走时视点轻微起伏。 |
| 方位核对 | 由北顺时针依次可见 University College、东北侧的 Soldiers’ Tower、Gerstein、玻璃亭、Medical Sciences、King’s College Road、Convocation Hall、Simcoe Hall、Knox College 和 Croft Chapter House |

## 还原范围与取舍

- 场景选取景观更新后、夏季有叶的雨后日光与夜间外观。重点是草地、步行环路、支路、入口台阶和面向草坪的外立面。自由漫游开放大草坪下的 Landmark 车库及地热展廊。教学楼室内及屋顶未开放。外圈设有漫游边界。
- 环路、草地、花坛和部分座椅按地图取点。缺少铺装面资料的支路按中心线估宽。地形按近似水平面处理，场地缓坡、排水坡度、路缘高差与树根未逐处测量。台阶高度和数量依照片估算。建筑、主要柱体、树干和座椅采用简化碰撞，低矮植被和部分细栏杆允许穿过。
- 按多张照片分别建模主塔、分层石拱、成组窗、门扇、柱廊、山墙与穹顶。雕刻、纹章、窗格、屋脊、立面背面、标牌内容和种植配置有简化。树木按冠幅和遮挡关系布置，未逐株测绘。部分照片摄于改造前，仅用于比对建筑和视线。各方向的地面参考来自不同机位，未取得同一点同一时刻的完整球幕实测影像。
- 远景按市府的楼体轮廓简化后逐边建模，按体量数据给出楼高。窗格、阳台、灯光、屋顶机房按建筑类型推算，未逐楼实测。CN Tower 按地理方向单独搭建。建筑和树木使用统一日照、阴影贴图与预计算的环境遮蔽。学生有跟随动作的投影。玻璃使用共享反射与近似的室内视差，房间布局没有实测。触屏设备降低阴影分辨率并关闭屏幕空间环境光遮蔽。天气、行人、车辆、施工状态和临时围挡不做实时模拟。
- 本作是根据公开资料手工与程序化建模的街区漫游，精度适合观景。无校方背书。测绘、导向和无障碍规划请以正式资料为准。

## 主要参考与素材

### 地图与尺度

- [校图书馆的 Gerstein 页面](https://library.utoronto.ca/library/gerstein) 确认名称和地址。入口位置比对 OpenStreetMap 的[正门节点](https://www.openstreetmap.org/node/344202170)和[应急出口节点](https://www.openstreetmap.org/node/2143489695)。台阶宽度、门扇、挑檐、灯带、校旗和自行车架按场景细节近似。

- [多伦多大学 St. George 校园地图](https://map.utoronto.ca/) 及 [Convocation Hall 出入口和校园关系图](https://lsm.utoronto.ca/conhall/images/ch%20entrances.pdf) 用于核对地名及周围道路。东北接 Hart House Circle，南侧通 King’s College Road，西北接 Erindale Walk。
- [OpenStreetMap 现场范围](https://www.openstreetmap.org/#map=18/43.66173/-79.39515) 的 [Front Campus](https://www.openstreetmap.org/way/1558376199)、[草坪](https://www.openstreetmap.org/way/6146166)、[环路](https://www.openstreetmap.org/way/4212296)、[University College](https://www.openstreetmap.org/way/8032167)、[Knox](https://www.openstreetmap.org/relation/2032) 与 [Gerstein](https://www.openstreetmap.org/relation/14756874)。[原始范围查询](https://api.openstreetmap.org/api/0.6/map?bbox=-79.3994,43.6584,-79.3920,43.6650)。经转换、简化与补绘的场地数据见 [src/site.json](src/site.json)。© OpenStreetMap contributors，按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供该衍生数据库。
- [City of Toronto 3D Massing](https://open.toronto.ca/dataset/3d-massing/) 的 2025 年 Shapefile。按图层投影还原建筑足迹，结合 AVG_HEIGHT 和 MAX_HEIGHT 校核体量，截取结果见 [src/mass.json](src/mass.json)。Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

### 航拍、步行视频与街面参考

- [多伦多大学 Landmark Project](https://updc.utoronto.ca/project/the-landmark-project/)、[KPMB 景观项目](https://www.kpmb.com/project/landscape-of-landmark-quality-university-of-toronto/) 和 [2025 Toronto Urban Design Awards 项目图册，第 127–130 页](https://www.toronto.ca/wp-content/uploads/2025/07/8eec-city-planning-tuda-2025-all-submission-part-2.pdf#page=127)。用来区分改造前的车道与改造后的灰色铺装、花园、长椅、玻璃亭。
- [市府 University College 遗产资料，第 20 页航拍及附录](https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf#page=20) 显示沿草坪望向主楼的视线、Croft、东西翼、门廊与树冠关系。另参照[第 67 页细部照片](https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf#page=67)细化立面。
- [多大工程学院的 Myhal Centre 建筑师访谈](https://news.engineering.utoronto.ca/myhal-centre-in-the-words-of-the-architects/) 用于核对 King’s College Road 一侧的现代建筑。
- [Toronto Spring Walk，2026 年 4 月 15 日](https://www.youtube.com/watch?v=KtXGrvL3OQA&t=890s)。逐帧抽查约 14 分 50 秒至 17 分 50 秒的步行街景，从 Hart House 南行到 Gerstein 和 Medical Sciences。约 16 分 27 秒可见环路上的长椅和柱灯，17 分 30 秒可见东侧旧门洞与主楼的关系。
- [草地看主楼](https://commons.wikimedia.org/wiki/File:View_of_campus_from_King%27s_College_Circle.jpg)、[北向全景](https://commons.wikimedia.org/wiki/File:UTSG_panorama_(19518534788).jpg)、[南向全景](https://commons.wikimedia.org/wiki/File:King%27s_College_Circle_UTSG_panorama.jpg) 及 [Front Campus 游客照片](https://commons.wikimedia.org/wiki/Category:Front_Campus_(University_of_Toronto))。以旧照片交叉核对两侧建筑和 CN Tower 的视线。
- [主楼正立面](https://commons.wikimedia.org/wiki/File:University_College_south_front_central_block.jpg)、[主门](https://commons.wikimedia.org/wiki/File:University_College_Main_Entrance.jpg)、[罗马式门拱纹饰](https://commons.wikimedia.org/wiki/File:Romanesque_door_detail.JPG)、[Knox 东侧入口](https://commons.wikimedia.org/wiki/File:Knoxcollege_toronto2.jpg)、[Gerstein 图集](https://commons.wikimedia.org/wiki/Category:Gerstein_Science_Information_Centre) 和 [Simcoe Hall](https://commons.wikimedia.org/wiki/File:Simcoe_Hall_(University_of_Toronto).jpg)。
- [多伦多市 Simcoe Hall 与 Convocation Hall 的 ERA Architects 实拍，第 57–58 页](https://www.toronto.ca/legdocs/mmis/2027/ph/bgrd/backgroundfile-290853.pdf#page=57) 及 [第 98–99 页](https://www.toronto.ca/legdocs/mmis/2027/ph/bgrd/backgroundfile-290853.pdf#page=98)。按照片修正门廊柱数、台阶、连接翼、会堂小窗和 Simcoe Hall 的 Palladian 窗。

### 运行时素材

实拍照片、视频帧与航拍仅用于观察，没有分发这些影像或将它们贴在建筑上。场景几何由项目代码生成。

- [Poly Haven 的 CC0 资源](https://polyhaven.com/license) 经 WebP 编码后内嵌，包括 [天空](https://polyhaven.com/a/kloppenheim_06_puresky)、[树皮](https://polyhaven.com/a/bark_brown_02)、[屋面](https://polyhaven.com/a/roof_slates_02)、[砖](https://polyhaven.com/a/brick_wall_003)、[铺装](https://polyhaven.com/a/concrete_pavement_03)、[混凝土](https://polyhaven.com/a/concrete_wall_004)、[橡木](https://polyhaven.com/a/oak_veneer_01)。天空只采样地平线以上的区域。树皮、瓦片、砖、铺装与混凝土还使用相应的法线、粗糙度和遮蔽贴图。
- Image Gen 生成的材质包括石材、草地、透明树叶簇和榆树枝叶，对应 assets/stone.webp、assets/grass.webp、assets/leaves.webp 和 assets/elm.webp。分享卡片 [assets/front-campus.jpg](assets/front-campus.jpg) 来自游戏实机渲染。
- [Anton](https://github.com/googlefonts/AntonFont) 拉丁字体通过 Fontsource 提供，[SIL Open Font License 1.1](assets/Anton-OFL.txt)。[Outfit](https://fonts.google.com/specimen/Outfit) 用于英文界面，附 [SIL Open Font License 1.1](assets/Outfit-OFL.txt)。脚步、提示音、溅水和风声由 Web Audio 合成。
- Three.js 0.180.0，MIT 许可声明随 index.html 一并提供。离线文件不需要访问任何外部服务。联网排行榜只调用同源的游戏接口。

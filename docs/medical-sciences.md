# 医学院连廊 · UTSU Welcome Path

[从国王学院环路上台阶](https://augz.ai/uoft?lang=zh&place=MS) · [English · Night walk](https://augz.ai/uoft?lang=en&place=MS&time=night)

## 从草坪一侧到 Queen’s Park

1. 面朝医学院主入口，沿两道扶手之间登上七级台阶。电脑上按住 W 就能走到门廊下。手机向前推摇杆，按住跑步可加速。
2. 在玻璃门前按蓝色路牌左转，从写有 UTSU Welcome Path 的吊牌下穿过。经过左侧的 Macleod Auditorium，朝树和长椅走。
3. 沿露台绕过花坛，穿过东侧连桥下方，再下两段台阶，抵达 Queen’s Park 一侧。返回时沿 King’s College Circle 指示牌向右转，下台阶回到环路。

这是一条双向的室外通路。玻璃门、讲堂与实验室仍是建筑边界。游戏允许走上台阶，未模拟现实门禁、施工围挡或实时的无障碍通行条件。

从东端台阶出来，沿步道走向 McMurrich 楼与医学院大楼之间的岔口，可找到[白求恩铜像](landmark.md#白求恩铜像)。地图里输入 BETH 也能直接到达。

## 模型依据

- 建筑朝向、门廊、礼堂立面与前场雕塑参考多伦多市 [150 College Street（1 King’s College Circle）历史建筑报告](https://www.toronto.ca/legdocs/mmis/2025/ph/bgrd/backgroundfile-259365.pdf#page=34)第 34 至 36 页的图 8 至 12，以及图 21。主入口上方的楼层向后退，楼梯间围合一侧。带竖向遮阳板的礼堂与门廊后面的开放平台分别建模。
- 步道经纬线和楼体轮廓参考 OpenStreetMap 的[主步道](https://www.openstreetmap.org/way/8033719)、[西侧台阶](https://www.openstreetmap.org/way/63049289)、[东侧台阶](https://www.openstreetmap.org/way/8033739)、[东侧接驳路](https://www.openstreetmap.org/way/8033738)、[架空体量](https://www.openstreetmap.org/way/988615298)及[前场雕塑位置](https://www.openstreetmap.org/node/11161387291)。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。
- 通过[多伦多市 2024 正射影像](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer)核对投影关系和铺装走向。地图数据与素材授权见[校园说明](../CAMPUS.md)。照片只用于目测参照，几何、窗格、路牌和铺装均在项目内绘制。
- 模拟的露台比平地高约 1.10 米。标高、台阶深度、东侧平台分段、混凝土收口、门窗与室内陈设均为近似。前场的造型简化自 Ted Bieler 的《Helix of Life》。吊牌、灯光、庭院植栽和座椅的位置以游戏可读性为准。

## 验证与维护

- 在 [welcome-path.js](../src/city/welcome-path.js) 中共用露台轮廓、台阶、扶手、柱位和楼梯间边界。模型见 [medical-sciences.js](../src/city/medical-sciences.js)。[gates.js](../src/city/gates.js) 处理测绘模型的三个碎片，避免一片旧外墙或屋面再次封住门廊。
- [自动检查](../test/medical.test.mjs)从实际渲染网格检测台阶表面、楼梯间包边、吊牌净高、露台上空和视线。[通行检查](../test/campus-checks.mjs)从两个方向验证步道，并从分享起点直走 32 米，覆盖中心视线和两侧少量偏转。
- 以第一人称沿折线从环路走到东口再跑回，单方向约 164 米。导航可选择更短的切角。地图的 200 个地点共 39,800 对有向起讫点可用 `npm run check:campus` 复核。修改建筑后先运行 `npm run build:sections` 再构建游戏，保留经典赶课使用的原始光照。

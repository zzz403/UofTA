# 圣乔治街和期末赶考

## 从研究所到考试中心

起点选在杰克曼儿童研究所 McCain Pavilion 朝 Spadina Road 的一面。研究所还通往 Walmer Road。游戏把车辆放在 Spadina 路面上，镜头从车内望向研究所的入口，随后转向南边。参考[研究所联系页](https://www.oise.utoronto.ca/jics/contact)、[校方扩建项目](https://updc.utoronto.ca/project/jackman-institute-child-study/)、[建筑师照片](https://www.mtaylorarch.com/more-projects/jics)和[入口近照](https://www.buttcon.com/project/university-of-toronto-dr-eric-jackman-institute-of-child-study/)。

游戏中的最后一个路口从 College St 向南转进 McCaul St。在橙色区域刹停车后，从车旁跑向道路东侧的 EX 入口。终点为 255 McCaul St 门外的方格线。玩家可以转身看到自己刚离开的车。参考[考试中心主入口](https://orientation.engsci.utoronto.ca/exam-centre/)、[多大教室目录](https://lsm.utoronto.ca/ws/f?p=210%3A1%3A%3A%3A%3A%3AP1_BLDG%2CP1_ROOM%3AEX%2C100)、[考试中心立面和旧入口](https://commons.wikimedia.org/wiki/Category:Exam_Centre_(University_of_Toronto))。

本地坐标单位为米，沿校园网格向南为 +Z，向东为 +X。路线以校园数据的道路边线为准，参考 OpenStreetMap 路段及路口位置，转角通过二次曲线衔接。起点道路中心在 (−509.41, −1086.8)，停车区域的参考中心在 (47.57, 389.46)，终点在 (55.90, 389.62)。代码见 [exam-road.js](../src/city/life/exam-road.js)。

| 游戏路段 | 主要线索 |
| --- | --- |
| Spadina Road | [研究所附近](https://www.openstreetmap.org/way/251386507) · [Bloor 路口](https://www.openstreetmap.org/way/35039157) |
| Bloor Street West | [西端](https://www.openstreetmap.org/way/1290816546) · [转入圣乔治街](https://www.openstreetmap.org/way/1290816547) |
| St. George Street | 使用道路两侧之间的中线，校正停车凹位造成的偏移。[南端弯道](https://www.openstreetmap.org/way/249842977) |
| College Street | [进入 College St](https://www.openstreetmap.org/way/446790437) |
| McCaul Street | [最后转弯](https://www.openstreetmap.org/way/1442249210) · [考试中心段](https://www.openstreetmap.org/way/133596276) |

路面、路口和建筑参考公开数据。停车位、车流、临时道路施工、加速效果与转弯速度是游戏设定。行车时玩家选择车道、转弯方向、给油和刹车时机，系统辅助跟随道路弧线。街区外与比赛无关的街道有不可见边界。游戏未模拟实时交通限制，不可据此判断现实中能否左转或停车。

## 转弯与 McCaul Street 视线

转向图标与驾驶逻辑使用同一段提前量。刹车时可以选弯，进弯后可以修正车身位置。镜头沿弯道逐步转向并回正，快速进弯时的外滑只结算一次。静止打方向时车身不会横移。游戏仍采用道路辅助，玩家负责路线内的转向、换道、避让和停车。

从 College 向南转入 McCaul 后，原本只应从草坪看到的一排远景建筑和街道重叠。一面背景墙位于停车区北侧约 45 米。现在只在经典草坪场景显示这批远景，并保留经典光照数据。全校漫游与竞速使用实际街区的楼体和投影。参见 [远景与路面测试](../test/scene.test.mjs)和[驾驶输入测试](../test/driving.test.mjs)。

同一赛道保留原来的校园榜和个人最佳。服务端通过回放规则版本兼容旧局。本机开发版的成绩处理见[本地服务](../server/local.mjs)。医学院门廊的建模与通行说明见[UTSU Welcome Path](medical-sciences.md)。

## 圣乔治街

从 Bahen Centre 开始，终点是 Robarts Library 前的横线，顺路约 552 米。开放区域从道路中线向左右各扩展约 19 米，保留建筑、树干和街道设施的碰撞。无需沿某条导引线，也不用通过中间关卡。加速带分成左右两列，每处共享一次加速。两条街道赛事分别按可见范围裁剪地图。静态压缩数据约为 512 kB 和 868 kB，进入比赛只加载所选赛道的地图包。

外景重点补充 Bahen 和 Galbraith 入口、玻璃转角、柱列、前庭和路面标识。参考[工程楼分布图](https://www.engineering.utoronto.ca/wp-content/uploads/sites/28/2022/02/U-of-T-Engineering-Building-Map-2021.pdf)、[Bahen 图集](https://www.tboake.com/sustain_casestudies/bahen_gallery.html)、[Bahen 正面照片](https://commons.wikimedia.org/wiki/File:Bahen_Front_View.jpg)、[Galbraith 门前景观](https://www.gh3.ca/work/uoft-galbraith-landscape)、[校园交通资料](https://transportation.utoronto.ca/getting-around/)和[校园公共活动研究](https://updc.utoronto.ca/wp-content/uploads/2026/06/UofT-St-George-Campus-Plan-Appendix-Public-Life-Study-Spring-2025.pdf)。

## 漫游、光线与玻璃

- 日间用低角度日照表现雨后放晴。湿铺装保留石缝和颗粒，积水才有清晰反射。接触阴影帮助柱脚、轮胎和鞋底贴地。
- 夜间路灯和入口共享一个 256 × 256 的局部光照网格。车辆使用合批近光灯，玩家的车灯随驾驶位移动。路灯位置与亮度有推算，时间不对应指定日期。
- 窗玻璃依视角混合室内视差与环境反射。门厅和多层办公窗使用不同的材质编码。房间纵深、灯光、陈设与楼层划分按建筑类型估算，不能从玻璃进入室内。
- [校园故事](field-guide.md)逐项记录 198 个地图书签的来源，另有两个游戏活动地点。浮标只在附近且视线可达时显示。教学活动和历史跨越多个年代，校园模型并非某一天的记录。

## 数据与复核

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，来源及地图派生数据依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。另见[校区数据来源及授权](../CAMPUS.md)、[西区建筑](west-notes.md)与[南区建筑](south-campus.md)。所列照片和网站用于比对，选关封面均为本项目渲染。

[自动检查](../test/activities.test.mjs)沿驾车线每隔约 0.68 米检查中心及两侧各 3.5 米处的路面和静态通行条件。[输入回放](../test/trial-driver.mjs)只产生玩家可用的方向与动作，覆盖三种圣乔治街完赛方式、四次转弯、刹停和最后一段徒步。另用只按键盘的输入每隔 0.2 至 0.4 秒调整一次车道，并在弯中持续按住转向键，分别验证普通油门和加速模式。前车只对自己行进方向前方的车辆减速，对向车在靠近时会留出少量横向空间。确认方向后车身沿路口弧线行驶，出弯时平顺回正。轻微侧擦时尝试沿车身滑开，每个候选位置都要通过相同的碰撞检查。实际操作仍须避开车流和施工障碍。


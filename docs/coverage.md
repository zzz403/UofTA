# 圣乔治校区建筑复核清单

[进入游戏](https://augz.ai/uoft?lang=zh) · [漫游指南](../CAMPUS.md) · [建模资料](central.md)

从下表点楼名可在浏览器中直接到访。游戏有 200 个定位点，包含同一栋楼的不同入口、街口和花园。表格按 [2019 年 St. George 立体地图](https://www.mie.utoronto.ca/wp-content/uploads/2019/11/3D_Map20190723.pdf) 核对 148 个楼号，另参照 [Victoria University 地图](https://vicu.utoronto.ca/assets/Vic_Campus_Map.pdf)。图上的一个编号可能对应一翼、一组楼、塔楼或门廊。后来的新项目和周边街区不在这个分母里。

147 个编号有单独制作的室外构件。BI 以清拆后的旧址呈现。这项清点只检查能否在源码中找到相应模型。入口、背立面、屋顶和每个窗洞的完成程度仍有差异。

## 下一轮实地对照

检查脚本从专门制作的模型中寻找方向不同的成组玻璃面，排除通用贴图窗。六处早期核心模型使用另一套几何生成方法，连同 BI 旧址一起跳过。其余 141 个编号中，128 个至少有两个合格方向，13 个只有一个或没有，约占抽查范围的 9.2%。

- 先看 BA、BR、GB、GI、IS、KP、MC、RG、VI、WB 的转角与背面，检查是否需要补窗、腰线和侧门。
- LB 是拱廊，TR 是纪念塔，ML 是小型马车房。应根据券洞、塔身、砌砖与木门判断，单凭玻璃面积容易误判。
- 即使表中为「两面以上」，仍需按实景核对侧墙厚度、构件间距、台基和遮挡。9.2% 不能直接解释成整个校区的未完工比例。

在项目根目录运行 `node tools/campus/coverage.mjs` 或加 `--json` 复查。[检测代码](../tools/campus/coverage.mjs) 每 10° 扫描一次，每组按约 ±15° 归类，玻璃面积至少 6 平方米，沿墙展开至少 3.2 米。两组方向相差至少约 60°、中心间距至少 3 米。相对的两面另有进深检查，以排除玻璃盒同一面墙的正反面。

## 楼号与入口

| 图上楼号 | 从这里进入 | 地图书签 | 玻璃面初筛 |
| --- | --- | --- | --- |
| AB | [天文与天体物理楼 · Astronomy & Astrophysics](https://augz.ai/uoft?lang=zh&place=AB) | AB | 两面以上 |
| AD | [招生事务楼 · Enrolment Services](https://augz.ai/uoft?lang=zh&place=AD) | AD | 两面以上 |
| AH | [穆佐校友楼 · Muzzo Family Alumni Hall](https://augz.ai/uoft?lang=zh&place=AH) | AH | 两面以上 |
| AN | [安斯利宿舍 · Annesley Hall](https://augz.ai/uoft?lang=zh&place=AN) | AN | 两面以上 |
| AP | [人类学楼 · Anthropology Building](https://augz.ai/uoft?lang=zh&place=AP) | AP | 两面以上 |
| BA | [巴亨信息技术中心 · Bahen Centre](https://augz.ai/uoft?lang=zh&place=BA) | BA | 一面 |
| BC | [伯奇·卡内基图书馆 · Birge-Carnegie Library](https://augz.ai/uoft?lang=zh&place=BC) | BC | 两面以上 |
| BF | [班克罗夫特楼 · Bancroft Building](https://augz.ai/uoft?lang=zh&place=BF) | BF | 两面以上 |
| BI | [学院街 100 号 · 班廷研究所旧址 · 100 College Street · Former Banting Institute](https://augz.ai/uoft?lang=zh&place=BI) | BI | 清拆旧址 |
| BL | [比塞尔楼 · Claude T. Bissell Building](https://augz.ai/uoft?lang=zh&place=BL) | BL | 两面以上 |
| BN | [克拉拉·本森楼 · Clara Benson Building](https://augz.ai/uoft?lang=zh&place=BN) | BN | 两面以上 |
| BR | [布伦南楼 · Brennan Hall](https://augz.ai/uoft?lang=zh&place=BR) | BR | 一面 |
| BS | [圣巴西尔教堂 · St. Basil’s Church](https://augz.ai/uoft?lang=zh&place=BS) | BS | 两面以上 |
| BT | [伊莎贝尔·巴德剧院 · Isabel Bader Theatre](https://augz.ai/uoft?lang=zh&place=BT) | BT | 两面以上 |
| BW | [伯沃什餐厅 · Burwash Dining Hall](https://augz.ai/uoft?lang=zh&place=BW) | BW | 两面以上 |
| CA | [校园合作托儿中心 · Campus Co-op Day Care](https://augz.ai/uoft?lang=zh&place=CA) | CA | 两面以上 |
| CG | [加拿大艺廊 · Canadiana Gallery](https://augz.ai/uoft?lang=zh&place=CG) | CG | 两面以上 |
| CH | [大会堂 · Convocation Hall](https://augz.ai/uoft?lang=zh&place=CH) | CH | 核心模型 |
| CN | [栗树街宿舍 · Chestnut Residence](https://augz.ai/uoft?lang=zh&place=CHEST) | CHEST | 两面以上 |
| CO | [圣乔治街 162 号旧址 · 162 St George · Historic](https://augz.ai/uoft?lang=zh&place=CO) | CO | 两面以上 |
| CR | [卡尔楼 · Carr Hall](https://augz.ai/uoft?lang=zh&place=CR) | CR | 两面以上 |
| CS | [继续教育学院 · School of Continuing Studies](https://augz.ai/uoft?lang=zh&place=CS) | CS | 两面以上 |
| CU | [坎伯兰楼 · Cumberland House](https://augz.ai/uoft?lang=zh&place=CU) | CU | 两面以上 |
| CX | [传播事务楼 · Communications House](https://augz.ai/uoft?lang=zh&place=CX) | CX | 两面以上 |
| DA | [丹尼尔斯建筑学院 · One Spadina Crescent](https://augz.ai/uoft?lang=zh&place=SP) | SP | 两面以上 |
| DC | [唐纳利中心 · Donnelly Centre](https://augz.ai/uoft?lang=zh&place=DON) | DON | 两面以上 |
| DN | [牙医学院 · Faculty of Dentistry](https://augz.ai/uoft?lang=zh&place=DN) | DN | 两面以上 |
| DR | [普里查德校友楼 · Prichard Alumni House](https://augz.ai/uoft?lang=zh&place=DR) | DR | 两面以上 |
| EA | [工程附楼 · Engineering Annex](https://augz.ai/uoft?lang=zh&place=EA) | EA | 两面以上 |
| EH | [埃尔姆斯利楼 · Elmsley Hall](https://augz.ai/uoft?lang=zh&place=EH) | EH | 两面以上 |
| EJ | [爱德华·约翰逊音乐楼 · Edward Johnson Building](https://augz.ai/uoft?lang=zh&place=EJ) | EJ | 两面以上 |
| EM | [以马内利学院 · Emmanuel College](https://augz.ai/uoft?lang=zh&place=EM) | EM | 两面以上 |
| EP | [斯图尔特楼 · Stewart Building](https://augz.ai/uoft?lang=zh&place=EP) | EP | 两面以上 |
| ER | [幼儿教育中心 · Early Learning Centre](https://augz.ai/uoft?lang=zh&place=ER) | ER | 两面以上 |
| ES | [地球科学中心 · Earth Sciences Centre](https://augz.ai/uoft?lang=zh&place=ES) | ES | 两面以上 |
| EX | [考试中心 · Exam Centre](https://augz.ai/uoft?lang=zh&place=EX) | EX | 两面以上 |
| FA | [大学教师协会 · Faculty Association](https://augz.ai/uoft?lang=zh&place=FA) | FA | 两面以上 |
| FC | [教职员俱乐部 · Faculty Club](https://augz.ai/uoft?lang=zh&place=FC) | FC | 两面以上 |
| FE | [布洛尔西街 371 号 · 371 Bloor West](https://augz.ai/uoft?lang=zh&place=FE) | FE | 两面以上 |
| FG | [菲茨杰拉德楼 · FitzGerald Building](https://augz.ai/uoft?lang=zh&place=FG) | FG | 两面以上 |
| FH | [法尔科纳楼 · Falconer Hall](https://augz.ai/uoft?lang=zh&place=FH) | FH | 两面以上 |
| FI | [菲尔兹数学研究所 · Fields Institute](https://augz.ai/uoft?lang=zh&place=FI) | FI | 两面以上 |
| GA | [盖奇楼 · Gage Building](https://augz.ai/uoft?lang=zh&place=GA) | GA | 两面以上 |
| GB | [加尔布雷思楼 · Galbraith Building](https://augz.ai/uoft?lang=zh&place=GB) | GB | 一面 |
| GC | [戈德林学生活动中心 · Goldring Student Centre](https://augz.ai/uoft?lang=zh&place=GSC) | GSC | 两面以上 |
| GD | [研究生公寓 · Graduate House](https://augz.ai/uoft?lang=zh&place=GD) | GD | 两面以上 |
| GE | [格拉斯金楼 · Max Gluskin House](https://augz.ai/uoft?lang=zh&place=GE) | GE | 两面以上 |
| GI | [乔治·伊格纳季耶夫剧院 · George Ignatieff Theatre](https://augz.ai/uoft?lang=zh&place=GI) | GI | 一面 |
| GM | [卢埃拉梅西剧场 · Luella Massey Studio Theatre](https://augz.ai/uoft?lang=zh&place=GM) | GM | 两面以上 |
| GO | [戈德林高性能体育中心 · Goldring Centre](https://augz.ai/uoft?lang=zh&place=GOLD) | GOLD | 两面以上 |
| GR | [格雷厄姆图书馆 · John W. Graham Library](https://augz.ai/uoft?lang=zh&place=GR) | GR | 两面以上 |
| GS | [研究生院 · School of Graduate Studies](https://augz.ai/uoft?lang=zh&place=GS) | GS | 两面以上 |
| GU | [研究生会馆 · Graduate Students’ Union](https://augz.ai/uoft?lang=zh&place=GU) | GU | 两面以上 |
| HA | [霍尔坦楼 · Haultain Building](https://augz.ai/uoft?lang=zh&place=HA) | HA | 两面以上 |
| HH | [哈特之家 · Hart House](https://augz.ai/uoft?lang=zh&place=HH) | HH | 两面以上 |
| HI | [圣希尔达学院 · St. Hilda’s College](https://augz.ai/uoft?lang=zh&place=HI) | HI | 两面以上 |
| HS | [健康科学楼 · Health Sciences Building](https://augz.ai/uoft?lang=zh&place=HS) | HS | 两面以上 |
| HU | [休伦街 215 号 · 215 Huron Street](https://augz.ai/uoft?lang=zh&place=HU) | HU | 两面以上 |
| IA | [拉姆齐赖特故居 · R. Ramsay Wright House](https://augz.ai/uoft?lang=zh&place=IA) | IA | 两面以上 |
| IN | [因尼斯学院 · Innis College](https://augz.ai/uoft?lang=zh&place=IN) | IN | 两面以上 |
| IR | [劳资关系研究中心 · Centre for Industrial Relations](https://augz.ai/uoft?lang=zh&place=CIR) | CIR | 两面以上 |
| IS | [因尼斯宿舍 · Innis Residence](https://augz.ai/uoft?lang=zh&place=INR) | INR | 一面 |
| JH | [杰克曼人文楼 · Jackman Humanities Building](https://augz.ai/uoft?lang=zh&place=JH) | JH | 两面以上 |
| JP | [韦尔斯利西街 90 号 · 90 Wellesley West](https://augz.ai/uoft?lang=zh&place=JP) | JP | 两面以上 |
| KL | [凯利图书馆 · John M. Kelly Library](https://augz.ai/uoft?lang=zh&place=KL) | KL | 两面以上 |
| KP | [科夫勒楼 · Koffler House](https://augz.ai/uoft?lang=zh&place=KP) | KP | 一面 |
| KS | [科夫勒学生服务中心 · Koffler Student Services](https://augz.ai/uoft?lang=zh&place=KS) | KS | 两面以上 |
| KX | [诺克斯学院 · Knox College](https://augz.ai/uoft?lang=zh&place=KX) | KX | 核心模型 |
| LA | [杰拉尔德·拉金楼 · Gerald Larkin Building](https://augz.ai/uoft?lang=zh&place=LA) | LA | 两面以上 |
| LB | [伯沃什拱廊 · Lower Burwash Passage](https://augz.ai/uoft?lang=zh&place=BWW) | BWW | 未检出 |
| LC | [洛雷托学院 · Loretto College](https://augz.ai/uoft?lang=zh&place=LC) | LC | 两面以上 |
| LG | [法斯肯楼 · Fasken Martineau Building](https://augz.ai/uoft?lang=zh&place=LG) | LG | 两面以上 |
| LI | [莉莲·梅西楼 · Lillian Massey Building](https://augz.ai/uoft?lang=zh&place=LI) | LI | 两面以上 |
| LM | [拉什·米勒化学楼 · Lash Miller Laboratories](https://augz.ai/uoft?lang=zh&place=LM) | LM | 两面以上 |
| LW | [杰克曼法学院楼 · Jackman Law Building](https://augz.ai/uoft?lang=zh&place=LAW) | LAW | 两面以上 |
| M2 | [MaRS 创新区 · MaRS Discovery District](https://augz.ai/uoft?lang=zh&place=M2) | M2 | 两面以上 |
| MA | [梅西学院 · Massey College](https://augz.ai/uoft?lang=zh&place=MA) | MA | 两面以上 |
| MB | [拉松德矿业楼 · Lassonde Mining Building](https://augz.ai/uoft?lang=zh&place=MB) | MB | 两面以上 |
| MC | [机械工程楼 · Mechanical Engineering](https://augz.ai/uoft?lang=zh&place=MC) | MC | 一面 |
| ME | [女王公园东街 39 号 · 39 Queen’s Park Crescent East](https://augz.ai/uoft?lang=zh&place=ME) | ME | 两面以上 |
| MG | [玛格丽特·艾迪生宿舍 · Margaret Addison Hall](https://augz.ai/uoft?lang=zh&place=MG) | MG | 两面以上 |
| MK | [蒙克学院布洛尔楼 · Munk School at Bloor](https://augz.ai/uoft?lang=zh&place=MK) | MK | 两面以上 |
| ML | [麦克卢汉马车房 · McLuhan Coach House](https://augz.ai/uoft?lang=zh&place=ML) | ML | 未检出 |
| MM | [麦克唐纳莫瓦特楼 · MacDonald-Mowat House](https://augz.ai/uoft?lang=zh&place=MM) | MM | 两面以上 |
| MO | [莫里森宿舍 · Morrison Hall](https://augz.ai/uoft?lang=zh&place=MO) | MO | 两面以上 |
| MP | [麦克伦南物理实验楼 · McLennan Physical Laboratories](https://augz.ai/uoft?lang=zh&place=MP) | MP | 两面以上 |
| MR | [麦克默里奇楼 · McMurrich Building](https://augz.ai/uoft?lang=zh&place=MR) | MR | 两面以上 |
| MS | [医学院大楼 · Medical Sciences](https://augz.ai/uoft?lang=zh&place=MS) | MS | 核心模型 |
| MU | [蒙克学院 · Munk School](https://augz.ai/uoft?lang=zh&place=MU) | MU | 两面以上 |
| MY | [迈哈尔工程中心 · Myhal Centre](https://augz.ai/uoft?lang=zh&place=MY) | MY | 两面以上 |
| NB | [博登北楼 · North Borden Building](https://augz.ai/uoft?lang=zh&place=NB) | NB | 两面以上 |
| NC | [新学院 · New College](https://augz.ai/uoft?lang=zh&place=NC) | NC | 两面以上 |
| NF | [诺思罗普·弗莱楼 · Northrop Frye Hall](https://augz.ai/uoft?lang=zh&place=NF) | NF | 两面以上 |
| NL | [内勒楼 · C. David Naylor Building](https://augz.ai/uoft?lang=zh&place=NL) | NL | 两面以上 |
| NR | [新学院三号楼 · New College III](https://augz.ai/uoft?lang=zh&place=NC3) | NC3 | 两面以上 |
| OA | [旧行政楼 · Old Admin Building](https://augz.ai/uoft?lang=zh&place=OA) | OA | 两面以上 |
| OH | [奥德特楼 · Odette Hall](https://augz.ai/uoft?lang=zh&place=OH) | OH | 两面以上 |
| OI | [安大略教育研究院 · OISE](https://augz.ai/uoft?lang=zh&place=OI) | OI | 两面以上 |
| PB | [药学院大楼 · Leslie Dan Pharmacy](https://augz.ai/uoft?lang=zh&place=PB) | PB | 两面以上 |
| PG | [圣乔治街 45 号 · 45 St George Street](https://augz.ai/uoft?lang=zh&place=PG) | PG | 两面以上 |
| PI | [女王公园东街 59 号 · 59 Queen’s Park Crescent East](https://augz.ai/uoft?lang=zh&place=PI) | PI | 两面以上 |
| PR | [普拉特图书馆 · E. J. Pratt Library](https://augz.ai/uoft?lang=zh&place=PR) | PR | 两面以上 |
| PT | [普拉特楼 · D. L. Pratt Building](https://augz.ai/uoft?lang=zh&place=PT) | PT | 两面以上 |
| RB | [费希尔珍本图书馆 · Thomas Fisher Rare Book Library](https://augz.ai/uoft?lang=zh&place=RB) | RB | 两面以上 |
| RG | [瑞吉斯学院 · Regis College](https://augz.ai/uoft?lang=zh&place=REGIS) | REGIS | 一面 |
| RJ | [罗厄尔·杰克曼宿舍 · Rowell Jackman Hall](https://augz.ai/uoft?lang=zh&place=RJ) | RJ | 两面以上 |
| RL | [罗巴茨图书馆 · Robarts Library](https://augz.ai/uoft?lang=zh&place=RL) | RL | 两面以上 |
| RM | [麦考尔街 254 至 256 号 · 254–256 McCaul Street](https://augz.ai/uoft?lang=zh&place=RM) | RM | 两面以上 |
| RS | [罗斯布鲁楼 · Rosebrugh Building](https://augz.ai/uoft?lang=zh&place=RS) | RS | 两面以上 |
| RT | [罗特曼管理学院 · Rotman School of Management](https://augz.ai/uoft?lang=zh&place=RT) | RT | 两面以上 |
| RU | [康复科学楼 · Rehabilitation Sciences Building](https://augz.ai/uoft?lang=zh&place=RU) | RU | 两面以上 |
| RW | [拉姆齐·赖特楼 · Ramsay Wright Building](https://augz.ai/uoft?lang=zh&place=WRIGHT) | WRIGHT | 两面以上 |
| SB | [博登南楼 · South Borden Building](https://augz.ai/uoft?lang=zh&place=SB) | SB | 两面以上 |
| SC | [苏塞克斯庭院 · Sussex Court](https://augz.ai/uoft?lang=zh&place=SC) | SC | 两面以上 |
| SD | [丹尼尔·威尔逊宿舍 · Sir Daniel Wilson Residence](https://augz.ai/uoft?lang=zh&place=SD) | SD | 两面以上 |
| SF | [桑福德·弗莱明楼 · Sandford Fleming Building](https://augz.ai/uoft?lang=zh&place=SF) | SF | 两面以上 |
| SI | [西姆科楼 · Simcoe Hall](https://augz.ai/uoft?lang=zh&place=SI) | SI | 核心模型 |
| SK | [社会工作学院 · Factor-Inwentash Faculty of Social Work](https://augz.ai/uoft?lang=zh&place=SK) | SK | 两面以上 |
| SM | [格斯坦图书馆 · Gerstein Library](https://augz.ai/uoft?lang=zh&place=SM) | SM | 核心模型 |
| SO | [斯图尔特天文台 · Stewart Observatory](https://augz.ai/uoft?lang=zh&place=SO) | SO | 两面以上 |
| SR | [索巴拉宿舍 · Sorbara Hall](https://augz.ai/uoft?lang=zh&place=SOR) | SOR | 两面以上 |
| SS | [西德尼·史密斯楼 · Sidney Smith Hall](https://augz.ai/uoft?lang=zh&place=SS) | SS | 两面以上 |
| SU | [学生中心 · Student Commons](https://augz.ai/uoft?lang=zh&place=SCOM) | SCOM | 两面以上 |
| SX | [苏塞克斯大道 40 号 · 40 Sussex Avenue](https://augz.ai/uoft?lang=zh&place=SX) | SX | 两面以上 |
| TC | [三一学院 · Trinity College](https://augz.ai/uoft?lang=zh&place=TC) | TC | 两面以上 |
| TF | [蒂菲楼 · Teefy Hall](https://augz.ai/uoft?lang=zh&place=TF) | TF | 两面以上 |
| TH | [多伦多神学院 · Toronto School of Theology](https://augz.ai/uoft?lang=zh&place=TH) | TH | 两面以上 |
| TR | [士兵纪念塔 · Soldiers’ Tower](https://augz.ai/uoft?lang=zh&place=TR) | TR | 未检出 |
| TT | [斯帕达纳大道 455 号 · 455 Spadina Avenue](https://augz.ai/uoft?lang=zh&place=TT) | TT | 两面以上 |
| UB | [伯沃什上院宿舍 · Burwash Upper Houses](https://augz.ai/uoft?lang=zh&place=UB) | UB | 两面以上 |
| UC | [大学学院 · University College](https://augz.ai/uoft?lang=zh&place=UC) | UC | 核心模型 |
| UP | [大学学院学生活动楼 · University College Union](https://augz.ai/uoft?lang=zh&place=UP) | UP | 两面以上 |
| VA | [校队冰场 · Varsity Arena](https://augz.ai/uoft?lang=zh&place=VA) | VA | 两面以上 |
| VC | [维多利亚学院 · Victoria College](https://augz.ai/uoft?lang=zh&place=VC) | VC | 两面以上 |
| VI | [诺娜麦克唐纳访客中心 · Nona Macdonald Visitors Centre](https://augz.ai/uoft?lang=zh&place=VI) | VI | 一面 |
| VP | [校队场馆服务楼 · Varsity Pavilion](https://augz.ai/uoft?lang=zh&place=VP) | VP | 两面以上 |
| WA | [圣乔治街 123 号 · 123 St. George Street](https://augz.ai/uoft?lang=zh&place=WA) | WA | 两面以上 |
| WB | [沃尔伯格楼 · Wallberg Building](https://augz.ai/uoft?lang=zh&place=WB) | WB | 一面 |
| WE | [韦特莫尔宿舍 · Wetmore Hall](https://augz.ai/uoft?lang=zh&place=WE) | WE | 两面以上 |
| WI | [威尔逊堂 · Wilson Hall](https://augz.ai/uoft?lang=zh&place=WI) | WI | 两面以上 |
| WO | [伍兹沃思宿舍 · Woodsworth Residence](https://augz.ai/uoft?lang=zh&place=WOOD) | WOOD | 两面以上 |
| WR | [杰克曼儿童研究所 · Jackman Institute](https://augz.ai/uoft?lang=zh&place=ANNEX) | ANNEX | 两面以上 |
| WS | [体育活动中心 · Athletic Centre](https://augz.ai/uoft?lang=zh&place=AC) | AC | 两面以上 |
| WT | [惠特尼楼 · Whitney Hall](https://augz.ai/uoft?lang=zh&place=WT) | WT | 两面以上 |
| WW | [伍兹沃思学院 · Woodsworth College](https://augz.ai/uoft?lang=zh&place=WW) | WW | 两面以上 |
| WY | [威克里夫学院 · Wycliffe College](https://augz.ai/uoft?lang=zh&place=WY) | WY | 两面以上 |
| XG | [原丹尼尔斯学生活动中心 · Former Daniels Commons](https://augz.ai/uoft?lang=zh&place=XG) | XG | 两面以上 |
| ZC | [学院街 88 号 · 88 College Street](https://augz.ai/uoft?lang=zh&place=ZC) | ZC | 两面以上 |

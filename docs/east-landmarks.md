# 校园东区与 Bloor Street 的建筑校对

多数建筑采用项目已有的多伦多市三维建筑数据作为基准轮廓，配合 [2024 年 8 厘米正射影像](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer) 核对外墙的位置、朝向和相邻街道。地面照片只用来比对外观。窗格、门扇、栏杆、檐口、雕饰和植被均由代码绘制，没有把参考照片贴入场景。坐标和高度均以米计，X 向校园东侧递增，Z 向校园南侧递增。

编号沿用 [多伦多大学工学院保存的 2019 年 St. George 校区地图](https://www.mie.utoronto.ca/wp-content/uploads/2019/11/3D_Map20190723.pdf)。图号用于查找场馆。道路、现有轮廓与建筑间距以测绘和较新的正射影像为准。

| 地图区块 | 2019 校图编号 | 游戏中的不同命名 |
| --- | --- | --- |
| St. Michael’s | CR、BS、KL、LC、EH、AH、PI | Odette Hall 与 St. Basil’s 共用一组场景。H2 和 FOUND 参照学院目录另设。 |
| Victoria | EM、NF、PR、BT、GC、LI、AN、BC、MG、RJ | GC 在游戏中为 GSC。 |
| Queen’s Park 东侧与 Wellesley | TH、ME、ML、JP | ME、PI、JP 在原图中按门牌检索。 |
| Queen’s Park 西侧 | LW、FH | LW 在游戏中分为 LAW 和 Flavelle House。 |
| Varsity | VA、VP、GO | VA 对应冰场，VARSITY 对应体育场，GO 在游戏中为 GOLD。 |
| Bloor | OI、SK、JH | BATA 是额外的街角地标。 |
| College Street | ZC | 地图名称为 88 College Street。 |

## St. Michael’s College

- [Carr Hall 与 Odette Hall 的校舍照片](https://commons.wikimedia.org/wiki/Category:University_of_St._Michael%27s_College) 用于核对 Carr Hall 的东入口、钟楼、直窗的分组和相邻校舍的退距。入口平台中心线在 (472.58, −251.65)，朝向东侧。
- [St. Basil’s Church 的建筑沿革](https://stmikes.utoronto.ca/news/delving-into-st-basils-rich-architectural-history) 和 [多角度照片](https://commons.wikimedia.org/wiki/Category:St._Basil%27s_Church_(Toronto)) 用于校对钟楼、陡坡屋顶、窗花、扶壁以及中殿两侧的门。两道台阶分别落在 (621.70, −324.05) 与 (602.73, −331.24)。St. Joseph Street 方向的大窗下方没有另开门。花窗图案、屋面接缝、低矮附楼和侧门内凹的深度按照片估计。
- [John M. Kelly Library 的校方介绍](https://library.stmikes.utoronto.ca/about/history/) 和 [街角与窗洞照片](https://commons.wikimedia.org/wiki/Category:John_M._Kelly_Library) 可用于核对预制混凝土窗罩的倾角、侧墙和退入式玻璃入口。临 St. Joseph Street 的两片测绘墙面原本封住底层，现已和碰撞面同步移除。从 (531.4, −236.8) 向南可进柱廊，抵达 (531.4, −217.7)。[William McElcheran 的双面铜雕](https://library.stmikes.utoronto.ca/william-mcelcheran-sculpture/) 只按人群的轮廓与铜色作示意，人物姿态、刻字和五官没有逐一复原。

## Victoria University 与 Queen’s Park

- [Emmanuel College](https://commons.wikimedia.org/wiki/Category:Emmanuel_College_(University_of_Toronto)) 的南入口与 Queen’s Park 方向的塔楼各自按照片建模。七级台阶通往 (346.68, −446.28)。拱饰、雕像、藤蔓覆盖和前庭青铜雕塑作了简化。相邻的 [Northrop Frye Hall](https://commons.wikimedia.org/wiki/Category:Northrop_Frye_Hall) 保留横向窗带和独立的中央入口。
- [E. J. Pratt Library 的建筑记录](https://torontosocietyofarchitects.ca/buildings/e-j-pratt-library-victoria-university-university-of-toronto/) 与 [正门和廊架照片](https://commons.wikimedia.org/wiki/Category:E._J._Pratt_Library) 显示入口上方有整片浅色石墙，接近檐口才有一条窄窗。入口位于 (447.61, −411.51)，台阶两侧的石墙形成门廊。板材分缝、照明和灌木位置为近似值。
- [Isabel Bader Theatre](https://torontosocietyofarchitects.ca/buildings/isabel-bader-theatre-university-of-toronto/) 的 Charles Street 一侧有侧墙、雨篷和四级台阶，门位于 (376.15, −532.42)。南侧的玻璃门厅向西转角。街对面的 [Goldring Student Centre](https://torontosocietyofarchitects.ca/buildings/wymilwood-student-union-now-goldring-student-centre-victoria-university-university-of-toronto/) 结合 [改建后的照片](https://commons.wikimedia.org/wiki/Category:Goldring_Student_Centre) 校对旧砖翼楼、连廊、玻璃中庭和浅色石板翼楼。两栋的钢框分格、附属门和后勤立面按可见部分推算。
- [Lillian Massey Building](https://commons.wikimedia.org/wiki/Category:Lillian_Massey_Building) 的主门位于 (320.59, −668.35)，朝 Queen’s Park。保留测绘模型中的主廊四根圆柱和北翼半柱，补齐柱头、山墙、门窗和街角收口。前方采用一组连续的六级台阶，照片中侧边另有坡道。柱头卷纹、山墙纹章以及后院的开窗数量为近似值。

## Queen’s Park 西侧法学院

- [Jackman Law Building 的设计记录](https://www.hariripontarini.com/projects/jackman-law-building) 和 [校方竣工照片](https://updc.utoronto.ca/project/jackman-law-building/) 显示玻璃面沿路弯曲，竖向石材遮阳片延续至入口上方。场景用分段墙体跟随测绘弧线，六级台阶通到 (248.54, −415.38)。入口雨篷厚度、台阶尺寸、灯具位置和西侧图书馆的细部是估算。
- [Flavelle House 的历史记录](https://www.jackmanlaw.utoronto.ca/building-flavelle-house) 与 [主立面照片](https://commons.wikimedia.org/wiki/Category:Flavelle_House) 用于复原柱廊、侧翼拱窗和山墙。原始几何将入口填高了 4.6 米，现已剔除对应墙体及碰撞，补齐四根圆柱的下半部。可在三处柱间通行，正门约在 (246.7, −435.4)。柱头雕花、花盆、烟囱和后院窗格作了简化。
- [多伦多市历史建筑调查第 46 页](https://www.toronto.ca/legdocs/mmis/2020/te/bgrd/backgroundfile-156725.pdf#page=46) 与 [Falconer Hall 的近景照片](https://commons.wikimedia.org/wiki/Category:Falconer_Hall) 证实主立面朝东。台阶中心线抵达 (267.34, −503.08)。山墙、凸窗与入口在同一面，屋脊高度、侧翼窗格和藤蔓覆盖程度按影像估计。

## Varsity 与 Devonshire Place

- [校方体育场馆说明](https://kpe.utoronto.ca/facility/varsity-centre-arena) 和 [Bloor 方向照片](https://www.torontojourney416.com/varsity-stadium/) 用于区分冰场、田径场与东看台。保留原测绘冰场，补齐屋面接缝、红砖外墙、看台下 Bloor 一侧的主门厅和北边记分牌。实际观众入口通过 Varsity Centre。树冠遮挡的南立面、后勤门及看台的支架间距按影像推算。游戏中的 VA 跳转到冰场南侧，VARSITY 跳转到跑道。
- [Varsity Pavilion 的立面与施工照片](https://wsmtp.cpci.ca/en/about_us/project_month/february_2010/) 显示主入口沿南看台向球场斜切，浅色预制板下方是玻璃门厅。原来的体块把一路延伸至西翼的低廊封死，现按东西两组房间与中间遮篷分开处理。沿 (−25.21, −522.10) 到 (15.19, −521.90) 可双向行走。柱距、近端门窗与背面的材质分界均为近似。
- [MJMA 建筑师项目页](https://www.mjma.ca/campus/university-of-toronto-goldring-centre) 与 [沿街照片](https://commons.wikimedia.org/wiki/Category:Goldring_Centre_for_High_Performance_Sport) 用于校准体育中心临 Devonshire Place 的折面玻璃、交错钢撑与深色上层。两端入口约在 (−68.3, −590) 和 (−68.3, −648)。下沉庭院用浅色防护玻璃和深色侧墙表示，未加入地下场地。北端采用 2024 航拍与测绘模型，未画入后续的 [Academic Wood Tower](https://updc.utoronto.ca/project/academic-wood-tower/)。

## Bloor Street 与 St. George Street

- [OISE 校方出入口说明](https://www.oise.utoronto.ca/about/cao/OISEBuildingAccess)、[门厅改造](https://arido.ca/arido-award-ontario-institute-for-studies-in-education-lobby-and-entrance/) 和 [塔楼照片](https://commons.wikimedia.org/wiki/Category:Ontario_Institute_for_Studies_in_Education_Building) 分别用于入口方位、露明混凝土和高层折窗。两处四级台阶通往 Bloor 南向入口与东侧停车场入口。门廊背后的塔楼以每层两组 V 形窗向上重复，北翼远端窗洞简化。台阶高度和东门横向位置按测绘柱列估计，现实中的无障碍坡道、地铁站通道未复原。
- [Factor-Inwentash 学院的楼体近照](https://socialwork.utoronto.ca/about-us/) 和 [开学季街边照片](https://socialwork.utoronto.ca/news/2024-orientation-welcoming-new-students-to-fifsw/) 用于核对临街砖砌窗间墙、浅色窗下板、小窗层及楼前导视牌。Bloor 面的门扇数量、入口位置、窗排数和背面服务门依据影像与建筑边界估算。
- [市议会的建筑变更记录](https://www.toronto.ca/legdocs/mmis/2008/te/bgrd/backgroundfile-11554.pdf) 与 [Jackman Humanities Building 历史照和近景](https://commons.wikimedia.org/wiki/Category:Jackman_Humanities_Building) 显示 170 St. George Street 一侧的主入口留有两对槽柱。场景保留高层退台，通过柱间走到 (−191.0, −754.9)。南面街铺、阁楼窗格、窗下注口和外墙色调为近似。
- 校园街角的 [Bata Shoe Museum 官方剖面和北立面](https://batashoemuseum.ca/about-us/architecture/) 及 [东、西两端照片](https://torontosocietyofarchitects.ca/buildings/bata-shoe-museum/) 用于对齐倾斜石板、向街道探出的屋顶、三角玻璃与通长展橱。门位、展橱内部、金属接头按实拍估计。展板上的鞋履剪影和色块为自绘图形，实际展讯会更换。

## Charles Street 与 St. Mary Street 的补充核对

| 2019 图号与建筑 | 照片和图纸可核验的部分 | 按资料近似 | 未复原 |
| --- | --- | --- | --- |
| AN · Annesley Hall | [加拿大公园局的登记与细部照片](https://www.pc.gc.ca/apps/dfhd/page_nhs_eng.aspx?i=50018&id=528)、[各面街景](https://commons.wikimedia.org/wiki/Category:Annesley_Hall,_Toronto) 与 [校方平面图](https://www.vic.utoronto.ca/assets/PDFs/Annesley-Hall.pdf) 显示西侧两翼凸窗不等高，南角有八角塔，中央四个老虎窗带曲线山墙。木门、铁柱和拱顶雨篷朝西，入口 (352.90, −590.15)。 | 七级台阶、凸窗深度、铜顶高度和藤蔓。 | 后院各期加建物的门窗和室内门厅。 |
| BC · Birge-Carnegie Library | [历史立面](https://commons.wikimedia.org/wiki/File:Birge-Carnegie_Library.JPG) 与 [维多利亚大学修缮记录](https://www.vicu.utoronto.ca/news/birge-carnegie-reconstruction-milestone-completed) 可核对北立面的宽拱、三联竖窗与拱顶阅读厅的高窗。入口位于 (346.43, −533.42)。 | 窗花、入口高差、侧翼小窗和檐口。 | 改建期间的临时围挡、屋内天窗与拟建露台。 |
| MG · Margaret Addison Hall | [校方档案照](https://library.vicu.utoronto.ca/exhibitions/womenres/mah02.htm)、[改建后的外观](https://commons.wikimedia.org/wiki/File:Margaret_Addison_Hall.JPG) 及 [一楼图纸](https://www.vic.utoronto.ca/assets/PDFs/Margaret-Addison-Hall.pdf#page=2) 共同证实中庭立面转弯、横向楼板、底层退台和架空柱廊。曲墙入口约在 (415.1, −626.4)，端部门在 (432.3, −593.1)。 | 曲面以原测绘短线段相接。窗数、照明与入口标牌按照片估计。 | 庭院车位、车道坡度与地下后勤坡道。 |
| RJ · Rowell Jackman Hall | [照片](https://commons.wikimedia.org/wiki/File:Rowell_Jackman.JPG) 显示近地面为暖色砌块，高层逐段退台。[校方平面图](https://www.vic.utoronto.ca/assets/PDFs/Rowell-Jackman-hall.pdf#page=3) 的纵向走廊与测绘平面吻合。北门位于 (522.25, −530.83)，南门在 (522.36, −468.40)。 | 两层共用的凹窗、上层分缝、后门与东侧服务门。 | 车库外坡道与设备层。 |
| LC · Loretto College | [校方正门照片](https://stmikes.utoronto.ca/shaping-the-future-of-the-new-loretto-college)、[沿街照片](https://commons.wikimedia.org/wiki/File:Loretto_College.JPG) 与 [宿舍介绍](https://stmikes.utoronto.ca/community/st-michaels-college-residence/residence-buildings/loretto) 可核对红砖、浅色基座、双排窄竖窗和上方三排方窗。南门约在 (577.07, −468.02)。 | 台阶按十级与连续栏杆处理。白框、纹章、背面的窗排和连廊简化。 | 门前分车道标线和北侧私有空间。 |

## St. Michael’s 南北院落与 Queen’s Park 东侧

[学院门卫处平面图](https://stmikes.utoronto.ca/wp-content/uploads/2023/05/USMC-Campus-Map-at-Porters-Desk.pdf) 补充了 2019 图中的门与无障碍入口位置。[学生地图](https://stmikes.utoronto.ca/wp-content/uploads/2023/08/Student-Map-of-Campus-8.pdf) 可用于查找服务台和学生中庭。

| 2019 图号与建筑 | 照片和图纸可核验的部分 | 按资料近似 | 未复原 |
| --- | --- | --- | --- |
| EH · Elmsley Hall | [宿舍正门](https://stmikes.utoronto.ca/community/st-michaels-college-residence/residence-buildings/elmsley-hall) 的凹门廊、双侧盾形装饰，及[南院照片](https://commons.wikimedia.org/wiki/File:Elmsley_Hall.JPG) 的石钟塔、窄竖窗、常春藤和曲线雨棚。北门在 (534.91, −442.17)，中庭入口在 (534.9, −432.9)。测绘原本将雨棚封到地面，现可沿 x = 533 或 539 从 z = −353 穿至 −391。 | 钟塔按航拍投影与照片比例估高约 22.8 米，时间固定。栏柱、花坛、侧立面窗距、盾饰及楼翼高度简化。 | 门卫处室内、钟表机械与背面停车设施。 |
| AH · Muzzo Family Alumni Hall | [西北角照片](https://commons.wikimedia.org/wiki/File:Alumni_Hall,_Toronto.JPG) 可核对 St Joseph 街侧五跨、石墙水平分缝、女儿墙小孔、双扇木门、壁灯和栏杆。主楼梯对准 (475.13, −212.73)，学院图另示南面无障碍入口。 | 楼梯按十一级建模，南门、设备翼与长立面的开窗节奏按测绘长度和北面样式估计。 | 屋顶风机和停车区车辆。 |
| TH · Toronto School of Theology | [学院现状照片](https://www.tst.edu/tst-glance) 和 [各角度实拍](https://commons.wikimedia.org/wiki/Category:Toronto_School_of_Theology) 显示西侧门廊正面与侧面均开圆拱，偏北有挑窗和尖塔，偏南有雕花红砖凸窗与三联拱窗。入口 (431.73, −215.20)。 | 入口进深、三阶踏步、坡屋顶、托座与阳台构件按照片比例重建。 | 雕花不逐块临摹，东段后加教室仅有外墙与窗排。 |
| ME · 39 Queen’s Park Crescent East | [西南角外观](https://commons.wikimedia.org/wiki/File:39_Queen%27s_Park_Cres_E.JPG) 和 [Giaimo 的图纸与轴测图](https://giaimo.ca/projects/39-queens-park-crescent/) 证实外廊在一层屋檐下。原测绘将门廊拉高至 13.2 米。现重建室外轮廓，可从西面 (443.10, −156.28) 或北面 (441.37, −157.91) 上平台。 | 两组台阶按各六级处理。屋脊、弧形窗楣、屋面老虎窗与南侧钢楼梯简化。 | 按 2024 年时点保留旧外观，未采用后续方案的室外螺旋梯和坡道。 |
| ML · McLuhan Program | [学院 Coach House 的外观](https://www.cultureandtech.utoronto.ca/the-coach-house) 可核验红砖、黑框小窗、白色三窗与单窗老虎窗。城市数据在此留空，按航拍在 (498.4, −148.1) 补独立小楼。 | 外墙宽 8.0 米、长 12.4 米，屋脊估高 8.2 米。入口朝西，在西墙近南端。 | 金属疏散梯、室内展览与车位。 |
| PI · Pontifical Institute of Mediaeval Studies | [学院外观](https://pims.ca/slides/6460/)、[院内正立面](https://commons.wikimedia.org/wiki/File:Pontifical_Institute_of_Mediaeval_Studies.jpg) 和 [59 号橡木门](https://commons.wikimedia.org/wiki/File:PIMSdoor.jpg) 显示浅石拱套、木门上部小玻璃格与壁灯。核对门前树木、短径与老虎窗位置后，主入口设在北翼的南侧 (445.37, −316.01)。 | 两级台阶、石材颜色、铅条分格、北面窗数和局部屋面。 | 拱顶铭文不逐字复制。原有 Teefy Hall 屋脊、东面细部及 Memorial Slype 通道保留。 |
| JP · 90 Wellesley Street West | [东南入口实拍](https://commons.wikimedia.org/wiki/File:90_Wellesley_Street_West.JPG) 和 [音乐学院场馆信息](https://music.utoronto.ca/about/what-we-offer/facility-venue-information) 对应 Faculty of Music South。保留测绘中的钢柱与雨篷，按原始窗洞的两组间距加窗框。十字架和玻璃入口在 (509.0, −109.5)，位于雨篷西侧。 | 外墙色调、低翼竖窗、后翼与小院窗排近似。 | 北侧后勤设备、停放的单车和室内排练厅。 |
| 校图未单列 · Founders House | [学院实拍与地址](https://stmikes.utoronto.ca/news/picture-perfect-spots-for-convocation-photos) 显示面向 Elmsley Place 的大山墙、拱窗和木质雨篷。入口 (566.4, −266.77)。 | 两扇拱窗宽度、檐口细部、六级踏步。 | 现代后院服务出入口。 |
| 学院 H2、H96 · Historic Houses | [宿舍外观](https://stmikes.utoronto.ca/community/st-michaels-college-residence/residence-buildings/historic-houses) 和 [学院目录图](https://stmikes.utoronto.ca/wp-content/uploads/2023/05/USMC-Campus-Map-at-Porters-Desk.pdf) 可核验 St Joseph 街角圆形凸窗、红陶瓦尖顶和 Elmsley Place 一侧深色木门廊。原平台挡墙已局部打开。 | 台阶设在实测四根门廊柱之间，门扇与后侧开窗简化。 | 侧院出入顺序、地下空间。 |

## College Street 与 Dr Emily Stowe Way

### ZC · 88 College Street

- [多伦多市历史建筑登记](https://secure.toronto.ca/HeritagePreservation/details.do?folderRsn=2435394&propertyRsn=226492) 确认旧 Zion Congregational Church 位于原 Elizabeth Street 路口。市府的[现状照片与平面图](https://www.toronto.ca/wp-content/uploads/2025/04/97cd-FINAL-CoT-DRC-88-College.pdf) 显示中殿两侧都有入口，横厅向外凸出。游戏保留测绘编号 3996 的 18 个外轮廓顶点和墙体碰撞，将原有平顶体量换成两条相交的陡坡屋脊。
- [东南街角的实拍](https://commons.wikimedia.org/wiki/File:Zion_Congregational.JPG)、[东侧全景](https://www.flickr.com/photos/57156785%40N02/43047796315/) 和 [College Street 一侧的近景](https://www.flickr.com/photos/snuffy/42434028101) 可核对两扇绿门、深拱套、六扇侧窗和砖扶壁。东横厅底层三道窄窗，上层两道高拱窗和一扇圆窗。两条主楼梯向南，门中心分别在 (532.49, 292.57) 和 (545.62, 292.23)。[西面车道照片](https://commons.wikimedia.org/wiki/File:Porsche_997_parked_at_88_College_Street_(5106181197).jpg) 用于校对西门、常春藤、窗洞和扶壁。
- 屋脊高度按街景比例估为约 16.7 米。阶数、檐下齿饰、窗花和枝叶覆盖近似。东北附翼、北墙和西南树影后的开窗资料不全，结合平面图与对面立面补足。路旁高差集中到入口踏步，未还原全部坡度、地下层、室内和车位。


## 通行核对范围

- 对此组建筑的 26 段有级台阶，按中心线和两侧偏移各检测一次上行与下行。通常取左右各 0.67 米，ZC 横厅的窄梯取 0.55 米。另有一块与两段台阶等高的 ME 共用门廊平台。
- 从草坪起点到 35 个取景点、每段台阶的上下端分别求路，逐段用实际步行碰撞复查。Kelly 柱廊、Elmsley 南院、Varsity Pavilion 低廊与 39 号门廊另作双向直线检测。
- 实测外壳有时少算向外伸出的玻璃、门垛和扶壁。以约 1.65 米眼高切过模型，在各级平台上补充检查，用最靠外的玻璃和柱脚校准相应碰撞。测试只涵盖静态模型与地面，不涉及骑车、室内和地下通道。


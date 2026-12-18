// Viewing points, in the same local metre system as the walk. The last
// two coordinates point into the facade or along the path, not geographic north.
// The short keys also serve as stable local bookmark IDs; non-room codes such as
// PARK and LAWN are just labels for places on this game map.
const groups = [
  ['Front Campus','前草坪',[
    ['LAWN','Front Campus','国王学院环路大草坪',.78,3.35,0,-93,.096,'King’s College Circle KCC 中心'],
    ['DJ','Circle Radio · Longboard','环路电台 · 滑板手',5.6,-71.91,0,-75.89,-.101,'音乐 滑板 音箱 滑板车 音响 音乐车 skateboard speaker music cart DJ'],
    ['UC','University College','大学学院',0,-71,0,-92,.232],
    ['KX','Knox College','诺克斯学院',-80,0,-101,0,.16],
    ['SM','Gerstein Library','格斯坦图书馆',82,-17,97,-17,.202,'Gerstein Science Information Centre gerstin'],
    ['CH','Convocation Hall','大会堂',-18.5,62.4,-53,97,.227,'conv hall conhall con hall'],
    ['MS','Medical Sciences','医学院大楼',75.25,74.6,86.06,97.3,.112,'med sci medicine MSB Macleod Temerty UTSU Welcome Path 医学院连廊'],
    ['SO','Stewart Observatory','斯图尔特天文台',64.542,-153.482,79.05,-139.726,.334,'Bicentennial House Louis Stewart 12 Hart House Circle UTSU'],
    ['DR','Prichard Alumni House','普里查德校友楼',-76.613,-76.454,-97,-71.7,.232,'21 King’s College Circle J. Robert S.'],
    ['CROFT','Croft Chapter House','克罗夫特讲堂',-61,-61,-63.2,-90,.215],
    ['PAV','Glass Pavilion · SE','东南玻璃亭',36.894,79.156,49.62,66.43,.027,'草坪玻璃亭 地下车库入口 车库电梯 东南楼梯 Landmark elevator lift garage'],
    ['P1','Landmark Garage · P1','大草坪地下车库',25.04,-25.88,27.39,-32.49,-.142,'地下停车场 地库 车库内部 地热展廊 充电桩 地下室 开车 underground parking geoexchange'],
    ['PNW','Landmark · NW Steps','车库西北楼梯',-61.832,-37.382,-58.677,-41.578,-.336,'西北入口 草坪地下车库入口 NW stairs'],
    ['PSW','Landmark · SW Steps','车库西南楼梯',-61.543,28.627,-59.063,33.254,-.336,'西南入口 草坪地下车库入口 SW stairs'],
    ['PNE','Landmark · NE Steps','车库东北楼梯',55.877,-50.087,51.754,-53.337,-.336,'东北入口 草坪地下车库入口 NE stairs'],
    ['RAMP','Landmark · Garage Ramp','东侧车库坡道',99.375,-63.417,91.982,-61.654,-.163,'大草坪地下车库入口 地下车库车行入口 地库车道 35 Hart House Circle Wellesley car park'],
    ['SOUTH','South Lawn','草坪南缘',-1,69,-1,-90,.052],
    ['SI','Simcoe Hall','西姆科楼',-68.06,51.63,-88.6,69,.26],
  ]],
  ['St. George Street','圣乔治街',[
    ['RL','Robarts Library','罗巴茨图书馆',-195,-382,-204,-382,.232,'john p turkey 火鸡楼'],
    ['RLT','Robarts · St. George Vista','罗巴茨图书馆东立面',-161.81,-386.99,-206,-386.9,.655,'Robarts turkey east beak 火鸡楼'],
    ['COMMON','Robarts Common','罗巴茨玻璃自习楼',-323,-347,-304,-365,.29,'robarts commons'],
    ['RB','Thomas Fisher Rare Book Library','费希尔珍本图书馆',-197.005,-349.036,-212,-345,.214],
    ['RBW','Fisher · Harbord Stair','费希尔西侧阶梯',-242.76,-316.548,-239.87,-335.1,.296,'Thomas Fisher west time capsule stairs 时光胶囊'],
    ['SS','Sidney Smith Hall','西德尼·史密斯楼',-194.291,-169.78,-222.1,-172.248,.163,'sid smith sidney smith commons'],
    ['RT','Rotman School of Management','罗特曼管理学院',-188.34,-397.64,-148,-398.12,.315,'Rotman Commerce John Downey House 105 St George'],
    ['IN','Innis College','因尼斯学院',-184.02,-503.4,-196.82,-501.95,.277],
    ['INR','Innis Residence','因尼斯宿舍',-173.29,-526.12,-158.2,-526.15,.245,'111 St George'],
    ['WW','Woodsworth College','伍兹沃思学院',-174.36,-596.8,-156.68,-591.84,.289,'WO Woodsworth residence'],
    ['AD','Enrolment Services','招生事务楼',-175.8,-804.181,-193.8,-798.19,.342,'172 St George'],
    ['CO','162 St George · Historic','圣乔治街 162 号旧址',-176.103,-674.213,-191.05,-676.614,.205,'Indigenous Hub University Women’s Club'],
    ['CS','School of Continuing Studies','继续教育学院',-177.49,-629.53,-191.411,-634.131,.222,'158 St George'],
    ['GE','Max Gluskin House','格拉斯金楼',-177.746,-574.983,-198.05,-571.995,.233,'economics 150 St George'],
    ['MK','Munk School at Bloor','蒙克学院布洛尔楼',-75.369,-712.441,-79.156,-695.548,.344,'315 Bloor'],
    ['WRIGHT','Ramsay Wright Building','拉姆齐·赖特楼',-283.04,-269.18,-280.51,-247.48,.227,'RW'],
    ['LM','Lash Miller Laboratories','拉什·米勒化学楼',-205.52,-102.69,-216.72,-85.58,.26,'chemical chemistry'],
    ['SD','Sir Daniel Wilson Residence','丹尼尔·威尔逊宿舍',-183,-135.4,-155,-135.1,.273,'sir dans sir dan wilson residence quad SDW west gate 门洞'],
    ['SDQ','Sir Dan’s Quad','威尔逊宿舍内院',-115,-135.1,-150,-135.1,.087,'Erindale Walk SD courtyard St George 通道 穿门'],
    ['UP','University College Union','大学学院学生活动楼',-170.21,-214.147,-157.8,-227.777,.246,'79 St George'],
    ['GS','School of Graduate Studies','研究生院',-164.545,-61.812,-153.233,-66.039,.246,'65 St George'],
    ['MM','MacDonald-Mowat House','麦克唐纳莫瓦特楼',-162.462,-32.157,-151.14,-41.57,.346,'63 St George SGS Macdonald Mowat'],
    ['MO','Morrison Hall','莫里森宿舍',-186.736,-186.223,-160.433,-198.61,.509,'75 St George Street University College Dining'],
    ['WT','Whitney Hall','惠特尼楼',-177.77,-276.683,-155.8,-276.62,.207],
    ['BL','Claude T. Bissell Building','比塞尔楼',-195.13,-414.03,-216.95,-429.83,.337,'iSchool'],
    ['NEWMAN','Newman Centre','纽曼中心',-145.5,-313.3,-147.13,-340,.215],
    ['NEWH','St. John Henry Newman Church','纽曼堂',-114,-320,-113.5,-338,.196,'St Thomas Aquinas Hoskin'],
    ['WA','123 St. George Street','圣乔治街 123 号',-167.003,-655,-156.58,-645,.301,'Woodsworth College Annex 123 St George'],
    ['WOOD','Woodsworth Residence','伍兹沃思宿舍',-187.99,-725.76,-156.8,-700.7,.452,'WO'],
  ]],
  ['Engineering & Science','工程与理科区',[
    ['BA','Bahen Centre','巴亨信息技术中心',-180.165,182.709,-198.35,182.931,.246,'bahen centre for information technology computer science CS'],
    ['WRAP','Shawarma · Bahen','沙威玛餐车 · BA',-189.74,174.25,-186.86,173.39,.004,'BA shawarma food truck sharwama 沙瓦玛 土耳其烤肉 烤肉卷 沙威马 餐车'],
    ['MY','Myhal Centre','迈哈尔工程中心',-173,37,-144,60,.341,'engineering innovation entrepreneurship'],
    ['GB','Galbraith Building','加尔布雷思楼',-179,174,-148.68,173.68,.235],
    ['SF','Sandford Fleming Building','桑福德·弗莱明楼',9.18,172.941,-23.09,174.52,.277,'sanford'],
    ['MP','McLennan Physical Laboratories','麦克伦南物理实验楼',-238.5,40.92,-270,39.72,.22,'physics physics tower'],
    ['MC','Mechanical Engineering','机械工程楼',-3.22,212.23,20.1,219.04,.36],
    ['WB','Wallberg Building','沃尔伯格楼',-51.3,310.8,-55.2,289.17,.221],
    ['ES','Earth Sciences Centre','地球科学中心',-371.3,-87.929,-371.13,-77.71,.281,'Willcocks Street Greenhouses 温室'],
    ['BF','Bancroft Building','班克罗夫特楼',-352.448,6.49,-362.72,-3.321,.326,'Robert Brown House Bancroft Hall 4 Bancroft Avenue'],
    ['BANC','Bancroft Avenue','班克罗夫特穿楼通道',-316.8,5.179,-360,5.072,.238,'Huron Street arcade 环廊'],
    ['ES1050','Earth Sciences Auditorium','地球科学报告厅',-369.482,12.317,-374.5,16.99,.121,'Earth Sciences 5 Bancroft Avenue ramp 坡道 ES 1050'],
    ['NL','C. David Naylor Building','内勒楼',237.383,196.479,222.214,213.498,.302],
    ['CG','Canadiana Gallery','加拿大艺廊',202.71,44.071,186.71,31.471,.252],
    ['PG','45 St George Street','圣乔治街 45 号',-175.4,119.316,-160.939,116.57,.278],
    ['CU','Cumberland House','坎伯兰楼',-157.783,224.115,-144.03,230.117,.211],
    ['VI','Nona Macdonald Visitors Centre','诺娜麦克唐纳访客中心',-101.771,47.464,-106.13,41.9,.128,'Knox'],
    ['HU','215 Huron Street','休伦街 215 号',-337.548,203.315,-331.23,205.09,.134],
    ['TT','455 Spadina Avenue','斯帕达纳大道 455 号',-489.713,301.318,-474.338,280.22,.244],
    ['MR','McMurrich Building','麦克默里奇楼',183.964,125.651,165.825,125.454,.209],
    ['BETH','Dr. Norman Bethune Statue','白求恩铜像',194.32,140.55,192.84,138.2,-.264,'白求恩雕像 白求恩大夫 诺尔曼 亨利 Bethune sculpture bronze statue doctor McMurrich 医学院'],
    ['FG','FitzGerald Building','菲茨杰拉德楼',155.327,294.438,155.725,277.49,.331,'150 College'],
    ['M2','MaRS Discovery District','MaRS 创新区',441.963,301.547,443.336,341.11,.291,'Evans Wing Toronto'],
    ['QPT','Queen’s Park Station','皇后公园地铁站',319.984,350.306,330.384,338.826,.143,'subway TTC Queen’s Park'],
    ['PT','D. L. Pratt Building','普拉特楼',-8.869,211.475,-17.761,230.57,.312,'Pratt engineering'],
    ['HA','Haultain Building','霍尔坦楼',67,263,63.25,247.7,.343,'engineering bridge'],
    ['RS','Rosebrugh Building','罗斯布鲁楼',113.594,270.44,104.2,252.23,.294,'engineering'],
    ['EA','Engineering Annex','工程附楼',-58.426,214.885,-70.074,217.505,.259],
    ['MB','Lassonde Mining Building','拉松德矿业楼',64.543,321,60.88,289.03,.285],
    ['PB','Leslie Dan Pharmacy','药学院大楼',248.213,301.271,223.8,284.397,.303,'faculty of pharmacy'],
    ['DON','Donnelly Centre','唐纳利中心',121.773,295.167,119.89,254.261,.256,'cellular biomolecular research'],
    ['FI','Fields Institute','菲尔兹数学研究所',-285.821,294.811,-282.26,274.08,.254],
    ['KS','Koffler Student Services','科夫勒学生服务中心',-204.66,302.14,-204.08,276.97,.296,'bookstore'],
    ['AP','Anthropology Building','人类学楼',-328.77,83.65,-315.62,110.05,.278],
    ['KCR','King’s College Road','国王学院路',0,263,1,47,.062],
    ['AB','Astronomy & Astrophysics','天文与天体物理楼',-229.3,100.6,-227.1,82.88,.292],
  ]],
  ['Hart House & Trinity','哈特之家和三一学院',[
    ['HH','Hart House','哈特之家',98,-151,88.6,-181.13,.231],
    ['TR','Soldiers’ Tower','士兵纪念塔',47,-136,52.46,-190,.365,'memorial arch clock tower'],
    ['BACK','Back Campus Fields','后校园球场',-68,-231,52,-208,.094,'field hockey'],
    ['TC','Trinity College','三一学院',76.284,-319.505,77,-362,.236,'hoskin'],
    ['TCQ','Trinity Quad','三一学院内院',73.448,-416.725,77.13,-378.49,.165,'trinity college quadrangle'], 
    ['MA','Massey College','梅西学院',-48.11,-364.481,-60.4,-363.4,.228],
    ['MAQ','Massey Quadrangle','梅西学院内院',-81.636,-393.439,-86.71,-364.55,.414,'Massey College bell tower fountain'],
    ['WTQ','Whitney Quad','惠特尼内院',-133.12,-276.616,-149.8,-276.616,.185,'Whitney passage'],
    ['WY','Wycliffe College','威克里夫学院',86.644,-325.1,86.8,-298.01,.257],
    ['MU','Munk School','蒙克学院',-31.816,-381.39,1.25,-381.013,.17,'devonshire house global affairs'],
    ['GR','John W. Graham Library','格雷厄姆图书馆',-9.56,-382.821,1.251,-381.007,.364,'Trinity College library'],
    ['WALK','Philosopher’s Walk','哲人小径',161.32,-706.533,161.192,-700.415,.224,'philosophers walk Queen Alexandra Gates 亚历山德拉门'],
    ['BEN','Bennett Gates','贝内特门',156,-340.157,154.7,-347,.153,'Philosophers walk Hoskin South 哲人小径南门'],
    ['EJ','Edward Johnson Building','爱德华·约翰逊音乐楼',151.588,-490.486,181.21,-489.113,.193,'EJB music Walter Hall'],
    ['EJE','Faculty of Music Entrance','音乐学院东入口',231.317,-486.049,219.421,-491.311,.29,'Edward Johnson MacMillan Theatre'],
    ['LAW','Jackman Law Building','杰克曼法学院楼',275,-396,249,-410,.215,'Bora Laskin faculty law'],
    ['FL','Flavelle House','弗拉维尔楼',269,-455,246,-437,.24,'Law Faculty'],
    ['FH','Falconer Hall','法尔科纳楼',291,-497.5,267.35,-501.6,.243,'Faculty of Law'],
    ['HI','St. Hilda’s College','圣希尔达学院',-48.58,-483.494,-71.782,-483.85,.209],
    ['GI','George Ignatieff Theatre','乔治·伊格纳季耶夫剧院',-48.275,-487.712,-29.95,-475.901,.123],
    ['LA','Gerald Larkin Building','杰拉尔德·拉金楼',-49.6,-427.181,-33.66,-444.012,.248],
    ['LAWSON','Lawson Centre for Sustainability','劳森可持续发展中心',-55.128,-501.29,-36.33,-499.927,.328,'Trinity College residence'],
    ['LAWSONQ','Lawson Garden','劳森中心花园',64.422,-455.42,40.37,-479.146,.235,'Trinity College garden quad'],
    ['HHC','Hart House Circle','哈特之家环路',148,-130,110,-186,.166],
  ]],
  ['Victoria & St. Michael’s','维多利亚和圣迈克尔',[
    ['VC','Victoria College','维多利亚学院',411.092,-428.261,411.22,-457.78,.311,'Old Vic Victoria University'],
    ['EM','Emmanuel College','以马内利学院',352,-426,346.7,-446,.25],
    ['BW','Burwash Dining Hall','伯沃什餐厅',456.167,-491.187,453.32,-520.22,.249,'Burwash Hall Victoria College 89 Charles Street West dining room'],
    ['UB','Burwash Upper Houses','伯沃什上院宿舍',459.56,-493.745,482,-491,.218,'Upper Burwash residence North Middle South student houses'],
    ['BUR','Burwash · Charles St Gate','伯沃什北门',477.914,-501.38,480.36,-527.6,.251,'Burwash Gate House Charles Street Victoria Quad'],
    ['BWN','Burwash · Charles St','伯沃什餐厅北侧',443,-556,450.05,-532,.245,'Dining hall north windows 89 Charles Street West'],
    ['BWW','Lower Burwash Passage','伯沃什拱廊',466.2,-454.02,477,-453.94,.169,'Vic Quad lower houses Victoria 穿门 通道'],
    ['NF','Northrop Frye Hall','诺思罗普·弗莱楼',398,-457,389.95,-438.54,.246],
    ['PR','E. J. Pratt Library','普拉特图书馆',451,-432,447.59,-413,.233],
    ['BT','Isabel Bader Theatre','伊莎贝尔·巴德剧院',369,-546,380,-532,.214],
    ['GSC','Goldring Student Centre','戈德林学生活动中心',423,-542,415,-561,.258],
    ['AN','Annesley Hall','安斯利宿舍',327,-601,354,-589,.224],
    ['BC','Birge-Carnegie Library','伯奇·卡内基图书馆',346,-553,346,-531,.294],
    ['MG','Margaret Addison Hall','玛格丽特·艾迪生宿舍',402,-593,411,-623,.236],
    ['RJ','Rowell Jackman Hall','罗厄尔·杰克曼宿舍',522,-550,521,-530,.32],
    ['EH','Elmsley Hall','埃尔姆斯利楼',536,-334,524,-372,.327,'bell tower St Mary 通道 钟塔'],
    ['JP','90 Wellesley West','韦尔斯利西街 90 号',523,-101,511,-112,.196],
    ['H2','Historic Houses','圣迈克学院历史宿舍',546,-251,534,-266,.231,'Elmsley historic houses H96'],
    ['FOUND','Founders House','创校者之家',552,-268,566,-267,.283,'St Michael’s College'],
    ['TH','Toronto School of Theology','多伦多神学院',408,-210,432,-213,.212],
    ['ME','39 Queen’s Park Crescent East','女王公园东街 39 号',427,-168,443,-156,.268],
    ['ML','McLuhan Coach House','麦克卢汉马车房',481,-153,495,-148,.19,'McLuhan Program'],
    ['PI','59 Queen’s Park Crescent East','女王公园东街 59 号',451,-301,446,-316,.247],
    ['AH','Muzzo Family Alumni Hall','穆佐校友楼',465,-237,481,-216,.337,'alumni hall'],
    ['LC','Loretto College','洛雷托学院',571,-452,577,-468,.303],
    ['LI','Lillian Massey Building','莉莲·梅西楼',297,-659,320.5,-668.5,.205],
    ['SMC','St. Michael’s College','圣迈克尔学院',499,-292.01,478,-302,.116,'Saint Michaels st mikes StMikes U of T'],
    ['SLY','Soldier’s Memorial Slype','圣迈克尔纪念拱廊',442.03,-300.06,464.53,-300.297,.169,'Fisher More House Teefy Memorial gate Queen’s Park'],
    ['SOR','Sorbara Hall','索巴拉宿舍',590.7,-282.74,611,-283.046,.212,'St Michael’s Sorbara passage archway 通道'],
    ['TF','Teefy Hall','蒂菲楼',476.1,-300.23,458,-300.229,.192],
    ['CR','Carr Hall','卡尔楼',482,-231,470,-249.9,.339],
    ['KL','John M. Kelly Library','凯利图书馆',531,-246,533,-221,.205],
    ['BR','Brennan Hall','布伦南楼',550.46,-322.6,550.708,-343.444,.216],
    ['OH','Odette Hall','奥德特楼',626,-322,634.4,-333.7,.279,'St Michael’s College'],
    ['BS','St. Basil’s Church','圣巴西尔教堂',664,-316,621.7,-324.05,.375],
    ['REGIS','Regis College','瑞吉斯学院',424,-146,433,-129.9,.19],
  ]],
  ['Spadina & the west','士巴丹拿与西区',[
    ['SP','One Spadina Crescent','丹尼尔斯建筑学院',-496.651,174.032,-496.65,125.4,.305,'Daniels building DA architecture'],
    ['STUDIO','Daniels North Studios','丹尼尔斯北翼工作室',-496,22.66,-494,68,.23,'One Spadina Crescent DA architecture 建筑学院'],
    ['FA','Faculty Association','大学教师协会',-477.829,-550.183,-529.317,-580.269,.438,'720 Spadina'],
    ['LG','Fasken Martineau Building','法斯肯楼',-486.77,-407.786,-471.738,-406.383,.264,'655 Spadina'],
    ['XG','Former Daniels Commons','原丹尼尔斯学生活动中心',-486.517,-441.784,-471.544,-446.721,.289,'665 667 Spadina'],
    ['GA','Gage Building','盖奇楼',-241.216,325.93,-259.101,331.85,.326,'223 College Ross Street'],
    ['NB','North Borden Building','博登北楼',-456.123,50.374,-436.245,34.298,.245,'Spadina Borden'],
    ['SB','South Borden Building','博登南楼',-406.872,93.077,-408.816,86.987,.232,'Borden'],
    ['NC3','New College III','新学院三号楼',-462.92,-88.5,-462.85,-74.1,.279,'45 Willcocks Residence'],
    ['NC','New College','新学院',-405,-145,-428.55,-129.7,.171,'Wilson Hall Wetmore Hall WI WE'],
    ['WE','Wetmore Hall','韦特莫尔宿舍',-384.413,-156,-390.723,-169.881,.251,'New College residence'],
    ['WI','Wilson Hall','威尔逊堂',-441,-91,-454.393,-106.51,.243,'New College residence'],
    ['BN','Clara Benson Building','克拉拉·本森楼',-315.115,-253.071,-331.969,-248.352,.27,'Athletic Centre 320 Huron Street'],
    ['AC','Athletic Centre','体育活动中心',-441,-304,-445.4,-282.8,.224,'Warren Stevens Clara Benson WS BN'],
    ['GD','Graduate House','研究生公寓',-494.36,-286.697,-470.231,-321.074,.321],
    ['SCOM','Student Commons','学生中心',-323.787,296.23,-318.299,285.558,.236,'UTSU student union'],
    ['FC','Faculty Club','教职员俱乐部',-421.614,-90.204,-431.215,-77.405,.276],
    ['KP','Koffler House','科夫勒楼',-437,8.1,-450.1,5.94,.262,'multi faith centre'],
    ['SC','Sussex Court','苏塞克斯庭院',-340.229,-487.941,-348.572,-470.272,.337,'21 Sussex'],
    ['GM','Luella Massey Studio Theatre','卢埃拉梅西剧场',-375.824,-388.13,-377.72,-401.417,.289,'4 Glen Morris'],
    ['ER','Early Learning Centre','幼儿教育中心',-393.922,-393.347,-396.18,-378.191,.244,'7 Glen Morris'],
    ['CA','Campus Co-op Day Care','校园合作托儿中心',-318.965,-426.158,-333.274,-425.596,.237,'370 Huron'],
    ['GU','Graduate Students’ Union','研究生会馆',-421.839,11.826,-425.841,-2.828,.219,'16 Bancroft'],
    ['IA','R. Ramsay Wright House','拉姆齐赖特故居',-482.721,-603.113,-467.097,-597.125,.249,'703 Spadina Internal Audit'],
    ['SX','40 Sussex Avenue','苏塞克斯大道 40 号',-413.942,-482.526,-412.362,-494.082,.211],
    ['FE','371 Bloor West','布洛尔西街 371 号',-391.128,-724.411,-392.281,-700.637,.309,'OISE'],
    ['UTS','University of Toronto Schools','多大附中',-330.911,-625.761,-355.223,-643.732,.269,'school auditorium'],
    ['ANNEX','Jackman Institute','杰克曼儿童研究所',-510.566,-1090.126,-529.338,-1082.917,.215,'McCarthy House McCain Pavilion JICS'],
    ['OAK','Oak House','橡树宿舍',-479.28,-474.09,-517.911,-494.911,.383],
  ]],
  ['Bloor & Varsity','布卢尔街与体育场',[
    ['VARSITY','Varsity Stadium','校队体育场',-12,-558,32,-638,.067,'Varsity Centre football track running'],
    ['VA','Varsity Arena','校队冰场',79,-516,86,-536,.184],
    ['VP','Varsity Pavilion','校队场馆服务楼',13,-556,29,-532,.162,'stadium athletics'],
    ['CIR','Centre for Industrial Relations','劳资关系研究中心',-172.62,-614.22,-157.599,-621,.286,'121 St George IR'],
    ['GOLD','Goldring Centre','戈德林高性能体育中心',-43,-588,-67,-611,.234,'kinesiology'],
    ['ROM','Royal Ontario Museum','皇家安大略博物馆',208.259,-726.059,225.263,-687.251,.281,'crystal'],
    ['OI','OISE','安大略教育研究院',-75,-709,-49,-739,.391,'Ontario Institute for Studies in Education'],
    ['JH','Jackman Humanities Building','杰克曼人文楼',-174,-752,-191,-754,.274],
    ['BATA','Bata Shoe Museum','巴塔鞋履博物馆',-195,-720,-206,-705,.221],
    ['SK','Factor-Inwentash Faculty of Social Work','社会工作学院',-6,-713,9,-738,.283],
    ['BLOOR','Bloor & St. George','布卢尔街与圣乔治街',-165,-720,47,-721,.085,'subway station TTC'],
  ]],
  ['Queen’s Park & the south','女王公园与南区',[
    ['PARK','Queen’s Park','女王公园',300,-294,308,-175,.058,'queens park'],
    ['ONT','Ontario Legislative Building','安大略省议会大楼',297.641,114.41,297.36,44.579,.247,'legislature parliament provincial government'],
    ['CX','Communications House','传播事务楼',56,303,34.324,326.712,.172,'167 College McCaul'],
    ['RM','254–256 McCaul Street','麦考尔街 254 至 256 号',55.47,364.138,38.55,375.048,.385,'254 256 McCaul Street'],
    ['OA','Old Admin Building','旧行政楼',110.727,356.462,110.727,365.224,.771,'263 McCaul St Board of Education'],
    ['EP','Stewart Building','斯图尔特楼',196.661,304.667,169.883,325.61,.349,'149 College Street Toronto Athletic Club'],
    ['ZC','88 College Street','学院街 88 号',569,294,542,277,.275,'Zion Congregational Church'],
    ['EX','Exam Centre','考试中心',39.727,389.134,58.2,392.776,.267,'Central Exams Facility'],
    ['HS','Health Sciences Building','健康科学楼',94.137,301.417,86.214,328.118,.296],
    ['SRI','Schwartz Reisman Innovation Campus','施瓦茨·赖斯曼创新园区',337.512,323.234,392.14,295.154,.354,'Schwartz Reisman Institute'],
    ['BI','100 College Street · Former Banting Institute','学院街 100 号 · 班廷研究所旧址',495.9,301.2,440.377,274.341,.29,'SR East Schwartz Reisman Innovation Campus Phase 2'],
    ['DN','Faculty of Dentistry','牙医学院',458.119,822.863,453.827,804.96,.361,'dentistry'],
    ['RU','Rehabilitation Sciences Building','康复科学楼',294.676,809.563,282.086,810.349,.233,'500 university avenue physical therapy'],
    ['RUW','Simcoe Street Ramp','康复科学楼西侧坡道',230.942,818.522,243.512,810.69,.191,'Rehabilitation Sciences Building'],
    ['CHEST','Chestnut Residence','栗树街宿舍',478.482,1089.863,525.04,1047.61,.473,'89 chestnut CN residence'],
    ['CHESTE','89 Chestnut Entrance','栗树街宿舍入口',497.312,1053.924,515.882,1058.24,.203,'Chestnut stair lobby entrance'],
    ['COLLEGE','College & University','学院街与大学大道',324,308,299,102,.103,'University Avenue Queens park station TTC College street'],
  ]],
]
export const districts=groups.map(([en,zh])=>({en,zh}))
export const places=groups.flatMap(([,,list],group)=>list.map(([id,en,zh,x,z,tx,tz,pitch,aliases=''])=>
  ({id,en,zh,x,z,tx,tz,pitch,yaw:Math.atan2(tx-x,z-tz),aliases,group,below:id==='P1'})))
// Keep existing shared links and saved exploration progress. The printed
// campus map also has two-character codes for several of the same sites.
export const mapCodes=new Map(Object.entries({"CN":"CHEST","DA":"SP","DC":"DON","GC":"GSC","GO":"GOLD","IR":"CIR","IS":"INR","LB":"BWW","LW":"LAW","NR":"NC3","RG":"REGIS","RW":"WRIGHT","SR":"SOR","SU":"SCOM","WO":"WOOD","WR":"ANNEX","WS":"AC"}))
const indexByID=new Map(places.map(p=>[p.id,p]))
const campusCodes=new Map([...mapCodes].map(([code,id])=>[id,code]))
export function campusCode(p){
  return campusCodes.get(p.id)??p.id
}
function byCode(key){
  return indexByID.get(mapCodes.get(key)??key)
}
export function findPlace(code){
  if(typeof code!=='string')return
  const key=code.toUpperCase().replace(/[\s-]/g,'')
  // Prefer named stops such as ES1050. For room numbers like BA 1130,
  // offer the exterior of the building, never a fictitious room.
  const exact=byCode(key)
  if(exact)return exact
  const classroom=/^([A-Z]{2}|M2)[A-Z]?\d{2,5}[A-Z]?$/.exec(key)
  if(classroom)return byCode(classroom[1])
}
export const origin=places[0]
export const landmarks=['LAWN','RL','CH','BA','SS','HH','TC','PARK','VC','SP','ROM','SMC','VARSITY','EX','CHEST','ANNEX','AC','OI','NC','MY','RT']
export const flatName=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'')
export function directory(query){
  const q=flatName(query)
  if(!q)return places
  const exact=findPlace(query)
  return places.map(p=>{
    const {id,en,zh,aliases,group}=p
    const key=flatName(id),words=flatName(en),more=flatName(aliases)
    const d=districts[group]
    const rank=p===exact?0:words.startsWith(q)||zh.startsWith(q)?1:words.includes(q)||zh.includes(q)?2:
      q.length>1&&more.includes(q)?3:key.startsWith(q)?4:flatName(d.zh+d.en).includes(q)?5:6
    return {p,rank}
  }).filter(({rank})=>rank<6).sort((a,b)=>a.rank-b.rank).map(({p})=>p)
}

# St. George building index

This index connects 148 codes on the [2019 St. George map](https://www.mie.utoronto.ca/wp-content/uploads/2019/11/3D_Map20190723.pdf) to bookmarks in [UofTA](https://augz.ai/uoft?lang=en). The [Victoria University map](https://vicu.utoronto.ca/assets/Vic_Campus_Map.pdf) helps identify the buildings around its courtyards. A code can represent a wing, a group of buildings, a tower or an archway. The [game map](../CAMPUS.md) has additional bookmarks for entrances, viewpoints and activities.

Of the 148 codes, 147 have custom exterior geometry. `BI` marks the site after demolition. Select a name in the table to open its in-game view. Some printed codes differ from the internal IDs used in shared links.

## What the glazing check measures

The [coverage script](../tools/campus/coverage.mjs) counts distinct directions with substantial glass panels in the custom meshes. It ignores generic window textures. The six original buildings use a different mesh system, so the check excludes them and the former `BI` site.

Of the 141 models checked, 129 have qualifying glass on at least two sides, 9 on one side and 3 on none. An arcade, tower or carriage house can have very little glazing. The result helps identify façades for visual review. It says little about the accuracy of roofs, entrances or masonry. See the [exterior references](central.md) for visual comparisons.

The script scans in 10° steps and groups panes within roughly 15° of a direction. Each group must cover at least 6 m² of glass and span 3.2 m along the wall. Two groups qualify as distinct when they face at least about 60° apart and their centres are at least 3 m apart. Opposing faces also need enough depth to rule out two sides of the same thin window assembly.

Run `node tools/campus/coverage.mjs` for a summary or add `--json` for the full results. The [code-to-model index](../tools/campus/buildings.txt) lists the construction functions for each code.

## Buildings

| Map code | In-game view | Bookmark ID | Glazed sides |
| --- | --- | --- | --- |
| AB | [Astronomy & Astrophysics](https://augz.ai/uoft?lang=en&place=AB) | AB | 2+ |
| AD | [Enrolment Services](https://augz.ai/uoft?lang=en&place=AD) | AD | 2+ |
| AH | [Muzzo Family Alumni Hall](https://augz.ai/uoft?lang=en&place=AH) | AH | 2+ |
| AN | [Annesley Hall](https://augz.ai/uoft?lang=en&place=AN) | AN | 2+ |
| AP | [Anthropology Building](https://augz.ai/uoft?lang=en&place=AP) | AP | 2+ |
| BA | [Bahen Centre](https://augz.ai/uoft?lang=en&place=BA) | BA | 2+ |
| BC | [Birge-Carnegie Library](https://augz.ai/uoft?lang=en&place=BC) | BC | 2+ |
| BF | [Bancroft Building](https://augz.ai/uoft?lang=en&place=BF) | BF | 2+ |
| BI | [100 College Street · Former Banting Institute](https://augz.ai/uoft?lang=en&place=BI) | BI | Excluded |
| BL | [Claude T. Bissell Building](https://augz.ai/uoft?lang=en&place=BL) | BL | 2+ |
| BN | [Clara Benson Building](https://augz.ai/uoft?lang=en&place=BN) | BN | 2+ |
| BR | [Brennan Hall](https://augz.ai/uoft?lang=en&place=BR) | BR | 1 |
| BS | [St. Basil’s Church](https://augz.ai/uoft?lang=en&place=BS) | BS | 2+ |
| BT | [Isabel Bader Theatre](https://augz.ai/uoft?lang=en&place=BT) | BT | 2+ |
| BW | [Burwash Dining Hall](https://augz.ai/uoft?lang=en&place=BW) | BW | 2+ |
| CA | [Campus Co-op Day Care](https://augz.ai/uoft?lang=en&place=CA) | CA | 2+ |
| CG | [Canadiana Gallery](https://augz.ai/uoft?lang=en&place=CG) | CG | 2+ |
| CH | [Convocation Hall](https://augz.ai/uoft?lang=en&place=CH) | CH | Excluded |
| CN | [Chestnut Residence](https://augz.ai/uoft?lang=en&place=CHEST) | CHEST | 2+ |
| CO | [162 St George · Historic](https://augz.ai/uoft?lang=en&place=CO) | CO | 2+ |
| CR | [Carr Hall](https://augz.ai/uoft?lang=en&place=CR) | CR | 2+ |
| CS | [School of Continuing Studies](https://augz.ai/uoft?lang=en&place=CS) | CS | 2+ |
| CU | [Cumberland House](https://augz.ai/uoft?lang=en&place=CU) | CU | 2+ |
| CX | [Communications House](https://augz.ai/uoft?lang=en&place=CX) | CX | 2+ |
| DA | [One Spadina Crescent](https://augz.ai/uoft?lang=en&place=SP) | SP | 2+ |
| DC | [Donnelly Centre](https://augz.ai/uoft?lang=en&place=DON) | DON | 2+ |
| DN | [Faculty of Dentistry](https://augz.ai/uoft?lang=en&place=DN) | DN | 2+ |
| DR | [Prichard Alumni House](https://augz.ai/uoft?lang=en&place=DR) | DR | 2+ |
| EA | [Engineering Annex](https://augz.ai/uoft?lang=en&place=EA) | EA | 2+ |
| EH | [Elmsley Hall](https://augz.ai/uoft?lang=en&place=EH) | EH | 2+ |
| EJ | [Edward Johnson Building](https://augz.ai/uoft?lang=en&place=EJ) | EJ | 2+ |
| EM | [Emmanuel College](https://augz.ai/uoft?lang=en&place=EM) | EM | 2+ |
| EP | [Stewart Building](https://augz.ai/uoft?lang=en&place=EP) | EP | 2+ |
| ER | [Early Learning Centre](https://augz.ai/uoft?lang=en&place=ER) | ER | 2+ |
| ES | [Earth Sciences Centre](https://augz.ai/uoft?lang=en&place=ES) | ES | 2+ |
| EX | [Exam Centre](https://augz.ai/uoft?lang=en&place=EX) | EX | 2+ |
| FA | [Faculty Association](https://augz.ai/uoft?lang=en&place=FA) | FA | 2+ |
| FC | [Faculty Club](https://augz.ai/uoft?lang=en&place=FC) | FC | 2+ |
| FE | [371 Bloor West](https://augz.ai/uoft?lang=en&place=FE) | FE | 2+ |
| FG | [FitzGerald Building](https://augz.ai/uoft?lang=en&place=FG) | FG | 2+ |
| FH | [Falconer Hall](https://augz.ai/uoft?lang=en&place=FH) | FH | 2+ |
| FI | [Fields Institute](https://augz.ai/uoft?lang=en&place=FI) | FI | 2+ |
| GA | [Gage Building](https://augz.ai/uoft?lang=en&place=GA) | GA | 2+ |
| GB | [Galbraith Building](https://augz.ai/uoft?lang=en&place=GB) | GB | 1 |
| GC | [Goldring Student Centre](https://augz.ai/uoft?lang=en&place=GSC) | GSC | 2+ |
| GD | [Graduate House](https://augz.ai/uoft?lang=en&place=GD) | GD | 2+ |
| GE | [Max Gluskin House](https://augz.ai/uoft?lang=en&place=GE) | GE | 2+ |
| GI | [George Ignatieff Theatre](https://augz.ai/uoft?lang=en&place=GI) | GI | 1 |
| GM | [Luella Massey Studio Theatre](https://augz.ai/uoft?lang=en&place=GM) | GM | 2+ |
| GO | [Goldring Centre](https://augz.ai/uoft?lang=en&place=GOLD) | GOLD | 2+ |
| GR | [John W. Graham Library](https://augz.ai/uoft?lang=en&place=GR) | GR | 2+ |
| GS | [School of Graduate Studies](https://augz.ai/uoft?lang=en&place=GS) | GS | 2+ |
| GU | [Graduate Students’ Union](https://augz.ai/uoft?lang=en&place=GU) | GU | 2+ |
| HA | [Haultain Building](https://augz.ai/uoft?lang=en&place=HA) | HA | 2+ |
| HH | [Hart House](https://augz.ai/uoft?lang=en&place=HH) | HH | 2+ |
| HI | [St. Hilda’s College](https://augz.ai/uoft?lang=en&place=HI) | HI | 2+ |
| HS | [Health Sciences Building](https://augz.ai/uoft?lang=en&place=HS) | HS | 2+ |
| HU | [215 Huron Street](https://augz.ai/uoft?lang=en&place=HU) | HU | 2+ |
| IA | [R. Ramsay Wright House](https://augz.ai/uoft?lang=en&place=IA) | IA | 2+ |
| IN | [Innis College](https://augz.ai/uoft?lang=en&place=IN) | IN | 2+ |
| IR | [Centre for Industrial Relations](https://augz.ai/uoft?lang=en&place=CIR) | CIR | 2+ |
| IS | [Innis Residence](https://augz.ai/uoft?lang=en&place=INR) | INR | 1 |
| JH | [Jackman Humanities Building](https://augz.ai/uoft?lang=en&place=JH) | JH | 2+ |
| JP | [90 Wellesley West](https://augz.ai/uoft?lang=en&place=JP) | JP | 2+ |
| KL | [John M. Kelly Library](https://augz.ai/uoft?lang=en&place=KL) | KL | 2+ |
| KP | [Koffler House](https://augz.ai/uoft?lang=en&place=KP) | KP | 1 |
| KS | [Koffler Student Services](https://augz.ai/uoft?lang=en&place=KS) | KS | 2+ |
| KX | [Knox College](https://augz.ai/uoft?lang=en&place=KX) | KX | Excluded |
| LA | [Gerald Larkin Building](https://augz.ai/uoft?lang=en&place=LA) | LA | 2+ |
| LB | [Lower Burwash Passage](https://augz.ai/uoft?lang=en&place=BWW) | BWW | 0 |
| LC | [Loretto College](https://augz.ai/uoft?lang=en&place=LC) | LC | 2+ |
| LG | [Fasken Martineau Building](https://augz.ai/uoft?lang=en&place=LG) | LG | 2+ |
| LI | [Lillian Massey Building](https://augz.ai/uoft?lang=en&place=LI) | LI | 2+ |
| LM | [Lash Miller Laboratories](https://augz.ai/uoft?lang=en&place=LM) | LM | 2+ |
| LW | [Jackman Law Building](https://augz.ai/uoft?lang=en&place=LAW) | LAW | 2+ |
| M2 | [MaRS Discovery District](https://augz.ai/uoft?lang=en&place=M2) | M2 | 2+ |
| MA | [Massey College](https://augz.ai/uoft?lang=en&place=MA) | MA | 2+ |
| MB | [Lassonde Mining Building](https://augz.ai/uoft?lang=en&place=MB) | MB | 2+ |
| MC | [Mechanical Engineering](https://augz.ai/uoft?lang=en&place=MC) | MC | 1 |
| ME | [39 Queen’s Park Crescent East](https://augz.ai/uoft?lang=en&place=ME) | ME | 2+ |
| MG | [Margaret Addison Hall](https://augz.ai/uoft?lang=en&place=MG) | MG | 2+ |
| MK | [Munk School at Bloor](https://augz.ai/uoft?lang=en&place=MK) | MK | 2+ |
| ML | [McLuhan Coach House](https://augz.ai/uoft?lang=en&place=ML) | ML | 0 |
| MM | [MacDonald-Mowat House](https://augz.ai/uoft?lang=en&place=MM) | MM | 2+ |
| MO | [Morrison Hall](https://augz.ai/uoft?lang=en&place=MO) | MO | 2+ |
| MP | [McLennan Physical Laboratories](https://augz.ai/uoft?lang=en&place=MP) | MP | 2+ |
| MR | [McMurrich Building](https://augz.ai/uoft?lang=en&place=MR) | MR | 2+ |
| MS | [Medical Sciences](https://augz.ai/uoft?lang=en&place=MS) | MS | Excluded |
| MU | [Munk School](https://augz.ai/uoft?lang=en&place=MU) | MU | 2+ |
| MY | [Myhal Centre](https://augz.ai/uoft?lang=en&place=MY) | MY | 2+ |
| NB | [North Borden Building](https://augz.ai/uoft?lang=en&place=NB) | NB | 2+ |
| NC | [New College](https://augz.ai/uoft?lang=en&place=NC) | NC | 2+ |
| NF | [Northrop Frye Hall](https://augz.ai/uoft?lang=en&place=NF) | NF | 2+ |
| NL | [C. David Naylor Building](https://augz.ai/uoft?lang=en&place=NL) | NL | 2+ |
| NR | [New College III](https://augz.ai/uoft?lang=en&place=NC3) | NC3 | 2+ |
| OA | [Old Admin Building](https://augz.ai/uoft?lang=en&place=OA) | OA | 2+ |
| OH | [Odette Hall](https://augz.ai/uoft?lang=en&place=OH) | OH | 2+ |
| OI | [OISE](https://augz.ai/uoft?lang=en&place=OI) | OI | 2+ |
| PB | [Leslie Dan Pharmacy](https://augz.ai/uoft?lang=en&place=PB) | PB | 2+ |
| PG | [45 St George Street](https://augz.ai/uoft?lang=en&place=PG) | PG | 2+ |
| PI | [59 Queen’s Park Crescent East](https://augz.ai/uoft?lang=en&place=PI) | PI | 2+ |
| PR | [E. J. Pratt Library](https://augz.ai/uoft?lang=en&place=PR) | PR | 2+ |
| PT | [D. L. Pratt Building](https://augz.ai/uoft?lang=en&place=PT) | PT | 2+ |
| RB | [Thomas Fisher Rare Book Library](https://augz.ai/uoft?lang=en&place=RB) | RB | 2+ |
| RG | [Regis College](https://augz.ai/uoft?lang=en&place=REGIS) | REGIS | 1 |
| RJ | [Rowell Jackman Hall](https://augz.ai/uoft?lang=en&place=RJ) | RJ | 2+ |
| RL | [Robarts Library](https://augz.ai/uoft?lang=en&place=RL) | RL | 2+ |
| RM | [254–256 McCaul Street](https://augz.ai/uoft?lang=en&place=RM) | RM | 2+ |
| RS | [Rosebrugh Building](https://augz.ai/uoft?lang=en&place=RS) | RS | 2+ |
| RT | [Rotman School of Management](https://augz.ai/uoft?lang=en&place=RT) | RT | 2+ |
| RU | [Rehabilitation Sciences Building](https://augz.ai/uoft?lang=en&place=RU) | RU | 2+ |
| RW | [Ramsay Wright Building](https://augz.ai/uoft?lang=en&place=WRIGHT) | WRIGHT | 2+ |
| SB | [South Borden Building](https://augz.ai/uoft?lang=en&place=SB) | SB | 2+ |
| SC | [Sussex Court](https://augz.ai/uoft?lang=en&place=SC) | SC | 2+ |
| SD | [Sir Daniel Wilson Residence](https://augz.ai/uoft?lang=en&place=SD) | SD | 2+ |
| SF | [Sandford Fleming Building](https://augz.ai/uoft?lang=en&place=SF) | SF | 2+ |
| SI | [Simcoe Hall](https://augz.ai/uoft?lang=en&place=SI) | SI | Excluded |
| SK | [Factor-Inwentash Faculty of Social Work](https://augz.ai/uoft?lang=en&place=SK) | SK | 2+ |
| SM | [Gerstein Library](https://augz.ai/uoft?lang=en&place=SM) | SM | Excluded |
| SO | [Stewart Observatory](https://augz.ai/uoft?lang=en&place=SO) | SO | 2+ |
| SR | [Sorbara Hall](https://augz.ai/uoft?lang=en&place=SOR) | SOR | 2+ |
| SS | [Sidney Smith Hall](https://augz.ai/uoft?lang=en&place=SS) | SS | 2+ |
| SU | [Student Commons](https://augz.ai/uoft?lang=en&place=SCOM) | SCOM | 2+ |
| SX | [40 Sussex Avenue](https://augz.ai/uoft?lang=en&place=SX) | SX | 2+ |
| TC | [Trinity College](https://augz.ai/uoft?lang=en&place=TC) | TC | 2+ |
| TF | [Teefy Hall](https://augz.ai/uoft?lang=en&place=TF) | TF | 2+ |
| TH | [Toronto School of Theology](https://augz.ai/uoft?lang=en&place=TH) | TH | 2+ |
| TR | [Soldiers’ Tower](https://augz.ai/uoft?lang=en&place=TR) | TR | 0 |
| TT | [455 Spadina Avenue](https://augz.ai/uoft?lang=en&place=TT) | TT | 2+ |
| UB | [Burwash Upper Houses](https://augz.ai/uoft?lang=en&place=UB) | UB | 2+ |
| UC | [University College](https://augz.ai/uoft?lang=en&place=UC) | UC | Excluded |
| UP | [University College Union](https://augz.ai/uoft?lang=en&place=UP) | UP | 2+ |
| VA | [Varsity Arena](https://augz.ai/uoft?lang=en&place=VA) | VA | 2+ |
| VC | [Victoria College](https://augz.ai/uoft?lang=en&place=VC) | VC | 2+ |
| VI | [Nona Macdonald Visitors Centre](https://augz.ai/uoft?lang=en&place=VI) | VI | 1 |
| VP | [Varsity Pavilion](https://augz.ai/uoft?lang=en&place=VP) | VP | 2+ |
| WA | [123 St. George Street](https://augz.ai/uoft?lang=en&place=WA) | WA | 2+ |
| WB | [Wallberg Building](https://augz.ai/uoft?lang=en&place=WB) | WB | 1 |
| WE | [Wetmore Hall](https://augz.ai/uoft?lang=en&place=WE) | WE | 2+ |
| WI | [Wilson Hall](https://augz.ai/uoft?lang=en&place=WI) | WI | 2+ |
| WO | [Woodsworth Residence](https://augz.ai/uoft?lang=en&place=WOOD) | WOOD | 2+ |
| WR | [Jackman Institute](https://augz.ai/uoft?lang=en&place=ANNEX) | ANNEX | 2+ |
| WS | [Athletic Centre](https://augz.ai/uoft?lang=en&place=AC) | AC | 2+ |
| WT | [Whitney Hall](https://augz.ai/uoft?lang=en&place=WT) | WT | 2+ |
| WW | [Woodsworth College](https://augz.ai/uoft?lang=en&place=WW) | WW | 2+ |
| WY | [Wycliffe College](https://augz.ai/uoft?lang=en&place=WY) | WY | 2+ |
| XG | [Former Daniels Commons](https://augz.ai/uoft?lang=en&place=XG) | XG | 2+ |
| ZC | [88 College Street](https://augz.ai/uoft?lang=en&place=ZC) | ZC | 2+ |

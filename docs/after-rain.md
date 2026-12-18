# Street courses and rendering

UofTA uses two street courses in addition to the original Front Campus race. The [track definitions](../src/tracks.js) set the limits, starting positions and distances. The [gameplay guide](../GAMEPLAY.md) covers controls and scoring.

The hosted game loads the selected course’s map bundle on demand. The compressed files cover the area visible from each course and are about 512 kB for St. George Rush and 868 kB for Finals Drive.

## St. George Rush

The 552 m course runs from Bahen Centre to the finish line outside Robarts Library. The race area extends about 19 m to either side of the road centreline. Buildings, tree trunks and street furniture block movement. Players can choose their own line to the finish without intermediate checkpoints. Each pair of boost strips shares a single activation.

The model includes the Bahen and Galbraith entrances, glazed corners, columns, forecourts and street markings. References include the [Engineering map](https://www.engineering.utoronto.ca/wp-content/uploads/sites/28/2022/02/U-of-T-Engineering-Building-Map-2021.pdf), [Bahen gallery](https://www.tboake.com/sustain_casestudies/bahen_gallery.html), [front elevation](https://commons.wikimedia.org/wiki/File:Bahen_Front_View.jpg), [Galbraith landscape](https://www.gh3.ca/work/uoft-galbraith-landscape), [campus transportation information](https://transportation.utoronto.ca/getting-around/) and [public realm study](https://updc.utoronto.ca/wp-content/uploads/2026/06/UofT-St-George-Campus-Plan-Appendix-Public-Life-Study-Spring-2025.pdf).

## Finals Drive

The start is on Spadina Road outside the McCain Pavilion of the Jackman Institute of Child Study. The opening camera looks towards the entrance before turning south. Sources include the [institute directory](https://www.oise.utoronto.ca/jics/contact), [university expansion project](https://updc.utoronto.ca/project/jackman-institute-child-study/), [architect’s photographs](https://www.mtaylorarch.com/more-projects/jics) and [entrance photographs](https://www.buttcon.com/project/university-of-toronto-dr-eric-jackman-institute-of-child-study/).

The drive ends in a drop-off zone on McCaul Street. The last segment crosses to the Exam Centre entrance at 255 McCaul on foot. The [main entrance guide](https://orientation.engsci.utoronto.ca/exam-centre/), [university room directory](https://lsm.utoronto.ca/ws/f?p=210%3A1%3A%3A%3A%3A%3AP1_BLDG%2CP1_ROOM%3AEX%2C100) and [photographs of the façade and former entrance](https://commons.wikimedia.org/wiki/Category:Exam_Centre_(University_of_Toronto)) establish the location.

[exam-road.js](../src/city/life/exam-road.js) defines the road centreline in campus metres, with positive X east and positive Z south. The start is at (−509.41, −1086.80), the drop-off reference point at (47.57, 389.46) and the finish at (55.90, 389.62). Quadratic curves join the street segments.

| Segment | Alignment references |
| --- | --- |
| Spadina Road | [Institute frontage](https://www.openstreetmap.org/way/251386507) and [Bloor intersection](https://www.openstreetmap.org/way/35039157) |
| Bloor Street West | [West end](https://www.openstreetmap.org/way/1290816546) and [turn onto St. George](https://www.openstreetmap.org/way/1290816547) |
| St. George Street | The centreline follows the road edges with corrections for parking bays and the [south bend](https://www.openstreetmap.org/way/249842977). |
| College Street | [Entry from St. George](https://www.openstreetmap.org/way/446790437) |
| McCaul Street | [Final turn](https://www.openstreetmap.org/way/1442249210) and [Exam Centre frontage](https://www.openstreetmap.org/way/133596276) |

The turn indicator and steering logic share the same look-ahead distance. Drivers control lane position, turn direction, throttle and braking while the car follows the road curvature. They can select a turn under braking and correct their position through the bend. A fast entry can trigger one outward slide per turn. Steering at a standstill leaves the car in place.

Traffic, parking, speed boosts, barriers and turn limits are game mechanics. Off-course streets have invisible boundaries. These rules do not describe real driving or parking conditions.

## Visibility and lighting

- The original lawn scene uses distant buildings and baked lighting. One of those background walls would cross McCaul about 45 m before the drop-off zone. Free roam and street races use the district models and their shadows there.
- Low daylight picks out paving joints and surface grain. Puddles reflect the surroundings more sharply than wet stone. Contact shadows anchor columns, tyres and shoes to the ground.
- At night, streetlights and entrances share a 256 × 256 local lighting grid. Traffic uses batched headlights. The player’s headlights follow the car.
- Glazing blends reflections with simulated interior depth based on viewing angle. Lobby and office materials differ. Room depth, lights, furnishings and floor divisions are estimates.
- Nearby markers appear when the player has a clear line of sight. The [field guide](field-guide.md) lists the sources for the campus stories. See also the [Medical Sciences passage](medical-sciences.md), [west campus](west-notes.md) and [south campus](south-campus.md).

## Verification

The [course tests](../test/activities.test.mjs) sample pavement and clearance at roughly 0.68 m intervals along the drive and 3.5 m to either side. The [input replay helper](../test/trial-driver.mjs) uses the same actions available to players. The tests cover alternate ways to finish St. George Rush, all four driving turns, braking and the final run.

[Scene checks](../test/scene.test.mjs) catch misplaced background geometry. [Driving checks](../test/driving.test.mjs) exercise keyboard input, sustained steering and acceleration. Replay versions keep earlier results compatible with the same course leaderboard. The [local score store](../server/local.mjs) keeps development results separate.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The map data and derived database are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [campus data and licensing](../CAMPUS.md) for the other sources.

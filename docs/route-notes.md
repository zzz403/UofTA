# Footpaths and crossings

The paths use local X/Z coordinates in metres. X increases towards campus east and Z towards campus south. [Walking directions](../src/city/walking.js) use the game’s collision geometry. [Map preparation](../tools/campus/walkways.py) aligns the pavement, building openings and path centre lines.

## Alignment references

- **Sir Daniel Wilson Residence.** The passage runs from (−115, −135.11) to (−205.8, −135.11). It connects to the St. George Street sidewalk on the west and retains the road surface at the crossing. See the [Wilson path](https://www.openstreetmap.org/way/7685351), [entrance connection](https://www.openstreetmap.org/way/27991262) and [2024 Toronto orthophotography](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer).
- **Huron and Bancroft.** The west side of Huron is near X = −328. Bancroft runs west between two stone pillars at Z ≈ 5.3. Brick gives way to asphalt west of X ≈ −351, with paving on both sides. The Earth Sciences arcade runs north–south at X ≈ −352.3 and connects to ES1050 near (−355.5, 14.1). The [ES1050 approach photographs](https://classfind.com/toronto/room/ES1050) and [mapped arcade](https://www.openstreetmap.org/way/395458520) place the path between the columns and the wall.
- **Willcocks.** Continuous pedestrian paving connects Huron and St. George. See the [university pedestrian project](https://www.utoronto.ca/news/u-t-s-pedestrian-friendly-street-seeks-major-revival) and [City Council record](https://secure.toronto.ca/council/agenda-item.do?item=2024.TE12.41).
- **Harbord and Hoskin.** The [2025 street project](https://www.toronto.ca/services-payments/streets-parking-transportation/cycling-in-toronto/torontos-cycling-infrastructure/harbord-street-and-hoskin-avenue-upgrades/) and [east section plan](https://www.toronto.ca/wp-content/uploads/2024/12/8cc5-Plan-Bathurst-to-Queens-Park-2-of-2.pdf) show the green bike boxes, protected islands, planting beds and boarding areas. A [City Council project](https://secure.toronto.ca/council/agenda-item.do?item=2024.MM19.33) documents the rainbow crossing at Elmsley Place and St. Joseph Street.
- **Other paths.** The alignment work also covers the [University College north courtyard](https://www.openstreetmap.org/way/27944891), Hart House portico, Trinity, Galbraith and Discovery Lane. Routes use data from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the ODbL. City drawings and photographs informed placement, materials and appearance.

## Narrow passages

The normal navigation grid uses 1.25 m cells. On a narrow path a cell centre can fall inside a wall. Three passages instead sample the mapped centreline inside each cell. The navigation code still checks clearance for the player at each point and along each connecting edge.

The table compares approximate route lengths with the same endpoints and paving, with and without centreline sampling. All three routes work in both directions.

| Passage | Start (X, Z) | End (X, Z) | Cell centres | Centreline samples |
| --- | --- | --- | ---: | ---: |
| [South of St. Hilda’s](https://www.openstreetmap.org/way/58754802) | (−108.93, −429.97) | (−55.31, −428.41) | 237 m | 54 m |
| [Engineering Annex south lane](https://www.openstreetmap.org/way/1561743403) | (−110.91, 234.29) | (−70.41, 234.29) | 53 m | 41 m |
| [Renaissance Plaza](https://www.openstreetmap.org/way/1187939192) | (384.32, −725.91) | (385.84, −812.10) | 215 m | 87 m |

The gap between St. Hilda’s and the north wall of Massey College narrows to about 1.1 m. Bends at (−88.29, −427.19) and (−67.91, −427.05) keep the path clear of the residence. The Engineering Annex lane follows Z ≈ 234.29 north of the [outbuilding](https://www.openstreetmap.org/way/804457478).

The [northwest corner of the Athletic Centre](https://www.openstreetmap.org/way/680723654) curves past a diagonal wall to the [Harbord entrance](https://www.openstreetmap.org/way/628597951). At [Larkin](https://www.openstreetmap.org/way/34081918) the path follows the colonnade about 1.45 m from the main wall at X = −32. The [Koffler House approach](https://www.openstreetmap.org/way/1275869710) meets the threshold at (−449.38, 5.90).

## Verification

Run `node --test test/walkways.test.mjs` to check crossings in both directions, pavement continuity at intervals of at most half a metre and two-way route distances. The [campus checks](../CAMPUS.md#rebuild-and-verify) cover the full map.

Paving widths, planter edges, road markings and surfaces obscured by trees or roofs are approximate. The model does not track live road conditions or access restrictions.

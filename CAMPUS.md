# St. George campus model

UofTA uses a local coordinate system to combine survey geometry, mapped paths and hand-built landmarks. Free roam covers the University of Toronto’s St. George campus and parts of the surrounding neighbourhoods, from the Annex in the north to the Faculty of Dentistry and Chestnut Residence in the south.

## Explore the model

| Area | Documentation |
| --- | --- |
| Map and history | [Place directory](src/city/places.js) · [Campus stories and their sources](docs/field-guide.md) · [Building coverage](docs/coverage.md) |
| Exterior models | [Central campus](docs/central.md) · [East](docs/east-landmarks.md) · [West](docs/west-notes.md) · [South](docs/south-campus.md) |
| Pedestrian access | [Paths and crossings](docs/route-notes.md) · [Medical Sciences passage](docs/medical-sciences.md) |
| Below Front Campus | [Landmark Garage and entrances](docs/landmark.md) · [Local preview gallery](docs/landmark/index.html) |
| Racing | [Course geometry, rendering and checks](docs/after-rain.md) · [Gameplay and controls](GAMEPLAY.md) |

The map has 200 bookmarks across eight areas. A bookmark can denote an entrance, a view or an activity, so one building may have several IDs. The map includes 198 sourced entries and two game activities. Of the 200 bookmarks, 186 can show a [building marker](src/city/life/sightline.js) when the player is near enough and has a clear line of sight.

[Walking directions](src/city/walking.js) use the same obstacles as the game and favour paths, paved surfaces and crossings. A destination may sit across the road from a building to give a clear view of its entrance. Routes and opening conditions are fictional. Use official sources for real-world access, closures and accessibility.

## Coordinates and scale

World units are metres. The origin is near the centroid of the mapped Front Campus park at 43.6617582° N, 79.3951709° W. The conversion rotates local east and north distances by about 16.7° to align the X axis with the front of University College. Positive X points east across campus, positive Z points south and Y measures height. The map shows campus north at the top and a compass for true north.

| Reference | Value in the game |
| --- | --- |
| [Outer boundary](tools/campus/survey_mesh.py) | About 2.87 km² including roads, building footprints and neighbouring blocks. This is the area enclosed by the game boundary. |
| Lawn centroid | (0.78, 3.35) in X/Z, approximately 43.661731° N, 79.395150° W |
| Lawn and ring road | About 1.52 hectares of grass and a 499 m road centreline |
| University College | South entrance at (0, −90.06), about 93.4 m from the starting point. The initial view faces about 343° true. |
| After the Rain | Start on the platform outside Gerstein at (95.39, −17.00). The finish is near the northeast portico of Convocation Hall at (−36.1, 80.62). |
| Eye height | 1.65 m above the local walking surface, including steps |
| [Free-roam pace](src/city/pace.js) | 1.85 m/s walking and 8.4 m/s running. The map estimates travel time at walking speed. |

The scene depicts a leafy summer campus after rain. It combines references from several years, including a view of the ROM before the OpenROM entrance work. Most buildings have exterior models only. Players can cross selected courtyards, covered passages and entrance platforms, and enter the garage and geoexchange gallery beneath Front Campus.

The model simplifies gentle slopes and kerbs but gives stairs and raised landings their own elevations. Surveyed roofs, photographs and entrance drawings inform the detailed buildings. Other buildings use approximate windows, floor divisions, materials and sunshades. Trees, crowds, weather, traffic and construction barriers are part of the simulation.

## Map data

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). OpenStreetMap data and the derived map database are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

OpenStreetMap supplies road centrelines, paths, building footprints, crossings and some vegetation. The City of Toronto supplies [3D massing](https://open.toronto.ca/dataset/3d-massing/), [road edges](https://open.toronto.ca/dataset/topographic-mapping-edge-of-road/), [sidewalks](https://open.toronto.ca/dataset/topographic-mapping-physical-area-of-sidewalks/), [surveyed tree positions](https://open.toronto.ca/dataset/topographic-mapping-physical-location-of-trees/), the [street tree inventory](https://open.toronto.ca/dataset/street-tree-data/), [poles](https://open.toronto.ca/dataset/topographic-mapping-poles/), parking areas and street furniture. The [download script](tools/campus/fetch_topo.py) lists the dataset identifiers. The City’s street tree page lists the Toronto licence even though the CKAN licence field was empty when the data was collected.

The hosted game loads these files when you enter free roam. The offline HTML embeds them. Download links appear in the map footer. Keep the source and licence notices when redistributing the data.

| File | Format after zlib decompression |
| --- | --- |
| [streets.bin](assets/streets.bin) | UTF-8 JSON. Street and outline coordinates use decimetres and headings use degrees. The extra façade collision segments in `sections` use centimetres in groups of `x, z, x′, z′`. |
| [blocks.bin](assets/blocks.bin) | A four-byte little-endian header length followed by a JSON header with model, material, height and mesh counts. Vertex coordinates and indices use 16-bit deltas by column on a 5 cm grid. See the [decoder](src/city/data.js). |
| [skyline.bin](assets/skyline.bin) | Two byte channels per pixel, 1,792 × 2,432 pixels at one metre per pixel. Building heights use metres and tree heights use decimetres. Reflections and shading use both channels. |

## Rebuild and verify

Most changes use the files already in the repository. Install dependencies with `npm ci` on Node.js 24. The [building models](src/city), [openings](src/city/gates.js), [access geometry](src/city/access.js) and [walking network](src/city/walking.js) work together. If a change affects a façade, passage, staircase or walkable boundary, refresh the collision segments before rebuilding the courses.

```sh
npm run build:sections
npm run build
npm test
npm run check:campus
```

The last command checks all 39,800 routes between distinct bookmarks, counting each direction separately. It also exercises crossings, stairs and passageways. The [building coverage report](docs/coverage.md) describes a separate check of the exterior models.

### Regenerate the geographic data

This optional process needs Python, GDAL, `osmium-tool` and a regional OpenStreetMap PBF that covers Toronto. The original build used the 2026 WGS84 Multipatch data and a local OSM XML extract. The preparation script can cut a new extract from the [Ontario download](https://download.geofabrik.de/north-america/canada/ontario.html). Replace the example PBF path before running it.

Run the commands from the repository root. The first command creates an empty directory for cached survey data and intermediate geometry. Use a fresh cache for each dataset. Only load pickle caches you created yourself. Changes in survey releases, OSM snapshots and geometry libraries can change building IDs and geometry.

```sh
export CAMPUS="$(mktemp -d)"
python3 -m venv "$CAMPUS/env"
source "$CAMPUS/env/bin/activate"
python -m pip install -r tools/campus/requirements.txt
python tools/campus/prepare_inputs.py /path/to/ontario.osm.pbf
python tools/campus/pack.py
```

Set `LIBGDAL` to the matching shared library if GDAL is outside the default search path. After packing, run the rebuild and verification commands above.

## Campus references

Maps, aerial imagery and photographs informed the placement and shape of buildings. See [credits and asset licences](CREDITS.md) for the Front Campus references and the files distributed with the game.

- **Maps** — [U of T campus map](https://map.utoronto.ca/), [St. George Campus Plan](https://updc.utoronto.ca/wp-content/uploads/2026/08/UofT-St-George-Campus-Plan-Executive-Summary-Summer-2026.pdf#page=20), [campus index](https://www.sgs.utoronto.ca/wp-content/uploads/2019/07/EssentialGuideforGrads.pdf#page=13), [building codes](https://hcp2010.physics.utoronto.ca/Map_of_Campus.pdf), [Engineering locations](https://undergrad.engineering.utoronto.ca/exams/schedules-location/) and [Toronto orthophotography](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer).
- **Front Campus and Hart House** — [Landmark Project](https://updc.utoronto.ca/project/the-landmark-project/), [Hart House](https://harthouse.ca/about/history), [Soldiers’ Tower](https://alumni.utoronto.ca/community/soldiers-tower/features-of-soldiers-tower), [Sir Daniel Wilson Residence](https://www.uc.utoronto.ca/about-our-buildings-sir-daniel-wilson-uc), its [street elevation](https://commons.wikimedia.org/wiki/File:Sir_Daniel_Wilson_Residence_from_St._George_Street.jpg) and [west steps](https://www.openstreetmap.org/way/27991262).
- **Trinity and Philosopher’s Walk** — [Trinity College](https://www.trinity.utoronto.ca/2025/09/10/did-you-know-fascinating-facts-about-6-hoskin-avenue/), [quadrangle](https://www.gh3.ca/work/trinity-college-quadrangle), [main portal](https://commons.wikimedia.org/wiki/File:Front_portal_of_Trinity_College,_Toronto.jpg) and [the two ends of the walk](https://www.torontojourney416.com/philosophers-walk/).
- **Libraries and St. George Street** — [Robarts architecture exhibit](https://features.library.utoronto.ca/robarts50/exhibit/architecture/), [visitor directions](https://east.library.utoronto.ca/visit), [Robarts Common](https://www.toronto.ca/wp-content/uploads/2023/06/986e-city-planning-tuda-2023-all-submission-part1.pdf#page=125), [Thomas Fisher](https://commons.wikimedia.org/wiki/Category:Thomas_Fisher_Rare_Book_Library), [the 26 steps](https://www.openstreetmap.org/way/395458836) and [Sidney Smith](https://commons.wikimedia.org/wiki/Category:Sidney_Smith_Hall).
- **Engineering** — [Bahen](https://updc.utoronto.ca/project/bahen-centre/), [Myhal](https://commons.wikimedia.org/wiki/Category:Myhal_Centre_for_Engineering_Innovation_and_Entrepreneurship), [Galbraith entrance](https://www.gh3.ca/work/uoft-galbraith-landscape), [steel sculpture](https://news.engineering.utoronto.ca/landscaping-project-revitalizes-galbraith-entrance-as-gathering-place/), [Sandford Fleming](https://commons.wikimedia.org/wiki/Category:Sandford_Fleming_Building), [lower five steps](https://www.openstreetmap.org/way/1429119238) and [upper seven steps](https://www.openstreetmap.org/way/1429119240).
- **Victoria University** — [Campus map](https://www.vicu.utoronto.ca/assets/Vic_Campus_Map.pdf), [Old Vic](https://commons.wikimedia.org/wiki/Category:Old_Vic_(Victoria_University,_Toronto)), [front steps](https://www.openstreetmap.org/way/81458551), [Burwash](https://commons.wikimedia.org/wiki/Category:Burwash_Hall), [ivy-covered entrance](https://commons.wikimedia.org/wiki/File:Toronto_University_2007_003.JPG) and [Regis](https://commons.wikimedia.org/wiki/Category:Regis_College,_Toronto).
- **Spadina and Queen’s Park** — [One Spadina](https://www.daniels.utoronto.ca/about/one-spadina), [Koffler House](https://www.eastasianlib.org/CEAL/AnnualMeeting/CEAL2017_GettingAround_byUT.pdf#page=9), [Legislative Building](https://www.ola.org/en/ON-parliament-podcast/ep-25), [OpenROM](https://www.rom.on.ca/about-rom/openrom) and [museum entrance proposal](https://www.hariripontarini.com/projects/rom-welcome-project).
- **Rotman and St. Michael’s** — [Rotman expansion](https://updc.utoronto.ca/project/rotmans-expansion/), [Toronto Society of Architects](https://torontosocietyofarchitects.ca/buildings/rotman-school-of-managagement-university-of-toronto/), [heritage work](https://www.eraarch.ca/projects/rotman-school-of-management/), [St. Michael’s campus map](https://stmikes.utoronto.ca/about-us/contact-us/maps-parking) and [photographs](https://commons.wikimedia.org/wiki/Category:University_of_St._Michael%27s_College).

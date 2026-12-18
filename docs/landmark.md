# Landmark Garage and the Front Campus landscape

The model connects the lawn, the underground parking deck and the surrounding paths in free roam. The [local gallery](landmark/index.html) includes a [view of the deck](landmark/parking.jpg) and a [silent driving clip](landmark/garage-drive.mp4). Run `npm run build:web` from the repository root before opening the gallery locally to enable its links into the offline game.

## Layout

The [Landmark Garage](https://augz.ai/uoft?lang=en&place=P1) model has 236 parking spaces, including 48 charging spaces and seven accessible spaces. The in-game map changes floors underground. Green indicates charging and blue marks accessible spaces.

Four stairwells connect the deck to the lawn. The southeast glass pavilion also has a lift and a geoexchange gallery. The ramp connects the deck to Hart House Circle. The game lets pedestrians and cars use the ramp. The real garage has its own access rules.

| Bookmark | Location |
| --- | --- |
| `P1` | Parking deck below Front Campus |
| `PAV` | Southeast pavilion, stairs, lift and gallery |
| `PNW`, `PNE`, `PSW` | Northwest, northeast and southwest stairs |
| `RAMP` | Upper end of the vehicle ramp |

The [university parking map](https://transportation.utoronto.ca/landmark-hart-house-circle/) and [Landmark project photographs](https://defygravitycampaign.utoronto.ca/news-and-stories/landmark-project-realizes-a-bold-new-vision-for-one-of-u-of-ts-most-iconic-spaces-2/) show the entrances at 35 Hart House Circle, numbered columns, overhead pipes, lighting, charging stations and bicycle parking. [ERA Architects](https://www.eraarch.ca/projects/university-of-toronto-landscape-of-landmark-quality/) and [KPMB](https://www.kpmb.com/project/landscape-of-landmark-quality-university-of-toronto/) show the glass rails, metal grilles, rounded canopy and supports. The [geoexchange project](https://temertymedicine.utoronto.ca/news/u-ts-front-campus-moving-toward-climate-positive) documents the viewing windows and coloured pipes in the gallery.

[Toronto’s 2024 orthophotography](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer) and OpenStreetMap establish the [garage footprint](https://www.openstreetmap.org/way/1267177405), [ramp](https://www.openstreetmap.org/way/1267177404) and [southeast](https://www.openstreetmap.org/way/1422926278), [northeast](https://www.openstreetmap.org/way/1422926285), [northwest](https://www.openstreetmap.org/way/1422926293) and [southwest](https://www.openstreetmap.org/way/1422926295) entrances. Floor heights, bay layout, bends, signs and plant rooms are approximate. The game places 62 cars for play. Their types and positions are fictional.

## Norman Bethune statue

The [seated figure](https://augz.ai/uoft?lang=en&place=BETH) stands beside the path between Medical Sciences and McMurrich. The [Faculty of Medicine’s announcement](https://temertymedicine.utoronto.ca/news/u-t-medicine-remembers-norman-bethune) records the 2014 unveiling of David Pellettier’s sculpture. The model uses [U of T Magazine’s close-up](https://magazine.utoronto.ca/campus/history/new-sculpture-honours-norman-bethune%E2%80%99s-legacy-david-pellettier-sharon-aschaiek/) and [Toronto Sculpture’s photographs](https://sculpture.dittwald.com/sculptures/norman-bethune-uoft) as references for the stethoscope, pen and notebook. The face, clothing and patina are approximate. The abbreviated inscription gives Bethune’s name, lifespan and medical graduation year.

## Rendering and movement

- The [floor plan and elevations](../src/city/landmark/plan.js) drive the meshes, map and collision checks. Free roam opens the ground at stairs and ramps. Timed races restore the original ground surface.
- The [vehicle simulation](../src/city/landmark/fleet.js) steers by wheelbase and checks corners against cars, columns, walls, chargers and wheel stops. The [chassis model](../src/city/landmark/chassis.js) samples ground height under all four wheels to estimate body pitch, roll and clearance.
- Entering a car frees its parking space. Leaving it updates the map, collision geometry and walking routes. Locations persist for the current free-roam session. Grass slows vehicles, and narrow gaps or high steps can block them.
- The [vehicle renderer](../src/city/landmark/fleet-view.js) chooses detail by distance and view angle and aligns shadows with the slope. It skips outdoor updates when the surface is hidden. A direct start underground prepares the cockpit and exit area during loading.

Run `node --test test/landmark.test.mjs test/garage-driving.test.mjs` to check stairs, floor transitions, headroom, space counts, vehicle exits, walking routes after parking and return trips at different frame rates. The preview video uses fixed time steps, so its playback speed cannot measure rendering performance.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). OpenStreetMap data and the derived map database are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

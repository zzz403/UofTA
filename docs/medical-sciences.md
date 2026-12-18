# Medical Sciences and the UTSU Welcome Path

The [Medical Sciences Building](https://augz.ai/uoft?lang=en&place=MS) has a two-way outdoor passage between King’s College Circle and Queen’s Park. The route climbs seven steps to the portico, turns under the blue signs beside Macleod Auditorium and crosses a terrace. At the east end it passes under a bridge before descending two flights of stairs.

The [night view](https://augz.ai/uoft?lang=en&place=MS&time=night) uses the same geometry. The glass doors, auditorium and laboratories form solid boundaries. A branch near McMurrich leads to the [Norman Bethune statue](landmark.md#norman-bethune-statue). The simulation omits building access schedules and temporary closures.

## Model and references

- The City’s [heritage report for 150 College Street and 1 King’s College Circle](https://www.toronto.ca/legdocs/mmis/2025/ph/bgrd/backgroundfile-259365.pdf#page=34), figures 8–12 on pp. 34–36 and figure 21, documents the building orientation, portico, auditorium and forecourt sculpture. The upper floors step back above the entrance, with a stair enclosure on one side. The auditorium’s vertical fins and the open terrace have separate geometry.
- The [main path](https://www.openstreetmap.org/way/8033719), [west steps](https://www.openstreetmap.org/way/63049289), [east steps](https://www.openstreetmap.org/way/8033739), [east connection](https://www.openstreetmap.org/way/8033738), [overhead structure](https://www.openstreetmap.org/way/988615298) and [sculpture position](https://www.openstreetmap.org/node/11161387291) come from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the ODbL. The City’s [2024 orthophotography](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2024_color_8cm/MapServer) helped align the paving and footprints. See [campus data and licences](../CAMPUS.md).
- The terrace stands about 1.10 m above the surrounding ground. Step depths, landing divisions, concrete edges, glazing and visible interiors are approximate. The forecourt sculpture is a simplified model of Ted Bieler’s *Helix of Life*. The signs, lights, plants and benches are positioned for visibility in the game.

## Implementation and checks

[welcome-path.js](../src/city/welcome-path.js) defines the terrace outline, steps, handrails, columns and stair enclosure shared by rendering and collision detection. [medical-sciences.js](../src/city/medical-sciences.js) builds the exterior. [gates.js](../src/city/gates.js) handles three survey fragments whose old walls or roof would otherwise block the portico.

The path along the bends measures about 164 m in one direction. The navigator can shorten it by cutting corners. The [mesh tests](../test/medical.test.mjs) check stair surfaces, the stair enclosure, overhead signs, terrace clearance and sightlines. The [walking tests](../test/campus-checks.mjs) traverse both directions and check the first 32 m from the bookmark at several headings.

Run `node --test test/medical.test.mjs` for the mesh checks. After a geometry change, follow the [collision and route checks](../CAMPUS.md#rebuild-and-verify). Keep the original lighting for After the Rain when editing the free-roam model.

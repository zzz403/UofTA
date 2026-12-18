# Credits and licences

UofTA is an independent project set on the University of Toronto’s St. George campus. The University and the City of Toronto do not sponsor or endorse it.

## Licence scope

The [MIT License](LICENSE) covers the original UofTA program code. The author of each contribution keeps their copyright. Music, recordings, non-code artwork, photographs, fonts, map data and third-party materials are outside this grant. Keep the respective notices with those files.

The Web Audio synthesis and playback code is MIT-licensed. The musical works, including melodies and arrangements expressed in [grooves.js](src/city/life/grooves.js), are excluded from the MIT grant. The licensed background recording from the hosted game is absent from this repository and its builds. The public build synthesizes the radio programmes, footsteps, splashes, wind and interface sounds.

## Maps and derived data

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived map database is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The [campus data notes](CAMPUS.md) describe the files, coordinates, source datasets and rebuild process.
- Contains public sector Information made available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

The [Front Campus map](https://www.openstreetmap.org/#map=18/43.66173/-79.39515) combines the [park boundary](https://www.openstreetmap.org/way/1558376199), [lawn](https://www.openstreetmap.org/way/6146166), [ring road](https://www.openstreetmap.org/way/4212296), [University College](https://www.openstreetmap.org/way/8032167), [Knox College](https://www.openstreetmap.org/relation/2032) and [Gerstein Library](https://www.openstreetmap.org/relation/14756874). The project transforms, simplifies and supplements the [original area extract](https://api.openstreetmap.org/api/0.6/map?bbox=-79.3994,43.6584,-79.3920,43.6650) in [src/site.json](src/site.json). [OpenStreetMap attribution and terms](https://www.openstreetmap.org/copyright) apply to the derived data.

The 2025 shapefile from [Toronto’s 3D Massing dataset](https://open.toronto.ca/dataset/3d-massing/) supplies building footprints and heights for [src/mass.json](src/mass.json). The model uses the layer projection and the `AVG_HEIGHT` and `MAX_HEIGHT` fields. This material is available under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

## Assets distributed with the game

| Asset | Source and use |
| --- | --- |
| Three.js | Version 0.180.0. The generated HTML includes the library’s MIT notice. |
| Fonts | [Anton](https://github.com/googlefonts/AntonFont) via Fontsource ([OFL 1.1](assets/Anton-OFL.txt)) and [Outfit](https://fonts.google.com/specimen/Outfit) for the English interface ([OFL 1.1](assets/Outfit-OFL.txt)). Builds include both font notices. |
| Environment textures | [Poly Haven](https://polyhaven.com/license) provides [CC0 assets](https://polyhaven.com/license) for the [sky](https://polyhaven.com/a/kloppenheim_06_puresky), [bark](https://polyhaven.com/a/bark_brown_02), [slate roof](https://polyhaven.com/a/roof_slates_02), [brick](https://polyhaven.com/a/brick_wall_003), [paving](https://polyhaven.com/a/concrete_pavement_03), [concrete](https://polyhaven.com/a/concrete_wall_004) and [oak](https://polyhaven.com/a/oak_veneer_01). The game uses WebP versions. It samples the sky above the horizon and uses corresponding normal, roughness and occlusion maps for bark, slate, brick, paving and concrete. |
| Other textures | Image Gen produced the stone, grass, leaf clusters and elm foliage in `assets/stone.webp`, `grass.webp`, `leaves.webp` and `elm.webp`. |
| Game imagery | The [share image](assets/front-campus.jpg), track previews and screenshots show the rendered game. |

## Visual references

The project uses photographs, aerial views and video to guide modelling. It generates the buildings from geometry. The game does not distribute the reference imagery or use it as façade textures.

### Site layout and entrances

- The [Gerstein library listing](https://library.utoronto.ca/library/gerstein) gives the name and address. The [main entrance](https://www.openstreetmap.org/node/344202170) and [emergency exit](https://www.openstreetmap.org/node/2143489695) helped distinguish the two doors. The steps, canopy, lighting, flags and bike racks are approximate.
- The [St. George campus map](https://map.utoronto.ca/) and [Convocation Hall access plan](https://lsm.utoronto.ca/conhall/images/ch%20entrances.pdf) establish the connections to Hart House Circle, King’s College Road and Erindale Walk.
- The [Landmark Project](https://updc.utoronto.ca/project/the-landmark-project/), [KPMB landscape design](https://www.kpmb.com/project/landscape-of-landmark-quality-university-of-toronto/) and [2025 Toronto Urban Design Awards catalogue, pp. 127–130](https://www.toronto.ca/wp-content/uploads/2025/07/8eec-city-planning-tuda-2025-all-submission-part-2.pdf#page=127) document the transition from a vehicle loop to paving, gardens, benches and glass pavilions.
- [University College heritage documentation](https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf#page=20) shows the tower, Croft Chapter House, wings, portico and tree canopy. The model also draws on the [detail photographs on p. 67](https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf#page=67).
- The [Myhal Centre architect interview](https://news.engineering.utoronto.ca/myhal-centre-in-the-words-of-the-architects/) shows the modern buildings along King’s College Road.

### Street views and architectural details

- [Toronto Spring Walk, 15 April 2026](https://www.youtube.com/watch?v=KtXGrvL3OQA&t=890s) covers the walk south from Hart House to Gerstein and Medical Sciences at 14:50–17:50. The benches and bollard lights appear around 16:27, and the east gateway relative to University College around 17:30.
- The [view across the lawn](https://commons.wikimedia.org/wiki/File:View_of_campus_from_King%27s_College_Circle.jpg), [north panorama](https://commons.wikimedia.org/wiki/File:UTSG_panorama_(19518534788).jpg), [south panorama](https://commons.wikimedia.org/wiki/File:King%27s_College_Circle_UTSG_panorama.jpg) and [visitor photographs](https://commons.wikimedia.org/wiki/Category:Front_Campus_(University_of_Toronto)) help establish sightlines to the surrounding buildings and the CN Tower.
- Details come from the [University College façade](https://commons.wikimedia.org/wiki/File:University_College_south_front_central_block.jpg), [main door](https://commons.wikimedia.org/wiki/File:University_College_Main_Entrance.jpg), [Romanesque arch](https://commons.wikimedia.org/wiki/File:Romanesque_door_detail.JPG), [east entrance to Knox](https://commons.wikimedia.org/wiki/File:Knoxcollege_toronto2.jpg), [Gerstein photographs](https://commons.wikimedia.org/wiki/Category:Gerstein_Science_Information_Centre) and [Simcoe Hall](https://commons.wikimedia.org/wiki/File:Simcoe_Hall_(University_of_Toronto).jpg).
- ERA Architects’ photographs in the City’s reports on [pp. 57–58](https://www.toronto.ca/legdocs/mmis/2027/ph/bgrd/backgroundfile-290853.pdf#page=57) and [pp. 98–99](https://www.toronto.ca/legdocs/mmis/2027/ph/bgrd/backgroundfile-290853.pdf#page=98) informed the portico columns, steps, connecting wing, small hall windows and Palladian window at Simcoe Hall.

The [campus model notes](CAMPUS.md) describe the limits of the reconstruction and link to sources for each district. The [field guide](docs/field-guide.md) credits the sources for individual campus stories.

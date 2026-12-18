"""Exterior walking routes in the local survey grid, with widths in metres.

Apply the same centreline corrections to paving, scenery clearance and walkers.
A surveyed through passage can be underneath a *roof* footprint: do not clip
these repairs to the atlas' building outlines. See docs/route-notes.md.
"""
import shapely as s
from shapely import LineString, Polygon, box


# The OSM centrelines and the survey of exterior walls were collected
# independently. Use the clear side of a wall or pier where they disagree.
alignments = {
    # Earth Sciences. Run between the two rows of piers, including the
    # north entrance on Willcocks, then connect to the south covered walk.
    395458520: [(-352.23, -82.8), (-352.28, -64), (-352.28, -1),
                (-352.4, 10), (-352.4, 78.1)],
    # Sir Daniel Wilson. The portal and steps have a common centreline.
    7685351: [(-50, -125.4), (-88.7, -135.2), (-112.7, -134.8),
              (-139.1, -135.16), (-161.4, -135.11)],
    27991262: [(-163.7, -135.11), (-161.4, -135.11)],
    27991263: [(-163.7, -135.11), (-169.28, -135.11)],
    # The old north quad line ran nearly 51 metres along the wall itself.
    27944891: [(-31.06, -153.79), (20.31, -153.68), (22.27, -153.68)],
    # Between St Hilda's southern wing and Massey College only a narrow
    # strip is open. Align the turn to the two measured walls.
    58754802: [(-108.93, -429.97), (-92.96, -430.16), (-88.29, -427.19),
               (-67.91, -427.05), (-55.31, -428.41)],
    # Larkin pedestrian link between Devonshire and the Trinity paths.
    # Pass just south of the piers, then join the shared path node.
    34081918: [(-44.18, -442.77), (-38, -441.97), (-32, -441.86),
               (7.26, -441.55), (8.98, -442.12)],
    # The Multi-Faith Centre door faces Bancroft at the end of the walk.
    1275869710: [(-449.38, 5.90), (-446.53, 5.07), (-441.63, 4.73)],
    # Engineering Annex south and the adjacent service building.
    1561743403: [(-67.64, 228.13), (-70.41, 234.29), (-110.91, 234.29),
                 (-116.13, 231.89), (-116.30, 244.42)],
    # West to north entrance of Athletic Centre. The old pedestrian
    # diagonal cut through the field house for nearly thirty metres.
    680723654: [(-476.55, -261.98), (-470.68, -266.44), (-469.79, -278.38),
                (-465.21, -279.32), (-459.69, -284.77), (-449.97, -284.53),
                (-443.93, -284.43)],
    628597951: [(-443.99, -289.57), (-443.93, -284.43), (-443.93, -283.42)],
    # Trinity west walk and the eastern turn on Discovery Lane.
    1473373707: [(18.54, -404.8), (18.45, -384.67)],
    58923748: [(4.95, 182.53), (28.99, 182.45), (32.36, 180.64),
               (92.7, 181.09), (92.7, 189.61), (104.45, 189.49),
               (104.93, 185.97)],
    # Follow the walk at the *foot* of both Hart House stairs. The originals
    # cross the stone balustrades. Tower Road goes through the arch.
    854306885: [(157.8, -179.74), (151.2, -176.42), (130.78, -176.42)],
    1380153264: [(56.81, -179.82), (81.79, -179.67), (85.12, -176.41),
                 (93.42, -176.41), (93.3, -179.56)],
    27856686: [(44.95, -197.49), (46.6, -199.27), (52.42, -199.27),
               (52.42, -183.49), (49.78, -179.68), (46.61, -173.41)],
    # Keep the Hoskin sidewalk south of the kerb and the east sidewalk
    # of Huron clear of the carriageway from Willcocks to Ursula Franklin.
    546145321: [(-169.24, -314.36), (-162.7, -316.48),
                (-141, -316.5), (8, -315.03), (44.22, -314.75)],
    546150784: [(-318.26, 90.64), (-318.06, 40), (-316.71, -83.87)],
}
bancroft = {6147260, 1441487078, 1441487235}


def crossing_style(tags):
    """0 unmarked, 1 paired lines, 2 ladder, 3 pavers, 4 outlined pavers, 5 rainbow."""
    marks = tags.get('crossing:markings')
    if marks == 'no' or marks is None and tags.get('crossing') == 'unmarked':
        return 0
    if marks in ('ladder', 'zebra'):
        return 2
    if marks == 'lines:rainbow':
        return 5
    if marks == 'surface':
        return 3
    if marks == 'lines;surface':
        return 4
    return 1


def fit_walkways(geom, walkable, walkers):
    """Edit before kerb generation and the final, non-overlapping overlay."""
    clay, concrete = [], []

    def ribbon(layer, width, *points, people=False):
        path = LineString(points)
        layer.append(path.buffer(width / 2, cap_style='flat', join_style='bevel'))
        walkable.append(path)
        if people:
            walkers.append(path)

    # Bancroft is a shared, low-speed lane, not a second main road.
    # The city road survey ends at Huron. Tile the passages and the two
    # side walks and retain a narrow service strip west of the arcade.
    west = [(-440.75, 4.93), (-400.9, 5.12), (-354.14, 5.36)]
    lane = LineString(west).buffer(1.84, cap_style='flat', join_style='bevel')
    geom[0] = geom[0].union(lane)
    for delta in (-2.62, 2.62):
        ribbon(clay, 1.78, *((x, z + delta) for x, z in west), people=True)
    # West court, doors on Bancroft Hall's south side, and the return to
    # the entrance of ES1050. Preserve the lawn north of the curved wall.
    clay.extend([
        Polygon([(-445, 3), (-441.77, .26), (-441.2, -21.51), (-440, -30.6),
                 (-433.77, -30.5), (-433.64, .4), (-430.46, 2.4),
                 (-430.39, 8.04), (-443.51, 9.81)]),
        box(-356.89, 6.73, -350.36, 16.55),
        box(-354.49, 10.26, -350.46, 76.89),
        box(-354.36, -1.47, -334.12, 11.15),
        Polygon([(-335.8, -1.22), (-329.1, -1.35), (-328.83, 11.18),
                 (-334.45, 11.19)]),
    ])
    ribbon(clay, 3.28, *alignments[395458520])
    ribbon(clay, 3.9, (-355.8, 5.34), (-329.09, 5.53))
    ribbon(clay, 2.42, (-355.5, 6.21), (-355.5, 16.18))
    ribbon(concrete, 2.48, (-328.03, -3.07), (-328.02, 13.82))
    for x, z in [(-422.72, -3.68), (-392.82, -3.6), (-373.03, -3.35)]:
        ribbon(clay, 2.43, (x, z), (x, 3.06))

    # Both ends of Willcocks Common. The old road survey and the rebuilt
    # pedestrian surface have different boundaries. Join the crosswalks
    # without carrying a kerb or a motor road across either entrance.
    clay.extend([
        Polygon([(-316.92, -101.25), (-312.25, -101.46), (-311, -97),
                 (-308.01, -95.5), (-308.36, -88.09), (-311, -85.91),
                 (-311.59, -83.24), (-317.17, -83.3)]),
        Polygon([(-199.81, -101.56), (-184.98, -101.1), (-184.96, -86.71),
                 (-202.3, -86.87), (-202.21, -94.71), (-199.93, -96.71)]),
    ])
    for x, z, w in [(-285.56, -101.47, 3.44), (-242.46, -100.93, 3.52),
                    (-213.27, -100.61, 3.09)]:
        ribbon(concrete, w, (x, z - 1), (x, z + 7.81))
    ribbon(concrete, 2.47, (-316.7, -83.81), (-316.5, -102.33))
    ribbon(concrete, 2.34, (-185, -86.42), (-185.12, -100.56))
    ribbon(concrete, 2.48, *alignments[546150784])
    ribbon(concrete, 2.65, *alignments[546145321])

    # The striped St George table has no painted zebra at the residence.
    # Keep the pavers in line with the measured arch, including the flared
    # stair landing and the join to the paving of the original grass quad.
    clay.append(Polygon([(-173.14, -137.41), (-165.31, -137.44),
                         (-162.72, -138.01), (-161.11, -138.01),
                         (-161.11, -132.24), (-162.75, -132.24),
                         (-165.38, -132.81), (-173.14, -132.81)]))
    ribbon(clay, 3.64, (-166.83, -135.11), (-145.27, -135.11))
    ribbon(concrete, 2.84, (-145.27, -135.11), (-135, -135.01), (-116, -135.01))

    # University College north court, Soldiers' Tower and the apron in
    # front of Hart House. Keep the east and west stair returns connected.
    ribbon(concrete, 2.84, *alignments[27944891])
    ribbon(concrete, 3.38, (-33.36, -185.7), (-31.61, -177.53), (-31, -118.45))
    ribbon(concrete, 2.47, (21.61, -154.17), (21.61, -117.62), (19.27, -117.63))
    clay.extend([
        Polygon([(48.06, -182.9), (57.67, -182.28), (82.02, -182.2),
                 (86.3, -181.74), (123.7, -181.1), (128.45, -180.2),
                 (142, -179.23), (150, -179.84), (157.87, -181.85),
                 (158.42, -178.24), (156, -176.89), (151.28, -175.46),
                 (143.01, -176.06), (138.7, -174.53), (138.43, -168.78),
                 (125.18, -167.74), (99.41, -168.3), (82.38, -167.7),
                 (60.6, -167.98), (55.8, -164.35), (51.62, -164.1)]),
        box(49.92, -197.53, 54.92, -181.94),
    ])
    # Explicit widths keep the two turns paved even at tile boundaries.
    # They are narrower than the path under the Harbord entrance canopy.
    ribbon(concrete, 2.28, *alignments[58754802])
    ribbon(concrete, 2.39, *alignments[34081918])
    ribbon(concrete, 2.24, *alignments[1561743403])
    ribbon(concrete, 2.45, *alignments[680723654])
    ribbon(concrete, 2.86, *alignments[628597951])
    ribbon(concrete, 2.42, *alignments[1473373707])
    ribbon(concrete, 2.47, *alignments[58923748])

    # The Galbraith service lane is narrower than the general one-way
    # default. Recover the footway on the north edge, including both sets
    # of steps, instead of rendering it and routing it as asphalt.
    sidewalk = Polygon([(-172.6, 205.93), (-153, 205.97), (-105.6, 206.63),
                        (-95.29, 206.56), (-92.86, 209.36), (-93.98, 210.07),
                        (-96.33, 208.48), (-102.71, 208.51), (-172.54, 208.2)])
    geom[0] = geom[0].difference(sidewalk)
    concrete.append(sidewalk)
    ribbon(concrete, 2.18, (-171.08, 207.23), (-156, 207.25), (-102.8, 207.52))

    for kind, pieces in ((3, concrete), (4, clay)):
        geom[kind] = geom[kind].union(s.union_all(pieces, grid_size=.05))



def fit_bikeway(geom, ramps):
    """Harbord/Hoskin, from Spadina to the approach to Queen's Park.

    Municipal 2025 street plan fitted to the measured kerbs. Outer lane
    widths differ on each side. Keep the planted medians, boarding islands
    and narrow cycle separators in the same surface set as the atlas.
    """
    north, south = -1, 1
    dividers, beds, platforms = [], [], []

    def strip(layer, a, b, start, end, depth, side, taper=0):
        # Local offsets towards the centreline, using the street's slope.
        dx = (end - start) / (b - a)
        length = min(taper, b - a - .25)
        layer.append(Polygon([(a, start), (b, end), (b, end - side*depth),
                              (a+length, start+length*dx - side*depth)]))

    def barrier(a, b, start, end, side):
        strip(dividers, a, b, start, end, .34, side)

    # Harbord, Spadina to Huron. A stop platform along the north cycleway
    # and twin tapered median strips approaching the Huron intersection.
    strip(platforms, -455.4, -443.4, -305.53, -305.28, 2.26, north)
    barrier(-442.4, -424, -303.08, -302.87, north)
    strip(beds, -424, -381, -302.87, -302.46, 1.03, north, 2.25)
    barrier(-381, -336, -302.46, -302.05, north)
    barrier(-468, -445, -294.25, -294.09, south)
    strip(beds, -445, -371, -294.09, -293.33, 1.01, south, 8.45)
    barrier(-371, -345, -293.33, -293.07, south)

    # East of Huron, raised separators narrow as the carriageway curves.
    barrier(-310, -282, -301.8, -301.61, north)
    strip(dividers, -282, -248, -301.61, -301.72, 1.18, north, 2.5)
    barrier(-248, -236, -301.72, -302.4, north)
    barrier(-307, -283, -292.76, -292.57, south)
    strip(dividers, -283, -259, -292.57, -292.36, 1.15, south, .96)
    barrier(-259, -235.8, -292.36, -292.15, south)
    barrier(-229, -204.44, -303.19, -316.31, north)
    barrier(-227.6, -219.4, -293.64, -296.84, south)
    strip(platforms, -218.09, -206.48, -294.64, -300.79, 2.68, south)

    # Hoskin is almost straight in campus coordinates. Work inward from
    # the line of kerb, leaving the four direction changes free of beds.
    def hoskin(layer, a, b, side, depth=.34, taper=0, inset=1.865):
        def edge(x):
            z = -330.675+x*.00885 if side == north else -316.516+x*.00938
            return z - side*inset
        strip(layer, a, b, edge(a), edge(b), depth, side, taper)

    for a,b in [(-159.6,-147.3), (62.7,74.64)]:
        hoskin(platforms, a, b, north, 2.125, inset=-.17)
    for a,b in [(-146.76,-103.62), (-103.25,-64.66), (-35.9,8.1),
                (20.91,34.51), (75.13,90.31), (91.48,117.98),
                (129.04,138.22), (154.42,173.1)]:
        hoskin(dividers, a, b, north, .32 if a < -131 else .63)
    for a,b in [(-161.6,-150.16), (-112.84,-60.6), (-56.76,-30),
                (-27.52,1.49), (106.56,123.2), (126.16,149.73)]:
        hoskin(dividers, a, b, south)
    for a,b,depth,taper in [(-150.16,-122.21,3.12,25.9), (1.49,11.9,3.12,5.53),
                             (28.41,41.31,3.14,0), (56.18,106.56,3.08,0),
                             (153.03,173.83,1.42,1.57)]:
        hoskin(beds, a, b, south, depth, taper)
    # Floating TTC platform west of Tower Road, reached across the
    # cycleway by a pair of accessible boarding paths.
    hoskin(platforms, 11.9, 28.41, south, 3.14)
    for a in (11.9,25.35):
        hoskin(platforms, a, a+3.06, south, 2.28, inset=-.29)

    # Local clipping keeps every island on asphalt, even with an updated
    # edge survey. Exclude crossings and their landing areas.
    strip_area = box(-471, -348, 177, -272)
    area = geom[1].intersection(strip_area).difference(ramps)
    pieces = []
    for kind, features in ((2, dividers), (3, platforms), (5, beds)):
        inset = area.intersection(s.union_all(features, grid_size=.05))
        geom[kind] = geom[kind].union(inset)
        pieces.append(inset)
    cut = s.union_all(pieces, grid_size=.05)
    geom[1] = geom[1].difference(cut)
    geom[0] = geom[0].difference(cut)
    return cut

"""Union and cut mapped roads in metres before sending them to the GPU.
The map draws these same polygons. One surface per pixel avoids depth shimmer.
"""
from models import *
import itertools
from shapely import Point,LineString,Polygon,box
from collections import defaultdict

road_width={'primary':13,'secondary':12,'primary_link':4.4,'tertiary':9,'residential':7.4,'unclassified':6.8,'living_street':5.8,'service':4.3}
campus_walk={'Hart House Circle':7.7,"King's College Road":11.2,'Tower Road':5.4,"King's College Circle":8.7,"Philosopher's Walk":3.8,'Willcocks Street':7.1,'Gould Street':6.6}
def width(t):
    name=t.get('name','')
    way=t.get('highway')
    if name in campus_walk:return campus_walk[name]
    if number(t.get('width')):return min(22,max(1.1,number(t['width'])))
    if way in road_width:
        lanes=number(t.get('lanes'))
        if t.get('oneway')=='yes':return max(4.2,lanes*3.15+.7 if lanes else 5.5)
        if name in ('Bloor Street West','College Street','St. George Street','Bay Street',"Queen's Park",'Hoskin Avenue','Harbord Street','University Avenue'):
            return {'College Street':15.4,'Bloor Street West':12.5,'St. George Street':10.5,"Queen's Park":15.5,'University Avenue':16.0,'Bay Street':16.8}.get(name,10.1)
        return max(road_width[way],3.12*lanes+.5)
    return {'steps':2.2,'pedestrian':5.2,'cycleway':2.1}.get(way,2.5 if t.get('footway')=='sidewalk' else 2.08)

def lines(g):
    if g.is_empty:return
    if g.geom_type in ['LineString','LinearRing']:yield g
    if hasattr(g,'geoms'):
        for part in g.geoms:yield from lines(part)

def coords(g,tol=.16):
    return np.rint(np.array(g.simplify(tol).coords)*10).astype(int).ravel().tolist()
def pair(p):
    return [round(p.x*10),round(p.y*10)]

# Land types: 0 local road, 1 main street, 2 curb, 3 sidewalk, 4 plaza,
# 5 gardens, 6 sport surface, 7 blue running track, 8 gravel/forecourt.
def joined(features):
    if not len(features):return Polygon()
    return s.union_all(features,grid_size=.05).buffer(0).simplify(.087)
def expand(line,d):
    return line.buffer(d,quad_segs=3,join_style='round',cap_style='round')
# Public street surface and markings come from independent layers.
# Pin line paint to the physical carriageway, and clip out the intersections.
def lane_marks(streets,carriage,intersections, crossings):
    cut=intersections.buffer(.54,quad_segs=2)
    if crossings:cut=cut.union(joined([l.buffer(r,quad_segs=2) for l,r in crossings]))
    printable=carriage.buffer(-.42,quad_segs=2).difference(cut)
    s.prepare(printable)
    result=[]
    def add(l,offset,kind,minLength):
        g=l if offset==0 else l.offset_curve(offset,quad_segs=4)
        if not printable.intersects(g):return
        for seg in lines(printable.intersection(g)):
            if seg.length<minLength:continue
            result.append([kind,coords(seg,.043)])
    for line,t,d in streets:
        oneway=t.get('oneway')=='yes'
        lanes=max(1,int(number(t.get('lanes'),1 if oneway else 2)))
        name=t.get('name','')
        if t['highway'] in ('residential','living_street','unclassified','service'):continue
        if not oneway:add(line,0,0,3.7)
        if lanes>=4 and not oneway:
            for sign in [-1,1]:add(line,sign*3.21,1,8)
        if oneway and lanes>=2:add(line,0,1,8)
        if d<8.2 or oneway:continue
        if name in ('Harbord Street','Hoskin Avenue') and -470 < line.centroid.x < 174:
            # Protected tracks follow the kerb, not a fixed offset from
            # the traffic centreline. Their separators are in fit_bikeway.
            continue
        # Nearest edge of the surveyed carriageway. The source centreline
        # need not run exactly down the centre (turn lanes, pull-outs).
        bike=any('cycleway' in key and val in ('track','lane','opposite_lane','separate') for key,val in t.items())
        if not bike and name not in ('Bloor Street West','St. George Street','Harbord Street','Hoskin Avenue','College Street'):continue
        for side in (-1,1):
            if name=='College Street': w=7.14
            elif name=='Bloor Street West':w=5.21
            elif name=='St. George Street':w=3.71
            elif name in ('Harbord Street','Hoskin Avenue'):w=3.52
            else:w=max(3.3,(d-3.45)*.5)
            add(line,side*w,2,5.3)
    return result

from courts import trinity
from walkways import alignments, bancroft, crossing_style, fit_walkways, fit_bikeway

def ground():
    from topography import region
    src=json.loads((ROOT/'src/site.json').read_text())
    original=joined([Polygon(p[0],p[1:]).buffer(0) for p in src['walks']])
    inside=Polygon(src['grass']).buffer(-.25)
    n,w=osm()
    outer=extent.buffer(116,quad_segs=2)
    # The former motor road across Willcocks Common is a pedestrian space.
    # The newer Landmark Project paving supersedes the older aerial survey.
    renewed=s.union_all([box(-311.9,-104,-190,-83),box(-114,-114,121,113),
                          box(43,-194,159,-93),box(-45,114,28,298)])
    carriage=region('road',outer,('Road Edge','Road Bridge','Intersection')).difference(renewed)
    alleys=region('road',outer,('Lane Edge',)).difference(renewed)
    intersections=region('road',outer,('Intersection',)).intersection(carriage)
    city_walk=region('pavement',outer).difference(renewed)
    asphalt=region('park',outer).difference(renewed)
    paths=defaultdict(list);streets=[];walkers=[];arteries=[];rail=[];walkable=[]
    terrain={};cross=[];greens=[];fronts=[];lots_osm=[];sidepaths=[]
    catch=carriage.buffer(1.2,quad_segs=2)
    edge=city_walk.buffer(.85,quad_segs=2)
    s.prepare(edge);s.prepare(catch)
    for k,(g,t) in w.items():
        if not g.intersects(outer) or not t: continue
        if g.area==0 and g.geom_type!='LineString':continue
        if t.get('indoor') or t.get('location') in ['underground','indoor'] or t.get('level','0').split(';')[0] not in ('0','ground','G') or t.get('layer') in ('-1','-2','-3') or t.get('tunnel') in ['yes','passage'] or t.get('covered')=='arcade' and t.get('level')=='1':continue
        way=t.get('highway')
        name=t.get('name','')
        if t.get('railway')=='tram':
            for l in lines(g.intersection(outer)):
                if l.length>2:rail.append(coords(l,.035));paths[0].append(expand(l,1.57))
        if way in road_width or way in ['footway','pedestrian','steps','path','cycleway']:
            d=width(t)
            setts=t.get('surface') in ('paving_stones','sett','cobblestone','brick')
            isroad=way in road_width and not setts
            if k==4212296 or k in bancroft:continue
            if k in alignments:g=LineString(alignments[k])
            if t.get('footway')=='crossing' and g.length<62:
                if g.length>=3.2 and not inside.intersects(g):
                    # Preserve both marked and unmarked connections. Paint
                    # and curb cuts use the recorded width where available.
                    span = min(9, max(1.8, number(t.get('width')) or 3.52))
                    cross.append((g, crossing_style(t), span))
                    paths[3].append(expand(g, max(1.5, .5*span-.24)))
                continue
            if g.area>1:
                paths[0 if isroad else 4].append(g);continue
            major=isroad and way!='service'
            sidewalk=t.get('footway')=='sidewalk'
            typ=(1 if major else 0) if isroad else (4 if way=='pedestrian' or setts else 3)
            if name=='Willcocks Common' and not major:typ=4;d=8.65
            if name=="King's College Road":typ=4;d=10.9
            for l in lines(g.intersection(outer)):
                if l.length<.25:continue
                if major:
                    streets.append((l,t,d))
                    if l.length>8:arteries.append((l,d))
                    # Fill genuine gaps in the physical layer only. Buffering
                    # every street again would erase islands, bends and bays.
                    if not catch.contains(l):
                        for seg in lines(l.difference(catch)):
                            if seg.length>4.4 and not renewed.intersects(seg):
                                paths[1].append(expand(seg,d*.47))
                elif sidewalk:
                    sidepaths.append(l)
                    if not edge.contains(l):
                        for seg in lines(l.difference(edge)):
                            if seg.length>.9:paths[3].append(expand(seg,d*.5))
                else:
                    paths[typ].append(expand(l,d*.5))
                if not isroad and l.length>11 and not inside.covers(l):
                    walkable.append(l)
                    if way in ['footway','pedestrian'] and d>1.5 and l.length>16:walkers.append(l)
                if k==4675080:
                    for side in [-1,1]:
                        walk=l.offset_curve(7.61*side)
                        paths[3].append(expand(walk,1.78))
                        walkers.extend(lines(walk))
        if g.area<1 or t.get('building') or t.get('building:part'):continue
        if t.get('amenity')=='parking' and t.get('parking','surface')=='surface':lots_osm.append(g)
        if t.get('landuse') in ['grass','meadow'] or t.get('leisure')=='park' or t.get('natural') in ('grassland','wood'):greens.append(g)
        if t.get('landuse')=='flowerbed' or t.get('leisure')=='garden' or t.get('natural') in ['shrubbery','scrub']:
            if g.area<3800:paths[5].append(g)
        if t.get('leisure') in ('pitch','track') and t.get('sport')!='ice_skating':
            paths[7 if k==-3173952 else 6].append(g)
    paths[6].append(Polygon(w[-3173952][0].interiors[0]))
    paths[6].append(w[890560465][0])
    # Short connections between paved sections on opposite sides of a survey
    # seam and the entrances added since the sidewalk survey.
    for pts,d in [
       ([(49,-105),(49,-165),(52,-174),(53,-182)],2.76),
       ([(-92,-94),(-91,-160),(-88,-193)],3.1),
       # Both street entrances flank the triangular stair at 130 St George.
       ([(-191.8,-382.1),(-201.2,-382.1),(-204.65,-381.85)],4.85),
       ([(-191.9,-392.2),(-201.1,-392.2),(-204.65,-392.5)],4.7),
       ([(-193.1,-348.1),(-204.1,-348.1),(-214.2,-354.3),(-228.2,-356.1)],5.32),
       ([(-306.9,-345.4),(-302,-348.7),(-301.4,-351.9)],6.72),
       ([(49,-200),(49,-266)],2.3),
       ([(-307,-395),(-312,-395),(-314,-358)],3.6),
       ([(-5.4,126),(-7.9,128),(-7.9,155)],3.3),
       ([(5.05,126),(7.1,128),(7.1,155)],3.3),
    ]:paths[3].append(expand(LineString(pts),d*.5))
    blocks,files,walls,cover,lots=models()
    d=s.union_all([p for p,t in lots.values()],grid_size=.1).buffer(0)
    greens=joined(greens)
    # Mapped campus paths take precedence over old parking surfaces.
    parking=joined(lots_osm)
    parking=parking.union(asphalt.difference(core).difference(greens))
    paths[0].extend([alleys,parking])
    paths[1].append(carriage)
    paths[3].append(city_walk)
    apron=joined([p.buffer(1.42,quad_segs=2) for p,t in lots.values()]).difference(greens)
    paths[8]=[apron.union(outer.difference(core.buffer(53)).difference(greens))]
    geom={i:joined(paths[i]).intersection(outer).buffer(0) for i in [0,1,3,4,5,6,7,8]}
    court,walk=trinity()
    for tag in [3,4,5,8]:
        geom[tag]=geom[tag].difference(court)
    geom[4]=geom[4].union(walk)
    # Four asphalt service lanes meet the new continuous paving along
    # King's College Road. Their OSM centrelines run to its centreline.
    # Pull the asphalt back at the sidewalk. Fill the crossing aprons up to
    # the edge of the setts so none of the spurs end in a round curb.
    spine=box(-9.46,166.8,9.42,296.13)
    geom[0]=geom[0].difference(spine)
    for x,z in [(1,174.61),(-1,214.39),(1,248.139),(-1,259.947)]:
        pad=box(-10.02 if x<0 else .5,z-2.348,-.5 if x<0 else 10.02,z+2.384)
        geom[4]=geom[4].union(pad)
    # Filter out the remnants of the loading area in the renewed
    # Galbraith forecourt. Wide hardscaped bands run across the whole stair.
    geom[0]=geom[0].difference(box(-171.38,163.14,-146.55,184.44))
    geom[4]=geom[4].union(box(-169.413,165.021,-154.624,183.624))
    # Continue the Bloor forecourt up to and under the diagonal glazing.
    # Retain surveyed planting islands and the curb, including the pinch
    # near the old masonry wing. A clear route runs to the inner doors.
    portal=Polygon([(173.8,-699),(261.1,-700.9),(260.4,-687.1),
                    (236.2,-679.7),(221.4,-682.2),(188.3,-687.9),(181,-682.4)])
    door=LineString([(221.5,-699),(222.7,-694.1),(225.4,-687.14)]).buffer(3.114)
    apron=portal.difference(geom[5]).union(door)
    geom[4]=geom[4].union(apron)
    geom[5]=geom[5].union(box(-166.23,151.92,-161.277,163.11)).union(
        box(-167.24,194.322,-161.3,201.722).difference(box(-166.087,193.269,-163.008,200.994)))
    # Paths to both ends of the steps and the St George portico.
    geom[3]=geom[3].union(joined([
        expand(LineString([(76.79,-340.4),(76.88,-360.56)]),2.132),
        expand(LineString([(-168.8,174.21),(-148.61,174.33)]),5.527),
        expand(LineString([(-166.6,181.63),(-158.24,181.63)]),1.15),
        expand(LineString([(-166.55,166.63),(-158.24,166.63)]),1.28),
        expand(LineString([(-438.26,7.81),(-450.34,5.133)]),1.821),
    ]))
    # The quad takes a jog between the Queen’s Park path and the centre
    # of the Slype. Connect it at the circular paving around the monument.
    geom[3]=geom[3].union(joined([
      expand(LineString([(449.64,-300.18),(459.04,-300.23),(468.18,-300.29),(480.947,-300.579)]),1.141),
      expand(LineString([(591.38,-282.989),(597.9,-283.054),(610.48,-282.846),(615.3,-282.83)]),1.544),
      expand(LineString([(551.819,-329.522),(550.661,-336.389),(550.708,-344.01)]),1.367),
      expand(LineString([(548.306,-342.7),(555.326,-342.7)]),1.4),
      Point(484.834,-300.817).buffer(5.527,quad_segs=21),
    ]))
    # Rotman. The entrance forecourt leads between the preserved house and
    # the overhanging south lecture wing, then turns into the recessed lobby.
    rt=joined([box(-169.58,-403.63,-148.91,-391.97),
               box(-154.11,-401.84,-141.83,-396.96),
               box(-152.42,-406.26,-146.71,-400.11),
               box(-169.68,-425.71,-157.12,-417.9),
               box(-163.52,-475.65,-158.76,-420.34),
               box(-169.48,-444.32,-157.55,-435.413),
               box(-169.16,-379.67,-151.24,-372.65)])
    geom[4]=geom[4].union(rt)
    # Stone thresholds at the three rotunda doors. Both side entrances
    # lead to King's College Road, the north and south stairs differ in rise.
    sf=[box(-31.2,151.06,-8.14,154.826),box(-31.17,192.91,-8.11,196.195)]
    for a in [-.65,0,.65]:
        c=math.cos(a)
        t=math.sin(a)
        sf.append(LineString([(-32.31+c*11.54,174.49+t*11.54),
            (-32.31+c*15.9,174.49+t*15.9)]).buffer(1.85,quad_segs=3))
    sf.append(Point(-32.31,174.49).buffer(17.528,quad_segs=21).difference(
        Point(-32.31,174.49).buffer(14.61,quad_segs=21)).intersection(box(-29.44,154.5,-11.249,193.644)))
    geom[4]=geom[4].union(joined(sf))
    # Spadina Crescent forecourts, laid across the rebound from the
    # older footprint. The east entrance is under the cantilever.
    geom[4]=geom[4].union(joined([box(-467.1,80.84,-455.51,90.95),
         box(-527.7,73.18,-522.1,91.72), box(-526.16,125.97,-466.8,129.93),
         box(-499.04,127.85,-494.29,132.31),box(-502.65,62.12,-488.59,67.02)]))
    # The gates on Bloor narrow the northern end of Philosopher's Walk.
    # Widen the bend behind them, keeping the shallow stone seating recess.
    geom[4]=geom[4].union(Polygon([(156.48,-704.83),(166.33,-704.81),(165.21,-701.07),
       (162.67,-700.33),(162.72,-698.21),(163.73,-696.72),(163.49,-694.62),
       (166.32,-685.58),(163.85,-684.85),(161.26,-693.02),(159.84,-693.25),
       (158.52,-694.52),(158.15,-695.88),(159.59,-698.29),(159.58,-700.41),(157.36,-701.12)]))
    fit_walkways(geom, walkable, walkers)
    road=geom[0].union(geom[1]).buffer(0)
    # Curb breaks line up with each crosswalk. Preserve the median island and
    # join the path again on the far side of the road.
    ramps=joined([expand(g,.5*span+.085) for g,style,span in cross])
    flush = joined([box(-443, .1, -351.72, 10.33),
                    box(-313.31, -97.48, -309.65, -87.84),
                    box(-191.91, -96.2, -188.39, -86.88)])
    geom[2]=road.buffer(.226,quad_segs=2).difference(road).difference(ramps).difference(flush)
    reservations=fit_bikeway(geom, ramps)
    carriage=carriage.difference(reservations)
    # Original Front Campus paving extends well beyond the central lawn.
    # Clip to its actual outline instead of cutting streets at a square.
    # One long paving run, from the tangent where the two arms of
    # King's College Circle meet to the College St stop line. The inner
    # fixed course ends partway down the block. The shared setts sit
    # 11 mm above that plane in exploration mode and hide its old seam.
    connection=box(-9.431,131.51,9.42,171.11)
    mask=joined([inside,original.buffer(-.036).difference(connection)])
    for tag in [7,1,0,2,4,3,6,5,8]:
        surface=s.difference(geom[tag],mask,grid_size=.05).buffer(0)
        if tag==8:surface=s.difference(surface,d.buffer(-.42),grid_size=.1)
        terrain[tag]=surface.simplify(.069).buffer(0)
        mask=s.union(mask,geom[tag],grid_size=.05).buffer(0)
    zebras=[]
    stripes=[]
    asphalt_mark=carriage.buffer(-.37,quad_segs=2)
    for g,style,span in cross:
        for l in lines(g.intersection(asphalt_mark)):
            if l.length>3.05:
                zebras.append([*pair(Point(l.coords[0])),*pair(Point(l.coords[-1])),style,round(10*span)])
                stripes.append((l, .5*span + .72))
    lanes=lane_marks(streets,carriage,intersections,stripes)
    print('surfaces m2',{k:round(p.area) for k,p in terrain.items()},'crossings',len(zebras),'rails',len(rail),'lane markings',len(lanes),flush=True)
    return terrain,road,greens,original,paths,lanes,walkable,walkers,arteries,rail,zebras


def terrain_data():
    p=CACHE/'paving16.pkl'
    if not p.exists():p.write_bytes(pickle.dumps(ground()))
    return pickle.loads(p.read_bytes())

def quantized(g,step=.1):
    return s.set_precision(g,step).simplify(step*.76)
def packed_surfaces(terrain):
    result=[]
    for tag,g in terrain.items():
        # Split huge, perforated paths at block boundaries for fast triangulation,
        # draw distance and tile culling on a phone.
        p=quantized(g)
        cells=defaultdict(list)
        for part in poly(p):
            x0,z0,x1,z1=part.bounds
            a,b,c,d=[math.floor(x/152) for x in part.bounds]
            for x in range(a,c+1):
                for z in range(b,d+1):
                    h=part if (a==c and b==d) else s.clip_by_rect(part,152*x,152*z,152*(x+1),152*(z+1)).buffer(0)
                    if h.is_empty:continue
                    for q in poly(h):
                        if q.area>.12:cells[x,z].append(pack_polygon(q))
        for (x,z),loops in cells.items():
            result.append([x,z,tag,loops])
    return result
if __name__=='__main__':terrain_data()

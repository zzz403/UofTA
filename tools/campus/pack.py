"""Build the opt-in St. George exterior pack from public survey and OSM data."""
from streets import *
from skyline import skyline
from entries import prepare_entries
from clearance import clear_walks,align_entrances
import random

from topography import getgeo,furniture

# XY positions in decimetres, headings in degrees from local +Z.
def surroundings():
    surfaces,road,greens,original,paths,lanes,walkable,walkers,arteries,rails,zebras=terrain_data()
    blocks,files,walls,cover,lots=models()
    n,w=osm()
    rng=random.Random(328177)
    tower=box(-118,-115,119,123)
    inner=box(-109,-108,107,109)
    trees=[];lights=[];seats=[];stands=[];signals=[];doors=[];bins=[];guides=[];shelters=[]
    taken=defaultdict(list);posts=defaultdict(list);stop=[]
    outer=extent.buffer(67)
    field=s.union_all([surfaces[6],surfaces[7],box(-42,-709,52,-521),w[890560465][0]])
    paved=s.union_all([surfaces[3],surfaces[4],original],grid_size=.1)
    block=s.union_all([p for p,t in lots.values()]+cover,grid_size=.1).buffer(0)
    # No new landscaping assigned to the former Banting lot.
    block=block.union(w[1461362158][0].buffer(-.95))
    fence=block.buffer(.67,quad_segs=2)
    # Exclude the restored core, the two playing fields and major entries.
    exclusions=s.union_all([tower,field,box(-18,105,17,134),box(45,-205,63,-162),box(-318,-395,-286,-376),box(-203,-360,-191,-352),box(139,-702,158,-678)])
    verges=road.buffer(.22,quad_segs=1)
    crossings=joined([LineString([(a/10,b/10),(u/10,v/10)]).buffer(.22+width*.05,quad_segs=2) for a,b,u,v,style,width in zebras])
    for geom in [outer,inner,block,fence,paved,exclusions,greens,verges,field,crossings,road]:s.prepare(geom)
    def taken_near(spots,p,r):
        x,y=math.floor(p.x/12),math.floor(p.y/12)
        return any((p.x-u)**2+(p.y-v)**2<r*r for i in range(x-1,x+2) for j in range(y-1,y+2) for u,v in spots.get((i,j),()))
    def claim(spots,p,r):
        if taken_near(spots,p,r):return False
        spots[math.floor(p.x/12),math.floor(p.y/12)].append((p.x,p.y))
        return True
    roads=[];names=[]
    for g,t in w.values():
        if t.get('highway') not in road_width or not t.get('name') or g.geom_type!='LineString':continue
        if g.length>3 and t.get('level','0')=='0' and not t.get('tunnel') and g.intersects(outer):
            roads.append(g);names.append(t.get('name'))
    roadtree=s.STRtree(roads)
    def approach(p):
        idx=roadtree.nearest(p)
        l=roads[idx];q=l.interpolate(l.project(p))
        return round(math.degrees(math.atan2(q.x-p.x,q.y-p.y))/90)*90, names[idx],q.distance(p)
    def tree(p,h,r=3.1,kind=0,planted=False):
        if not outer.contains(p) or exclusions.contains(p) or fence.contains(p) or verges.contains(p) or crossings.contains(p):return
        if planted and paved.contains(p):return
        if not claim(taken,p,r):return
        trees.append([*pair(p),round(min(25,max(3.4,h))*10),kind])
    # Prefer the position and height of a measured crown; fill gaps from
    # street inventory and from campus landscaping in the newer OSM extract.
    observed=getgeo('treepts')
    inventory=getgeo('trees')
    trunk=[r for r in inventory.itertuples() if str(r.SPECIES_COMMON_NAME).lower() not in ['vacant','stump','unknown dead']]
    trunkxy=[r.geometry.centroid for r in trunk]
    def kind(t):
        name=str(t.SPECIES_COMMON_NAME).lower()
        return 2 if any(x in name for x in ('pine','spruce','fir','cedar')) else int('locust' in name)
    actual=s.STRtree(trunkxy)
    for row in observed.itertuples():
        p=row.geometry
        if not outer.contains(p):continue
        i=actual.nearest(p)
        tree(p,row.DERIVED_HE if row.DERIVED_HE else 12,2.45,kind(trunk[i]) if p.distance(trunkxy[i])<3 else 0)
    surveyCount=len(trees)
    for p,row in zip(trunkxy,trunk):
        dbh=row.TREE_SIZE_DBH
        h=min(22,3.8+max(0,dbh if np.isfinite(dbh) else 20)**.78*.56)
        tree(p,h,3.73,kind(row))
    count=len(trees)
    def fixture(p,r):
        return not (inner.contains(p) or block.contains(p) or field.contains(p) or road.contains(p) or crossings.contains(p) or taken_near(taken,p,.63)) and claim(posts,p,r)
    # At intersections use the signal pole at the curb, not the OSM
    # traffic_signals node on the carriageway centreline.
    for p,row in furniture('poles',outer):
        k=row.SUBTYPE_DESC
        if k=='Miscellaneous Pole':continue
        signal='Traffic Signal' in k
        if fixture(p,2.6 if signal else 4.6):
            a,name,d=approach(p)
            if signal and d<27:
                signals.append([*pair(p),a,name])
            else:
                high=number(row.DERIVED_HEIGHT)
                lights.append([*pair(p),int(d<15 and (high>5 or not high) and k!='Pedestrian Light Pole'),a])
    for layer,out,r in [('stops',shelters,3.67),('benches',seats,2),('guideposts',guides,1.2),('cans',bins,1.08),('stands',stands,2.56)]:
        for p,row in furniture(layer,outer):
            if not fixture(p,r):continue
            a,name,d=approach(p)
            if layer=='stands':a+=90
            out.append([*pair(p),a])
    for key,(p,t) in n.items():
        if not outer.contains(p) or inner.contains(p) or t.get('level','0') not in ['0','G']:continue
        if t.get('natural')=='tree':
            tree(p,number(t.get('height')) or rng.uniform(6,17.6),3.55,2 if t.get('leaf_type')=='needleleaved' else 0)
        if t.get('highway')=='street_lamp' and fixture(p,4.5):lights.append([*pair(p),0,0])
        if t.get('amenity')=='bench' and fixture(p,1.65):
            a=round(number(t.get('direction'),90*rng.randrange(0,4)))
            seats.append([*pair(p),197-a])
        if t.get('amenity')=='waste_basket' and fixture(p,1.35):bins.append([*pair(p),0])
        if t.get('amenity')=='bicycle_parking' and fixture(p,2.74):stands.append([*pair(p),round(number(t.get('direction'),90*(rng.random()<.5)))])
        if 'entrance' in t and t['entrance'] not in ['no','garage','service','emergency','exit'] and extent.contains(p):doors.append([*pair(p),int(t['entrance']=='main')])
        if (t.get('highway')=='bus_stop' or t.get('railway')=='tram_stop') and fixture(p,1.06): stop.append([*pair(p),approach(p)[0]])
    count2=len(trees)
    for i in range(5360):
        p=Point(rng.uniform(-549,641),rng.uniform(-757,344))
        if not greens.contains(p):continue
        park=(210<p.x<407 and -387<p.y<-99) or (121<p.x<189 and -663<p.y<-348)
        if not park and rng.random()<.73:continue
        if taken_near(posts,p,2.6):continue
        tree(p,rng.uniform(10 if park else 5,20 if park else 14.5),rng.uniform(9,12.7),2 if rng.random()<.059 else 0,True)
    # Pedestrians turn back at intersections rather than crossing masonry.
    forbidden=s.union_all([block.buffer(.47,quad_segs=1),inner,field])
    s.prepare(forbidden)
    foot=[]
    for l in walkers:
        for seg in lines(l.difference(forbidden) if forbidden.intersects(l) else l):
            if seg.length>=13:foot.append(coords(seg,.12))
    from courts import trinity,quad_trees
    estimated=len(trees)-count2
    lawn=trinity()[0].buffer(.54)
    inside=s.union_all([lawn,box(-505.3,122,-488.51,145.4),box(157.43,-703.46,165.2,-693.156),box(-169.272,165.042,-154.671,183.6),box(-166,193.589,-163.221,200.598)])
    trees=[row for row in trees if not inside.contains(Point(row[0]*.1,row[1]*.1))]
    # The Fleming paving follows the rotunda. Keep the mature canopies
    # but position the three trunk bases clear of the new stone band.
    sf_trunks={(-140,1763):(-124,1793),(-153,1815):(-172,1858),(-257,1626):(-195,1608)}
    for r in trees:
        p=sf_trunks.get(tuple(r[:2]))
        if p:
            r[:2]=p
            r[2]=round(.92*r[2])
    # The trees in the narrow boulevard are pruned below the projecting
    # lecture hall. Preserve a view down the paved slot to the entrance.
    for row in trees:
        x,z=row[:2]
        if (x,z)==(-1585,-4050):row[:3]=[-1625,-4058,43]
        if -1700<x<-1635 and -4774<z<-3785:
            row[2]=min(row[2],62 if z<-4222 else 38)
    trees.extend(quad_trees)
    # The west/east trunks are visible just outside Hoskin's entrance.
    for row in trees:
        if tuple(row[:2]) in ((707,-3580),(846,-3602)):
            row[2]=98
    print('trees',surveyCount,'survey,',count-surveyCount,'inventory,',count2-count,'OSM,',estimated,'estimated before landscaping;',len(trees),'after landscaping.',flush=True)
    print('lights',len(lights),'entrances',len(doors),'paths',len(foot),'racks',len(stands),'signals',len(signals),'shelters',len(shelters),'guides',len(guides),'bins',len(bins))
    placements=dict(trees=trees,lamps=lights,signals=signals,benches=seats,racks=stands,doors=doors,transit=stop,walkers=foot, bins=bins,guides=guides,shelters=shelters)


    groups={key:placements[key] for key in ('trees','lamps','signals','benches','racks','bins','shelters','guides','transit')}
    clear_walks(groups,walkable,field,verges,paved,fence,crossings)
    # Keep both approaches to the 3.34 m Sorbara passage open over the
    # whole width of its paving, including the three west steps.
    for row in trees:
        if row[:2] == [6148, -2836]:
            row[1] = -2853
        if row[:2] == [5832, -2818]:
            row[1] = -2806
        # Let the nearest street tree frame the Clara Benson entrance.
        if row[:2] == [-3275, -2494]:
            row[1] = -2521
        # Leave the Innis and Woodsworth entry landings clear.
        if row[:2] == [-1654, -5922]:
            row[1] = -5876
        if row[:2] == [-1892, -5017]:
            row[1] = -4984
        if row[:2] == [-1348, -6323]:
            row[:2] = [-1309, -6314]
        if row[:2] == [-2344, -4872]:
            row[:2] = [-2325, -4874]
        if row[:2] == [-1612, -5866]:
            row[:3] = [-1612, -5848, 104]
    for row in groups['benches']:
        if row[:2] == [-1912, -5017]:
            row[1] = -5108
    align_entrances(placements)
    return placements

def make():
    location=ROOT/'assets'
    lots,files,walls,cover,sites=models()
    terrain,road,greens,original,paths,lanes,walkable,walkers,arteries,rail,zebras=terrain_data()
    details=surroundings()
    details['doors']=prepare_entries(details['doors'],sites)
    data=dict(version=2,outline=pack_ring(extent.exterior),blocks=lots,ground=packed_surfaces(terrain),lanes=lanes,tram=rail,cross=zebras,**details)
    data['buildings']=[pack_polygon(p.simplify(.22)) for key,g in sites.items() if key!=23435826 for p in poly(g[0]) if p.area>20]
    # Replace the coarse McLuhan Coach House polygon with its measured corners.
    data['buildings'].append(pack_polygon(s.box(494.4,-154.3,502.4,-141.9)))
    print({k:len(zlib.compress(json.dumps(v,separators=(',',':')).encode())) for k,v in data.items()},flush=True)
    binary=json.dumps(data,separators=(',',':')).encode('utf-8')
    (CACHE/'streets.json').write_bytes(binary)
    (location/'streets.bin').write_bytes(zlib.compress(binary,9))
    build_mesh(files,location/'blocks.bin')
    skyline(data, files, location/'skyline.bin')
    print('Surface and model data:',*[p.stat().st_size for p in [location/'streets.bin',location/'blocks.bin']])
if __name__=='__main__':make()

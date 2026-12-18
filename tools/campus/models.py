"""Static exteriors and their collision surfaces. See CAMPUS.md for the inputs."""
from survey_mesh import *
from retrofits import daniels
from collections import Counter
import math,re,zlib,json,struct
from shapely.geometry.polygon import orient

# Facade families. The palette and relief are defined by exteriors.js.
BRICK,STONE,SAND,STEEL,BAND,PIER,GLASS,HOUSE,BALCONY,RED,BLANK,BLACK,LIBRARY,CRYSTAL,SILVER,MIX = range(16)
presets={
    BRICK:[4105,37108,732,731,722,266,730,278,279,37062,37053,758,723,3898,707,3862,37054,1678,1704,2905,3863,1677,735,762,1676,1700,727,3677,1703,696,757,675,37055,722,730,729,37067,705,37068,739,750,760,734,37056,37060,3847,37064,1722],
    STONE:[716,1697,719,37058,725,724,726,36868,720,4017,37051,37050,1726,2488,704,271,37742,3884,37059,721,3901,37074,1727],
    SAND:[701,3997,2481,2433,703,645,37065,3656,2487,763,754,673,273,37049,4189,36975],
    STEEL:[647,678,651,654,2492,269,37052],
    BAND:[698,697,34598,759,2473,644,37061,738,736,2474,1705,37105],
    PIER:[674,642,657,2443,728,3880,2308],
    GLASS:[679,672,751,699,2482,717,733,3963,756,718,753,37066,676,3873,3919,1698,37117,4230143,658,659],
    HOUSE:[3962584,37057,265,3874,3962616,3962634,705],
    BALCONY:[649,1740,644,37025,2476,2468,650,2490,2219,1739,1733,1741],
    RED:[1725,2486],
    BLACK:[735,3880],
    LIBRARY:[652],
}
styles={k:m for m,blocks in presets.items() for k in blocks}

def pack_ring(r):
    z=np.asarray(r.coords)[:-1]*10
    return np.rint(z).astype(int).ravel().tolist()
def pack_polygon(p):
    return [pack_ring(r) for r in (p.exterior,*p.interiors) if len(r.coords)>3]
def number(value,default=0):
    try:return float(re.match(r'^\d+(\.\d+)?',str(value)).group())
    except:return default

def building(g,t):
    return t.get('building') not in (None,'no','roof','shed','garage','garages','ruins') and t.get('location')!='underground' and t.get('layer','0')!='-1' and number(t.get('min_height'))<3.5 and g.area>=15

def material(t,h,area):
    m=t.get('building:material')
    if m=='stone' or m=='limestone':return STONE if h<25 else SAND
    if m=='glass' or m=='metal':return GLASS
    if t.get('building') in ('house','terrace','semidetached_house','detached','residential') and h<18 or h<13 and area<200: return HOUSE
    if h>36 and t.get('building')=='apartments':return BALCONY
    if m=='concrete':return STEEL
    if m=='brick' or h<=18:return BRICK
    if h>46:return GLASS
    return PIER if int(area)%3==0 else BAND

def masses(v,f,conditions):
    # Intersect a block with the vertical half-planes behind the hand-modelled
    # Front Campus facades. Avoid changing the baked race geometry.
    tris=v[f]
    for axis,direction,bound in conditions:
        dist=(tris[:,:,axis]-bound)*direction
        inside=dist>=0
        cut=inside.any(axis=1)&~inside.all(axis=1)
        keep=[tris[inside.all(axis=1)]]
        extras=[]
        for t,ds in zip(tris[cut],dist[cut]):
            pts=[]
            for j in range(3):
                if (ds[j]>=0)!=(ds[j-1]>=0):
                    pts.append(t[j-1]+(t[j]-t[j-1])*(ds[j-1]/(ds[j-1]-ds[j])))
                if ds[j]>=0:pts.append(t[j])
            for j in range(2,len(pts)):extras.append([pts[0],pts[j-1],pts[j]])
        if extras: keep.append(np.asarray(extras))
        tris=np.concatenate(keep)
    return clean(tris.reshape(-1,3),np.arange(len(tris)*3).reshape(-1,3))

def sections(k,xyz,p):
    if k==36868:return [[(1,-1,-108.8)]]  # UC, beyond the south range
    if k==726:return [[(0,-1,-113.4)]]
    if k==674 and p.x<0:return [[(0,-1,-113.0)]]
    if k==37051:return [[(0,1,125.4)],[(0,-1,125.4),(0,1,117.7),(1,1,3.8)]]
    if k==34598:
        return [[(0,1,111.2)],[(0,-1,111.2),(1,1,152.)],[(0,-1,111.2),(0,1,95.5),(1,-1,99.6)]]
    return [None]

def segment_pairs(v,f,y=1.45):
    # All vertical sections used for placing near-wall details. Keep exact
    # intersections with stair-height walls for collision on the client.
    heights=v[f,2]
    cut=v[f[(heights.min(axis=1)<y)&(heights.max(axis=1)>=y)]]
    out=[]
    for P in cut:
        seg=[]
        for i in range(3):
            a=P[i-1];b=P[i]
            if (a[2]<y)!=(b[2]<y):
                seg.append(a[:2]+(b[:2]-a[:2])*((y-a[2])/(b[2]-a[2])))
        if len(seg)==2 and np.linalg.norm(seg[0]-seg[1])>.005:out.append(seg)
    return out

def footprint(v,f):
    # Project roofs for the paper map. Ignore the underside of high overhangs
    # when intersecting the collision planes in the client.
    xyz=v[f]
    n=np.abs(normal(v,f)[:,2])
    surf=xyz[(n>.018)&(xyz[:,:,2].max(axis=1)>.3),:,:2]
    if not len(surf):return s.Polygon()
    p=s.union_all(s.polygons(surf),grid_size=.1)
    return p.buffer(.23,quad_segs=1).buffer(-.23,quad_segs=1).simplify(.15)

def gated_extrusion(p,height):
    # Include the walls of an OSMap-only block in the detailed triangle
    # stream, so the standard covered-walk cut affects both the visual
    # surface and its pedestrian collision section.
    p=orient(p,1)
    rings=[np.asarray(r.coords)[:-1] for r in (p.exterior,*p.interiors)]
    ring=np.concatenate(rings)
    n=len(ring)
    ends=np.cumsum([len(r) for r in rings],dtype=np.uint32)
    points=np.concatenate([np.column_stack([ring,np.full(n,h)]) for h in [-.15,height]])
    roof=earcut.triangulate_float64(ring,ends).reshape(-1,3)+n
    faces=[]
    start=0
    for end in ends.tolist():
        for i in range(start,end):
            j=i+1 if i+1<end else start
            faces.extend([(i,i+n,j+n),(i,j+n,j)])
        start=end
    return clean(points,np.concatenate([faces,roof]))

def hilda_mansard(v,f):
    # The older drawing is a full-height extrusion of both the inner
    # structure and eave outline. Recover just the roof ring, introduce
    # the wall plate and form the steep slate return below the flat deck.
    roof=v[f]
    polygons=s.polygons(roof[np.min(roof[:,:,2],axis=1)>16,:,:2])
    footprint=s.union_all(polygons[s.area(polygons)>.01]).simplify(.19)
    return mansard(footprint,1.44,10.1,13.85)

def mansard(footprint,inset,eave,ridge):
    low=np.array(orient(footprint,1).exterior.coords[:-1])
    high=np.array(orient(footprint.buffer(-inset,join_style=2),1).exterior.coords[:-1])
    assert low.shape==high.shape
    high=np.roll(high,-np.argmin(np.linalg.norm(high-low[0],axis=1)),axis=0)
    assert np.linalg.norm(high-low,axis=1).max()<inset*2.08
    n=len(low)
    rings=np.concatenate([np.column_stack([p,np.full(n,h)]) for p,h in
                          [(low,-.15),(low,eave),(high,ridge)]])
    lid=earcut.triangulate_float64(high,np.array([n],dtype=np.uint32)).reshape(-1,3)+2*n
    panels=[]
    for k in (0,n):
        for i in range(k,k+n):
            j=k+(i-k+1)%n
            panels.extend([(i,i+n,j+n),(i,j+n,j)])
    return clean(rings,np.concatenate([panels,lid]))

def selection():
    n,w=osm()
    near=extent.buffer(104,quad_segs=2)
    lots={k:(g,t) for k,(g,t) in w.items() if building(g,t) and near.intersects(g)}
    candidates={}; buildings=[]; obstructions=[]; cover=[]; files=[]
    keys=list(lots)
    tree=s.STRtree([g for g,t in lots.values()])
    main=core.buffer(8)
    for k,h,b,v,f in survey_meshes():
        # The Banting Institute is gone. OSM way 1461362158 shows a
        # cleared lot. Do not occlude the east facade of Schwartz Reisman.
        if k==37074:continue
        if k==3847:continue  # Oak House now occupies the former Spadina warehouse.
        center=s.Point(v[:,:2].mean(axis=0))
        if k in (3920,3919) or (k==652 and center.x>0):continue
        # Small houses and peripheral towers use footprint extrusions. Honour
        # their measured heights even though their roof fixtures are omitted.
        region=main.contains(center) or (k in [4105,678,37108,3847,37033,2905,2473,266,36975,1726,650,37068,723,754,2492] and extent.contains(center))
        if k==2473:
            # 89 Chestnut. The podium face in this survey sits flush
            # with the upper floors. Its lower street wall is recessed
            # behind a colonnade, sign canopy and external stairs.
            # The legacy deck at 10.90 also spans the open stairwell.
            # Discard its top face; the inset plinth supplies the roof.
            v,f=masses(v,f,[(2,1,10.94)])
            outline=s.Polygon([(515.20,989.4),(557.55,988.9),
                (558.30,1062.25),(515.95,1062.70)])
            plinth,base=gated_extrusion(outline,10.85)
            v,f=clean(np.concatenate([v,plinth]),np.concatenate([f,base+len(v)]))
        if k==730:
            # 215 Huron's loading apron faces south. The historical
            # survey closes it across the garage; OSM 12872635 and the
            # city ortho agree on the shorter service return.
            v=v.copy()
            v[v[:,1]>230,:2]+=[.09,-12.18]
        if k==758:
            # 4 Bancroft. Robert Brown House survives as the little
            # gabled end of the much larger laboratory. The 3D survey
            # closes its recessed corner loggia with two full walls.
            tri=v[f]
            house=((tri[:,:,0].min(axis=1)>=-368.6)&
                   (tri[:,:,0].max(axis=1)>-368.3)&
                   (tri[:,:,0].max(axis=1)<-359.35)&
                   (tri[:,:,1].min(axis=1)>-13.05)&
                   (tri[:,:,1].max(axis=1)<-3.39))
            outline=s.Polygon([(-368.5,-3.50),(-362.25,-3.45),
                (-362.23,-6.39),(-359.63,-6.37),(-359.6,-12.85),
                (-368.4,-12.95)])
            brown,base=gated_extrusion(outline,8.7)
            v,f=clean(np.concatenate([v,brown]),np.concatenate([f[~house],base+len(v)]))
        if k==3656:
            # Stewart Building. The single extrusion incorrectly makes
            # the low rear service range as tall as the copper turret.
            # Reuse the outer corners and recess the twin entrance.
            walls=s.Polygon([(154.55,325.55),(161.27,325.59),
                (161.27,327.681),(168.81,327.681),(168.81,325.65),
                (169.9,325.65),(169.9,326.1),(172.5,326.1),(173.35,325.45),
                (174.9,325.2),(176.35,325.8),(177.35,327.6),
                (176.75,336.25),(176.5,353.55),(177.95,354.6),(177.8,357.1),
                (176.35,358.65),(174,358.85),(173.1,357.85),(155.55,358.05),
                (155.7,335.6),(153.30,335.55),(153.35,327.7),(154.55,327.7)])
            annex=s.Polygon([(145.9,359.3),(161.95,359.4),(161.95,358.01),
                (167.3,357.944),(167.8,359.3),(167.75,367.25),(145.85,367.15)])
            v,f=gated_extrusion(walls,19.46)
            rear,base=gated_extrusion(annex,5.21)
            v,f=clean(np.concatenate([v,rear]),np.concatenate([f,base+len(v)]))
        if k==37060:
            # MacDonald-Mowat: separate the main house's projecting
            # cornice and mansard from the later flat-roofed rear range.
            v=v.copy()
            v[(v[:,0]<-138.57)&(v[:,2]>9.79),2]=10.05
        if k==37050:
            # Rejoin the measured wall and roof contours of Alumni House.
            # Both are incorrectly extruded full height in the raw mesh.
            plan=[(-125.85,-81.05),(-96.95,-80.85),(-97.10,-62.55),
                  (-100.2,-62.6),(-100.2,-60.1),(-126.,-60.3)]
            v,f=mansard(s.Polygon(plan),2.05,9.20,12.3)
        if k==37049:
            # 65 St George. Keep the south porch recessed: this notch
            # and its return are visible on the 2015 SGS floor plan.
            plan=[(-161.2,-74.3),(-158.95,-74.3),(-158.65,-80.4),
                  (-147.5,-80.4),(-147.5,-78.4),(-136.25,-78.4),
                  (-136.25,-73.45),(-133.9,-73.45),(-132.,-71.84),
                  (-132.,-67.22),(-134.,-65.45),(-139.35,-65.55),
                  (-139.35,-64.45),(-145.45,-64.45),(-145.45,-66.05),
                  (-150.73,-66.05),(-150.73,-69.09),(-155.84,-69.09),
                  (-155.84,-66.95),(-158.45,-66.95),(-158.45,-66.2),
                  (-161.2,-66.2)]
            v,f=gated_extrusion(s.Polygon(plan),7.8)
        if k==3884:
            v,f=hilda_mansard(v,f)
            h=13.85
        if k==3863:
            # Massey College: the survey roof is only 0.45 m above its
            # inferred base. The municipal height is 10 m. Restore the
            # quad from its inner ring and model the hall above separately.
            v,f=gated_extrusion(w[-4323][0].simplify(.45,preserve_topology=True),10)
        if k==37742:
            # University College Union and the rear range. The original
            # survey extends the sloping roofs to ground level and has a
            # duplicate Whitney Hall across the back. Reuse the surveyed
            # corners for a continuous footprint and model the gables,
            # curved bay and open veranda in the close-up pass.
            plan=[(-157.8,-235.6),(-134.2,-235.6),(-134.2,-238.9),
                  (-108.1,-238.9),(-108.1,-218.0),(-134.2,-218.0),
                  (-134.2,-223.6),(-145.9,-223.6),(-145.9,-220.95),
                  (-157.8,-220.95)]
            v,f=gated_extrusion(s.Polygon(plan),7.45)
        if k==4105:
            # The survey fuses the two Spadina houses into one flat
            # school roof. Let the handmade gable and glass wing rise
            # from their own eaves. Keep the taller school to the west.
            v=v.copy()
            cap=(v[:,0]>-535)&(v[:,2]>9.45)
            v[cap,2]=np.where(v[cap,1]>-1082.78,7.55,9.50)
        if k==34714:
            # 123 St George: the height belongs to the ridge. Stop the
            # masonry at the eaves below the modelled gables.
            v=v.copy()
            v[v[:,2]>8.95,2]=8.95
            h=min(8.95,h)
        if k==279:
            # Wilson and Wetmore: this CAD entity includes a 10 m foundation
            # in HEIGHT, unlike adjacent buildings. The survey bottom is
            # 98.809 m vs 108.9 m for the immediate street-level neighbours.
            v=v.copy()
            v[v[:,2]>.1,2]-=10
            h-=10
        if k==679:
            # The source encodes even an open picket rail as an opaque
            # brick box. Keep the Downey House steps and replace just the
            # street side guard with iron balusters on the same alignment.
            tri=v[f]
            lo,hi=tri.min(axis=1),tri.max(axis=1)
            rail=(lo[:,0]<-153.37)&(hi[:,0]<-153.28)&(lo[:,1]>=-408.36)&(hi[:,1]<=-401.88)&(hi[:,2]<2.41)
            v,f=compact(v,f[~rail])
        if k==754:
            v,f=daniels(v,f,masses)
        bounds=s.box(*v[:,:2].min(axis=0),*v[:,:2].max(axis=0))
        possible=tree.query(bounds)
        if len(possible)==0 and not region: continue
        simple=(not region and (len(f)>155 or h<17)) or bounds.area<145
        footprint2d=bounds if simple else footprint(v,f)
        if footprint2d.area<9:continue
        match=0; mat=None; hits=[]
        for j in possible:
            key=keys[j];g,t=lots[key]
            overlap=footprint2d.intersection(g).area
            if overlap<9:continue
            rank=overlap/(.55*footprint2d.area+.45*g.area)
            if rank>match:match=rank;mat=material(t,h,g.area)
            if overlap/g.area>.37 or rank>.47:
                hits.append(key)
                if key not in candidates or candidates[key][0]<rank:candidates[key]=[rank,h]
        if simple or (not hits and not region):continue
        if not hits and (h<4 or footprint2d.area<54):continue
        code=styles.get(k,mat if mat!=None else material({},h,bounds.area))
        for cut in sections(k,v,center):
            u,t=(v,f) if not cut else masses(v,f,cut)
            if not len(t):continue
            if len(u)>=65535:raise ValueError('split model first')
            files.append((k,code,round(h*10),u,t))
            if len(t)<24000:obstructions.extend(segment_pairs(u,t))
        cover.append(footprint2d)
        for key in hits:
            candidates[key]=[9,h]
    # Fill only missing ground footprints. Source material, colour and floor
    # count may be absent on neighbouring houses.
    rng=np.random.default_rng(8954)
    cover_tree=s.STRtree(cover)
    known=[]
    for key,(g,t) in sorted(lots.items(),key=lambda row:-row[1][0].area):
        if key in [23433615,988615299,330718925,10336055,1039490589,8032167,-2032,-14756874,23433608,23433971,403302492,1422926278]: continue
        if g.area>60000: continue
        if key in candidates and candidates[key][0]>=8:continue
        nearby=cover_tree.query(g)
        if len(nearby) and g.intersection(s.union_all([cover[i] for i in nearby])).area>.36*g.area:continue
        levels=number(t.get('building:levels'))
        h=number(t.get('height')) or candidates.get(key,[0,0])[1] or (levels*3.38+1.2 if levels else (7+rng.random()*3 if g.area<250 else 10+rng.random()*7 if g.area<1300 else 20+rng.random()*12))
        code=material(t,h,g.area)
        if key in outside:code,h=outside[key]
        if key==204281828:h=3.184  # One-storey garage at St Basil's.
        if h<1:continue
        simple=g.simplify(.22 if g.area>250 else .32,preserve_topology=True)
        for p in poly(simple):
            if p.area<12:continue
            if any(k.area>=p.area*.86 and k.intersection(p).area>p.area*.76 for k in known[-20:]):continue
            if key==15401950:
                v,f=gated_extrusion(p,14.876)
                files.append((key,STONE,149,v,f))
            else:
                buildings.append([key,code,round(h*10),pack_polygon(orient(p,1))])
            known.append(p)
            for r in (p.exterior,*p.interiors):obstructions.extend(np.stack([np.asarray(r.coords)[:-1],np.asarray(r.coords)[1:]],axis=1))
    return buildings,files,np.asarray(obstructions),cover+known,lots

outside={
    32022573:(BLANK,57.6),317741773:(BLANK,14.76),
    12000960:(GLASS,25.6),22201203:(GLASS,39.7),28516684:(GLASS,28.5),
    1545519650:(SILVER,18.7),1500315033:(MIX,55),58741954:(BLANK,8),
    204343133:(MIX,11.3),20251223:(GLASS,31.5),122198261:(BRICK,14),
    61759776:(BAND,33.3),1383202632:(BRICK,75.05),1504222043:(BRICK,12.5),
    1461363247:(GLASS,58.6),12873582:(GLASS,61.6),34121937:(GLASS,52)
}

def build_mesh(files,path):
    # One header plus six columns of signed 16-bit deltas per model.
    # Absolute world coordinates use a 5 cm grid. No quantisation of the core.
    headers=[];body=[]
    for k,code,h,v,f in files:
        headers.append([k,code,h,len(v),len(f)])
        for a in [np.rint(v*20),f]:
            col=np.asarray(a.T,dtype='<i2')
            col[:,1:]=np.diff(col,axis=1)
            body.append(col.tobytes())
    header=json.dumps(headers,separators=(',',':')).encode('ascii')
    header+=b' '*(len(header)%2)
    path.write_bytes(zlib.compress(struct.pack('<I',len(header))+header+b''.join(body),9))

def models():
    target=CACHE/'pieces22.pkl'
    if not target.exists():target.write_bytes(pickle.dumps(selection()))
    return pickle.loads(target.read_bytes())
if __name__=='__main__':
    b,files,w,cover,lots=models()
    print('buildings',len(b),'surveys',len(files),'walls',len(w),'cover',len(cover),'lots',len(lots),'triangles',sum(len(t) for k,c,h,v,t in files))
    build_mesh(files,CACHE/'blocks.bin')
    print('bytes',(CACHE/'blocks.bin').stat().st_size)


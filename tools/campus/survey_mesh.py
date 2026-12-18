"""Retain measured rooflines, courtyards and stepped volumes. Remove foundations,
internal coplanar duplicates and details too small to resolve from an adjacent path.
The interchange coordinates in this module are (east, south, height), in metres.
"""
from inputs import *
import mapbox_earcut as earcut


# Draw the city in the game’s original coordinate system. Include Bloor, the
# Annex study centres, and the walk south from College to Dentistry/Chestnut.
extent=s.Polygon([(-676,-1160),(-389,-1160),(-217,-901),(921,-901),(921,508),
                  (744,660),(744,1112),(-17,1112),(-174,512),(-676,512)])
core=s.box(-512,-717,570,303)
extra=s.union_all([s.box(-605,-1130,-494,-1040),s.box(195,706,606,1097),s.box(-230,-856,125,-720),
                   s.box(-558,12,-405,180),s.box(-5,309,196,448)])
def normal(v,f):
    a,b,c=v[f.T]
    return np.cross(b-a,c-a)

def clean(v,f,precision=.05):
    """Share vertices. Most source walls are supplied twice, sometimes four times."""
    v=np.rint(v/precision).astype(np.int32)
    v,inv=np.unique(v,axis=0,return_inverse=True)
    f=inv.reshape(-1)[f]
    f=f[np.unique(np.sort(f,axis=1),axis=0,return_index=True)[1]]
    v=v*precision
    f=f[np.linalg.norm(normal(v,f),axis=1)>.009]
    return compact(v,f)

def compact(v,f):
    used,index=np.unique(f,return_inverse=True)
    return np.ascontiguousarray(v[used]),np.ascontiguousarray(index.reshape(-1,3),np.int32)

def triangulate(g):
    rings=s.get_parts(g)
    pts,idx=s.get_coordinates(rings,include_z=True,return_index=True)
    lens=np.bincount(idx)
    starts=np.cumsum(lens)-lens
    tri=[starts[lens==4,None]+np.arange(3)]
    quads=starts[lens==5]
    if len(quads):
        tri.extend([quads[:,None]+[0,1,2],quads[:,None]+[0,2,3]])
    for p in np.flatnonzero(lens>5):
        start=starts[p]
        ring=pts[start:start+lens[p]]
        # Project onto the plane with the greatest signed area, including walls.
        r=ring-ring[0]
        a=np.abs(np.cross(r[:-1],r[1:]).sum(axis=0))
        if a.max()<.0001:continue
        plane=np.ascontiguousarray(np.delete(ring,a.argmax(),axis=1))
        cuts=np.cumsum(s.get_num_coordinates(s.get_rings(rings[p])),dtype=np.uint32)
        tri.append(earcut.triangulate_float64(plane,cuts).reshape(-1,3)+start)
    return pts,np.concatenate(tri,axis=0)

def base_level(k,h,pts):
    zs=pts[:,2]
    bottom=zs.min()
    delta=zs.max()-h-bottom
    if 9.85<delta<10.15: return bottom+10
    if abs(delta)<.35: return bottom
    # Most CAD exports add a 10m skirt. An isolated spire can be higher than
    # the height attribute of the rest of the block.
    zs,ns=np.unique(np.round(zs-bottom,1),return_counts=True)
    if ns[zs==10].sum()>max(8,.16*ns[0]) and zs.max()>13:return bottom+10
    if 0<delta<11 and ns[zs<delta+.2].sum()<ns.sum()*.19: return bottom+delta
    return bottom

def geometry(k,h,g,high):
    v,f=triangulate(g)
    base=base_level(k,h,v)
    v[:,2]-=base
    # Clamp the skirt below the walk. Do not pull a bridge down to the pavement.
    v[v[:,2]<.021,2]=-.15
    f=f[v[f,2].max(axis=1)>.09]
    if len(f)==0: return
    v,f=clean(v,f,.05 if high else .1)
    # Flat CAD blocks can contain walls hidden inside other blocks. Cull uses
    # sky and street level rays, never a simple bounding box over the courtyard.
    if len(f)>320: v,f=exterior(v,f)
    if not len(f): return
    # Keep the visible shell intact. Collapsing vertices on thin stone arches
    # or concave limestone bays tore holes through the legislative building.
    return v,f,base

def exterior(v,f):
    from embreex import rtcore_scene
    from embreex.mesh_construction import TriangleMesh
    scene=rtcore_scene.EmbreeScene()
    tm=TriangleMesh(scene,np.ascontiguousarray(v,np.float32),np.ascontiguousarray(f,np.int32))
    visible=np.zeros(len(f),bool)
    tri=v[f]
    center=tri.mean(axis=1)
    n=normal(v,f)
    length=np.linalg.norm(n,axis=1)
    n/=length[:,None]
    # Visibility from each side, independent of the source ring's winding.
    for i in range(4):
        tests=np.flatnonzero(~visible)
        if not len(tests):break
        target=center[tests] if i==0 else .19*center[tests]+.81*tri[tests,i-1,:]
        # Also see into small courtyards and below canopies.
        for side in (-1,1):
            direction=(n[tests]*side).astype('f')
            if i in (1,3): direction[:,2]+=.57 if i==1 else -.38
            orig=(target+.03*direction).astype('f')
            hit=scene.run(orig,direction,query='DISTANCE')
            visible[tests[hit>2.1]]=True
    return compact(v,f[visible])

def survey_meshes():
    target=CACHE/'landmarksRT.pkl'
    if not target.exists():
        smaller=extent.buffer(70)
        large=core.buffer(12)
        data=[]
        for i,(k,h,g) in enumerate(faces()):
            b=s.box(*g.bounds)
            if not smaller.intersects(b) or h<2: continue
            high=large.intersects(b) or extra.intersects(b)
            if not high and (len(g.geoms)>1800 or b.area<320): continue
            if (k in [647,1744,1745,680,1695,2286,2496,2643,2497,2424,3155,2448,2642,2219,658,676,700,733,693,2490,1743] or len(g.geoms)>26000) and k!=673:continue
            if k in [2237,2935,2214,653,2494,2503,757]: continue
            if b.area<17: continue
            geom=geometry(k,h,g,high)
            if geom is None: continue
            v,f,base=geom
            if len(f):data.append((k,h,base,v,f))
            if i%125==0:print('block',i,'saved',len(data),flush=True)
        target.write_bytes(pickle.dumps(data))
    return pickle.loads(target.read_bytes())

if __name__=='__main__':
    meshes=survey_meshes()
    print(len(meshes),'sites',sum(len(v) for k,h,b,v,f in meshes),'points',sum(len(f) for k,h,b,v,f in meshes),'triangles')
    for k,h,b,v,f in meshes:
        if k in [652,673,724,699,2486,720,754,697,1725,723,674,726,751]:
            print(k,len(v),len(f),round(b,2),round(v[:,2].max(),1),h)


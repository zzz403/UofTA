"""Align isolated street assets beside the traversed centre lines.
Only runs during map production. All output stays in integer decimetres.
"""
import math
from collections import defaultdict,Counter
import numpy as np
import shapely as s

def clear_walks(groups,walks,field,verges,paved,buildings,exclude):
    lines=list(walks)+[s.LineString(p) for p in [
        [(576.1,-283.79),(592.23,-282.76),(597.76,-282.85),(610.47,-283.04),(628.4,-283.06)],
        [(450.36,-300.11),(468.18,-300.29),(480.94,-300.58)],
        [(551.82,-329.52),(550.71,-343.8)],
        [(-169.1,-399.215),(-143.36,-399.1)],
        [(-115,-135.11),(-186,-135.11)],
        [(-441,4.94),(-352.4,5.39),(-334.51,5.52),(-320,5.52)],
    ]]
    paths=s.STRtree(lines)
    occupied=defaultdict(list)
    changed=Counter()
    # A bench's centre is a point, its long seat can still cut across a path.
    # Keep its original orientation and account for the projected half-width.
    extent={'benches':(.825,.24),'racks':(.67,.295),'guides':(.41,.105),
            'shelters':(1.675,.688),'bins':(.39,.39)}
    def radius(name,row,nx=None,nz=None):
        if name=='trees':return row[2]*.00185
        if name not in extent:return .132 if name=='signals' else .093
        w,d=extent[name]
        if nx is None or w==d:return w
        a=math.radians(row[2])
        return w*abs(math.cos(a)*nx-math.sin(a)*nz)+d*abs(math.sin(a)*nx+math.cos(a)*nz)
    def tile(x,z):return math.floor(x/4),math.floor(z/4)
    def reserve(row,r):
        x,z=row[:2]
        occupied[tile(x*.1,z*.1)].append((row,r))
    def overlaps(x,z,r,row):
        i,j=tile(x,z)
        return any(other is not row and (x-other[0]*.1)**2+(z-other[1]*.1)**2<(r+v+.26)**2
            for k in range(i-1,i+2) for m in range(j-1,j+2) for other,v in occupied[k,m])
    for key,rows in groups.items():
        for row in rows:reserve(row,radius(key,row))

    for key,rows in groups.items():
        if not rows:continue
        pts=s.points(np.asarray([row[:2] for row in rows])*.1)
        indices,distances=paths.query_nearest(pts,return_distance=True,all_matches=False)
        for (i,j),dist in zip(indices.T,distances):
            if dist>2.3:continue
            p,line,row=pts[i],lines[j],rows[i]
            x,z=p.x,p.y
            # Central campus and stepped forecourts have fitted details.
            if -119<x<120 and -115<z<123 or -228<x<-189 and -178<z<-119:continue
            if -169<x<-144 and 162<z<202 or -232<x<-182 and -369<z<-341:continue
            if -206<x<-196 and -179<z<-113:continue
            u=line.project(p)
            a=line.interpolate(max(0,u-.11))
            b=line.interpolate(u+.11)
            l=a.distance(b)
            if l<.01:continue
            nx,nz=(b.y-a.y)/l,(a.x-b.x)/l
            r=radius(key,row,nx,nz)
            if dist>=r+.412:continue
            q=line.interpolate(u)
            if (x-q.x)*nx+(z-q.y)*nz<0:nx,nz=-nx,-nz
            best=None
            for sign in (1,-1):
                for d in (r+.61,r+.982,r+1.343):
                    for t in (0,-.72,.72):
                        X=round(10*(q.x+nx*sign*d+t*nz))
                        Z=round(10*(q.y+nz*sign*d-t*nx))
                        move=math.hypot(.1*X-x,.1*Z-z)
                        if move>2.15:continue
                        a=s.Point(X*.1,Z*.1)
                        score=move+(.18 if sign<0 else 0)
                        if key=='trees' and paved.contains(a):score+=.485
                        if best and score>=best[0]:continue
                        if verges.contains(a) or buildings.contains(a) or field.contains(a) or exclude.contains(a):continue
                        if overlaps(a.x,a.y,r,row):continue
                        if paths.query(a,predicate='dwithin',distance=r+.458).size:continue
                        best=score,X,Z
            if best is None:continue
            row[:2]=best[1:]
            reserve(row,radius(key,row))
            changed[key]+=1
    print('Shifted off walkway centre lines:',dict(changed),flush=True)

def align_entrances(groups):
    """Move furniture to the sides of the reconstructed portals and bridges.

    Apply in the asset build so walkability, visible shadows, the atlas and
    the skyline texture all use the same positions. Values are decimetres.
    """
    # First records usually come from a tree survey or the street inventory.
    # The little rectangles in the pool garden are trellises instead of trees.
    remove={(-4821,2547),(-4820,2606),(-4824,2661),(-4823,2718),(-4625,2886)}
    trees=groups['trees']
    trees[:]=[row for row in trees if tuple(row[:2]) not in remove and not (
        -262<=row[0]<=-169 and -3894<row[1]<-3752)]
    # Clear the music bridge, classroom stairs, arcade and Whitney passage.
    pins={
        (-569,-4861):(-569,-4897), (-599,-4900):(-599,-4941),
        (-367,-4899):(-416,-4868,61), (-407,-4549):(-407,-4582,84),
        (-3685,1):(-3707,1,69), (-1670,-6471):(-1670,-6501,86),
        (-1621,-6413):(-1621,-6383,118),
        (-286,-4411):(-286,-4398), (15,-4406):(15,-4396),
        (-422,-4725):(-422,-4698,69), (735,-1378):(663,-1371,57),
        (5334,2950):(5363,2953), (-2969,2233):(-2836,2243),
        (1771,1264):(1768,1218,134), (-1256,2415):(-1194,2427,110),
        (1675,-4883):(1675,-4852), (1501,2804):(1451,2798),
        (1610,2838):(1636,2838), (-4117,895):(-4134,895,58),
        (-4472,303):(-4477,307,79), (3955,2961):(3955,3027,66),
        (-1671,-2758):(-1671,-2828), (-1717,-2758):(-1717,-2722)
    }
    for row in trees:
        x,z=row[:2]
        if -587<=x<=-570 and -6690<=z<=-5960:
            row[2]=min(row[2],54+abs(z)%21)
        target=pins.get((x,z))
        if target:
            row[:len(target)]=target
    # Young trees in the Social Work and McCaul Street planters.
    xy={tuple(r[:2]) for r in trees}
    for x,z,h in [(18,-7328,45),(64,-7328,44),(652,3666,81),(700,3665,74),
                  (809,3666,78),(881,3666,73),(930,3665,68)]:
        if (x,z) not in xy:
            trees.append([x,z,h,0])
    moves={
        'racks': {(2413,8126):(2401,8126),(2412,8164):(2401,8164),
                  (1424,2561):(1375,2541),(820,3242):(771,3242),
                  (571,3993):(540,4035)},
        'lamps': {(3518,-5904):(3485,-5944),(-2028,-3495):(-2028,-3521)},
        'signals': {(-5121,-4872):(-5121,-4857)},
    }
    for key,points in moves.items():
        for row in groups[key]:
            if tuple(row[:2]) in points:
                row[:2]=points[tuple(row[:2])]
    for r in groups['racks']:
        if r[0] in (3999,4037,4143,4170,4199) and 2969<=r[1]<=2979:
            r[1]=3016
    for r in groups['benches']:
        x,z=r[:2]
        if 453<=x<459 and -1861<z<-1804:
            r[0],r[2]=417,-90
        if -1470<x<-900 and abs(z+1350)<21:
            r[1]=-1399 if z<-1350 else -1301
    for r in groups['bins']:
        if -2060<r[0]<-2040 and -1770<r[1]<-1190:
            r[0]=-1961
    for r in groups['lamps']:
        if -1930<r[0]<-1910 and -1780<r[1]<-1190:
            r[2]=0


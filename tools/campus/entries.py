"""Associate a mapped outdoor entrance with the orientation of the nearest wall."""
from models import *

def prepare_entries(entries,sites):
    keys=list(sites)
    polygons=[p for p,t in sites.values()]
    tree=s.STRtree(polygons)
    out=[]
    for x,z,main in entries:
        p=s.Point(x*.1,z*.1)
        best=None
        for index in tree.query(p.buffer(2.75)):
            g,t=sites[keys[index]]
            distance=g.boundary.distance(p)
            if distance>2.75:continue
            for face in poly(g):
                for edge in (face.exterior,*face.interiors):
                    if edge.distance(p)>2.75:continue
                    ring=s.LineString(edge.coords)
                    station=ring.project(p)
                    a,b=[ring.interpolate((station+v)%ring.length) for v in (-.74,.74)]
                    angle=math.atan2(a.y-b.y,b.x-a.x)
                    loc=ring.interpolate(station)
                    probe=s.Point(loc.x+math.sin(angle)*.48,loc.y+math.cos(angle)*.48)
                    if g.contains(probe):angle+=math.pi
                    name=t.get('name:en',t.get('name','')).split(';')[0]
                    addr=t.get('addr:housenumber','')
                    score=edge.distance(p)*4+(.17 if not name else 0)-min(.2,g.area*.0001)
                    if not best or score<best[0]:
                        best=(score,round(math.degrees(angle))%360,name if len(name)<70 else '',addr[:7])
        if best:
            _,angle,name,addr=best
            out.append([x,z,main,angle,name,addr])
    return out


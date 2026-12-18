"""Import public exteriors only. Local axes are the original game's metre grid."""
from pathlib import Path
import os, pickle
from xml.etree import ElementTree as ET
import shapely as s
from shapely.ops import polygonize
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
CACHE=Path(os.environ.get('CAMPUS', '.')).resolve()
def local(lon,lat):
    a=(lon+79.3951709)*80610
    b=(43.6617582-lat)*111111
    return .958*a-.287*b,.958*b+.287*a

def poly(g):
    if g.is_empty: return
    if g.geom_type=='Polygon':
        yield g
    elif hasattr(g,'geoms'):
        for h in g.geoms: yield from poly(h)

def osm():
    name=CACHE/'osm.pkl'
    if name.exists(): return pickle.loads(name.read_bytes())
    n,w,r={},{},{}
    for f in sorted(CACHE.glob('data*.osm')):
        tree=ET.parse(f).getroot()
        for row in tree:
            tags={t.get('k'):t.get('v') for t in row.iterfind('tag')}
            if row.tag=='node':
                n[int(row.get('id'))]=(local(float(row.get('lon')),float(row.get('lat'))),tags)
            elif row.tag=='way':
                w[int(row.get('id'))]=([int(t.get('ref')) for t in row.iterfind('nd')],tags)
            elif row.tag=='relation' and tags.get('type')=='multipolygon':
                r[-int(row.get('id'))]=([(int(t.get('ref')),t.get('role')) for t in row.iterfind('member') if t.get('type')=='way'],tags)
    features={}
    for k,(ns,tags) in w.items():
        if len(ns)<2: continue
        p=[n[i][0] for i in ns]
        closed=len(p)>3 and ns[0]==ns[-1]
        if closed and (not tags.get('highway') or tags.get('area')=='yes' or tags.get('building')):
            geom=s.Polygon(p)
            if not geom.is_valid: geom=geom.buffer(0)
        else: geom=s.LineString(p)
        features[k]=geom,tags
    for k,(members,tags) in r.items():
        def surface(inner):
            lines=[]
            for i,role in members:
                if (role=='inner')!=inner or i not in w: continue
                lines.append(s.LineString([n[j][0] for j in w[i][0]]))
            return s.union_all(list(polygonize(lines)))
        g=surface(False)
        if g.is_empty: continue
        g=g.difference(surface(True))
        if g.area>0: features[k]=g,tags
    nodes={k:(s.Point(p),tags) for k,(p,tags) in n.items() if tags}
    name.write_bytes(pickle.dumps((nodes,features)))
    return nodes,features

def faces():
    """Stream 3D faces one site at a time, from the optional cache outside the repo."""
    name=CACHE/'survey3d.pkl'
    if not name.exists():
        from gdal_tiles import read_tiles
        tmp=name.with_suffix('.tmp')
        with tmp.open('wb') as f:
            for k,h,mesh in read_tiles(): pickle.dump((k,h,mesh),f,protocol=5)
        tmp.rename(name)
    with name.open('rb') as f:
        while True:
            try: k,h,b=pickle.load(f)
            except EOFError: break
            yield k,h,s.from_wkb(b)

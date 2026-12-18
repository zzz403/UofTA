"""Toronto Open Data topographic polygons and street furniture. Work in metres."""
from inputs import *
import pyogrio as geo

def getgeo(layer):
    file = CACHE / (layer + '.pkl')
    if file.exists():
        return pickle.loads(file.read_bytes())
    info = geo.read_dataframe(CACHE / (layer + ('.zip' if layer == 'treepts' else '.gpkg')),
                             bbox=(-79.410,43.648,-79.377,43.676))
    raw = info.geometry.to_numpy()
    info.geometry = s.transform(s.force_2d(raw), lambda p:np.stack(local(p[:,0],p[:,1]),1))
    info.set_crs(None,allow_override=True,inplace=True)
    file.write_bytes(pickle.dumps(info))
    return info

def region(layer,bounds,types=()):
    collection = getgeo(layer)
    if types:
        collection=collection[collection.SUBTYPE_DESC.isin(types)]
    source=collection.geometry.to_numpy()
    sub=source[s.intersects(source,bounds)]
    return s.union_all(s.intersection(s.make_valid(sub),bounds),grid_size=.035).buffer(0).simplify(.061)

def furniture(layer,area):
    for row in getgeo(layer).itertuples():
        pos=row.geometry.centroid
        if area.contains(pos):
            yield pos,row


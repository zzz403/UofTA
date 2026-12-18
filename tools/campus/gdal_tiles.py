"""Minimal GDAL reader for the city's zipped FileGDB multipatches (TIN Z)."""
from ctypes import c_void_p as P, c_char_p as S, c_int as I, c_double as D, CDLL, byref, create_string_buffer
from ctypes.util import find_library
from inputs import *
import pyogrio
path=os.environ.get('LIBGDAL') or next(iter(Path(pyogrio.__file__).parent.glob('.dylibs/libgdal*.dylib')),find_library("gdal"))
dll=CDLL(str(path))
def api(n,R,*T):
    f=getattr(dll,n)
    f.restype=R; f.argtypes=T
    return f
api('GDALAllRegister',None)()
db=api('GDALOpenEx',P,S,I,P,P,P)(os.fsencode(next(CACHE.rglob("3DMassingMultipatch_2026_WGS84.gdb"))),4,None,None,None)
layers=[api("GDALDatasetGetLayer",P,P,I)(db,i) for i in range(api('GDALDatasetGetLayerCount',I,P)(db))]
layername=api('OGR_L_GetName',S,P)
reset=api('OGR_L_ResetReading',None,P)
where=api('OGR_L_SetSpatialFilterRect',None,P,D,D,D,D)
nextrow=api('OGR_L_GetNextFeature',P,P)
fieldCount=api('OGR_F_GetFieldCount',I,P)
fieldDef=api('OGR_F_GetFieldDefnRef',P,P,I)
fieldName=api('OGR_Fld_GetNameRef',S,P)
value=api('OGR_F_GetFieldAsString',S,P,I)
getgeom=api('OGR_F_GetGeometryRef',P,P)
getwkt=api('OGR_G_ExportToIsoWkt',I,P,P)
destroy=api('OGR_F_Destroy',None,P)
free=api('VSIFree',None,P)

def asText(g):
    v=S()
    if getwkt(g,byref(v)): raise ValueError("Invalid geometry")
    result=v.value.decode()
    free(v)
    return result
if __name__=='__main__':
    print(len(layers))
    for l in layers:
        if '50H' not in layername(l).decode().upper():continue
        f=nextrow(l)
        print(layername(l), [(fieldName(fieldDef(f,i)).decode(),value(f,i).decode()) for i in range(fieldCount(f))])
        print(asText(getgeom(f))[:205])
        destroy(f)

clone=api('OGR_G_Clone',P,P)
force=api('OGR_G_ForceToMultiPolygon',P,P)
wkbsize=api('OGR_G_WkbSize',I,P)
getwkb=api('OGR_G_ExportToIsoWkb',I,P,I,P)
freeG=api("OGR_G_DestroyGeometry",None,P)
def read_wkb(g):
    multi=force(clone(g))
    data=create_string_buffer(wkbsize(multi))
    getwkb(multi,1,data)
    freeG(multi)
    return data.raw

def read_tiles():
    """Reproject the measured faces, retaining their absolute heights for section cuts."""
    import pyproj
    tr=pyproj.Transformer.from_crs(4326,3857,always_xy=True)
    def convert(x,y,z):
        return *local(*tr.transform(x,y,direction='INVERSE')),z
    for l in layers:
        if not any(tile in layername(l).decode().upper() for tile in ['50H','51H','50J','51J']): continue
        where(l,*tr.transform(-79.4093,43.651),*tr.transform(-79.380,43.674))
        while f:=nextrow(l):
            k=int(value(f,0) or 0); h=float(value(f,2) or 0)
            mesh=read_wkb(getgeom(f))
            destroy(f)
            if not mesh: continue
            p=s.from_wkb(mesh,on_invalid='ignore')
            if p is None or p.is_empty: continue
            g=s.transform(p,convert,include_z=True,interleaved=False)
            x0,z0,x1,z1=g.bounds
            if x1<-820 or x0>1110 or z0>1280 or z1<-1300: continue
            if (x0>895 or x1<-295) and z0>707 or (x0>-99 or x1<-825) and z1<-1050:continue
            yield k,h,s.to_wkb(g)

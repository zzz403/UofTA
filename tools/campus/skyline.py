"""Compact two-channel horizon map in the game's metre axes.
One metre per sample, interleaved solid height (m) and foliage (dm).
No colour photographs or rendered views are included.
"""
from models import *
import cv2

WIDTH, HEIGHT = 1792, 2432
OFFSET = np.array([784, 1232],float)
def skyline(info, files, path):
    solid=np.zeros((HEIGHT,WIDTH),np.uint8)
    tree=np.zeros_like(solid)
    def loops(geo):
        return [np.rint(np.asarray(r).reshape(-1,2)*.1+OFFSET).astype('i') for r in geo]
    # The quad is hand modelled. Retain its mapped external outline.
    for rings in info['buildings']:
        cv2.fillPoly(solid,loops(rings),12)
    mars=False
    for k,_,h,rings in info['blocks']:
        if k==110121058:h=35
        if k in (232841977,-13233060):
            mars=True
            continue
        cv2.fillPoly(solid,loops(rings),int(min(255,max(2,round(h*.1)))))
    # MaRS's lower atrium and 1913 entrance are not an 82 m tower.
    # Preserve the gaps between wings in distant occlusion and reflections.
    if mars:
        def volume(h,p):
            cv2.fillPoly(solid,[np.rint(np.array(p)+OFFSET).astype('i')],h)
        volume(19,[(368,341),(368,373.7),(407,373.3),(407,366),(518,366),(518,341)])
        volume(19,[(457.08,380.06),(457.14,404.3),(518.25,402.8),(518.21,379.8)])
        volume(41,[(407,366),(407,411),(463,410.64),(457,366)])
        volume(77,[(518,341.5),(518.2,425.3),(547.9,422.3),(549.4,341.1)])
        volume(104,[(338,341),(339,425),(398,424),(398,374),(368,374),(368,341)])
        cv2.circle(solid,tuple((OFFSET+[443,347]).astype(int)),3,33,-1)
    caps=[]
    for k,style,h,p,f in files:
        face=p[f]
        ok=(np.abs(normal(p,f)[:,2])>.1)&(face[:,:,2].min(axis=1)>1.)
        roof=face[ok]
        caps.extend(zip(np.rint(roof[:,:,2].mean(axis=1)).astype(int),
                       np.rint(roof[:,:,:2]+OFFSET).astype('i')))
    caps.sort(key=lambda c:c[0])
    for y,face in caps:
        cv2.fillConvexPoly(solid,face,int(min(255,y)))
    for x,z,h,kind in sorted(info['trees'],key=lambda p:p[2]):
        radius=max(1,round(h*(.017 if kind==2 else .024)))
        point=(round(x*.1)+784,round(z*.1)+1232)
        for r in range(radius,0,-1):
            cv2.circle(tree,point,r,int(min(255,h*(1.-.31*(r-1)/radius))),-1)
    values=np.stack((solid,tree),axis=2)
    path.write_bytes(zlib.compress(values.tobytes(),9))
    print('Horizon field:',path.stat().st_size)

if __name__=='__main__':
    assets=ROOT/'assets'
    info=json.loads(zlib.decompress((assets/'streets.bin').read_bytes()))
    skyline(info,models()[1],assets/'skyline.bin')

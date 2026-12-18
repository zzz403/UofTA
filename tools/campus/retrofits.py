"""Replace obsolete additions while retaining the surveyed heritage roofs.
All faces use the (X, Z, height) convention of survey_mesh.
"""
import numpy as np
from survey_mesh import clean


def daniels(v,f,clip):
    # One Spadina. The underlying massing still has the two low service
    # wings and the open gap before the Daniels addition. Keep the old
    # south range, chapel and side gables. The new glass wall is continuous
    # across the northern face. The east entrance sits under a projecting fin.
    v,f=clip(v,f,[(1,1,90.9)])
    faces=[]
    def strip(a,b,c,d):
        faces.extend([(a,b,c),(a,c,d)])
    def wall(a,b,base=-.15):
        strip((*a[:2],base),(*b[:2],base),b,a)

    west,east,north=-523.,-466.7,66.75
    # Concave north parapet with the three pairs of folded roof planes set
    # back behind it. Glass, folded zinc and steel fins are detailed in JS.
    ribs=[]
    for j in range(7):
        x=west+(east-west)*j/6
        edge=16.65+1.875*((j-3)/3)**2
        peak=21.95 if j%2==0 else 17.35
        ribs.append([(x,north,edge),(x,70.,edge),(x,77.8,peak),
                     (x,85.95,peak+.5),(x,91.85,16.95 if j%2==0 else 14.3)])
    for left,right in zip(ribs,ribs[1:]):
        wall(right[0],left[0])
        wall(left[-1],right[-1])
        for i in range(4):strip(left[i],right[i],right[i+1],left[i+1])
    for end in (ribs[0],ribs[-1]):
        for a,b in zip(end,end[1:]):wall(a,b)
    # Lower central hall connecting the old and new wings.
    quad=[(-511.,91.4,9.1),(-511.,111.,9.1),(-481.,111.,9.1),(-481.,91.4,9.1)]
    strip(*quad)
    for i in range(4):wall(quad[i-1],quad[i])
    # Projecting glass corner. The entrance remains open below the cantilever.
    a,b,c=(east,76.85,20.2),(-460.65,86.18,18.3),(east,87.85,16.83)
    for x,y in ((a,b),(b,c)):wall(x,y,5.12)
    faces.extend([(a,b,c),tuple((*p[:2],5.12) for p in (a,b,c))])
    extra=np.asarray(faces)
    joined=np.concatenate((v[f],extra)).reshape(-1,3)
    return clean(joined,np.arange(len(joined)).reshape(-1,3))


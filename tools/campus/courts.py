"""Paving found inside the campus quads; all distances in local metres."""
import math
import numpy as np
import shapely as s

# Decimetres, same record type as the inventory rows in streets.bin.
# Existing mature trees in the two circular openings in Trinity's parterre.
quad_trees = [(705,-3913,148,0),(822,-3928,87,0)]


def trinity():
    # The central rectangle measures about 28 x 35 m. Individual bays
    # use the grass cut-outs of the pedestrian polygon as control points.
    # Round and diagonal tracery are simplified from landscape photographs.
    angle=.0107
    def at(x,z):
        return (73.432+math.cos(angle)*x-math.sin(angle)*z,
                -400.797+math.sin(angle)*x+math.cos(angle)*z)
    def rect(x,z,w,d):
        return s.Polygon([at(x+i*w*.5,z+j*d*.5) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))])
    entire=rect(0,0,29.14,35.94)
    grass=[]
    fine=[]
    for i in range(4):
        for j in range(5):
            x,z=(i-1.5)*7.063,(j-2)*6.957
            grass.append(rect(x,z,5.464,5.438))
            if (i+2*j)%3==1:
                # The reverse curvature at the corners is a different
                # motif to the four linked loops in adjacent panels.
                for a in range(4):
                    phi=a*math.pi*.5
                    fine.append(s.LineString([at(x+3.1*math.cos(phi+t),z+3.1*math.sin(phi+t)) for t in np.linspace(.447,1.126,9)]))
            else:
                for a in range(4):
                    phi=(a+.5)*math.pi*.5
                    pts=[]
                    for t in np.linspace(0,math.tau,22):
                        u=1.618+1.519*math.cos(t)
                        v=.853*math.sin(t)*(.937+.172*math.cos(t))
                        pts.append(at(x+u*math.cos(phi)-v*math.sin(phi),z+u*math.sin(phi)+v*math.cos(phi)))
                    fine.append(s.LineString(pts))
    lawn=s.union_all(grass)
    ribbons=s.union_all([l.buffer(.119,quad_segs=2) for l in fine])
    paving=entire.difference(lawn).union(ribbons.intersection(lawn)).buffer(0)
    for x,z,h,_ in quad_trees:
        point=s.Point(.1*x,.1*z)
        circle=point.buffer(4.15 if h>100 else 3.84,quad_segs=15)
        paving=paving.difference(circle).union(circle.difference(circle.buffer(-.412)))
    return entire,paving


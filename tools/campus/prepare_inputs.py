"""Prepare local regeneration inputs. Uses a regional OSM extract supplied by the builder."""
from pathlib import Path
import os
import subprocess
import argparse
import json
import zipfile
from fetch_topo import dest, fetch, load, packages

# A little beyond every edge of the walk so that buildings and ways
# crossing the perimeter can be reconstructed with complete node lists.
WINDOWS=[
  (-79.4061,43.6549,-79.394,43.6635),(-79.4061,43.6635,-79.394,43.6719),
  (-79.394,43.6549,-79.3816,43.6635),(-79.394,43.6635,-79.3816,43.6719),
  (-79.409,43.6648,-79.4061,43.6727),(-79.4,43.6518,-79.391,43.6549),
  (-79.391,43.6518,-79.381,43.6549),(-79.394,43.6719,-79.381,43.6736)]

def extract(path):
    # One complete-ways extract avoids downloading map tiles during a build.
    bounds=','.join(str(f(p[i] for p in WINDOWS)) for i,f in enumerate([min,min,max,max]))
    target=dest/'data.osm'
    if target.exists():return
    if any(dest.glob('data*.osm')):raise ValueError('Use a fresh CAMPUS directory for a new extract')
    tmp=dest/'extract.part.osm'
    subprocess.run(['osmium','extract','-s','complete_ways','-b',bounds,'-o',str(tmp),str(path)],check=True)
    tmp.replace(target)

def massing():
    name='3DMassingMultipatch_2026_WGS84'
    if next(dest.rglob(name+'.gdb'),None):return
    meta=dest/'3d-massing.json'
    if not fetch('https://ckan0.cf.opendata.inter.prod-toronto.ca/api/3/action/package_show?id=3d-massing',meta):
        raise OSError('Cannot read city catalogue')
    data=json.loads(meta.read_bytes())['result']
    if 'open-government-licence-toronto' not in [data.get('license_id'),data.get('license_title')]:
        raise ValueError('Review updated licensing before regenerating')
    src=next(r['url'] for r in data['resources'] if r['name']==name+'.zip')
    archive=dest/(name+'.zip')
    if not fetch(src,archive):raise OSError('3D Massing download failed')
    with zipfile.ZipFile(archive) as z:
        for member in z.namelist():
            if (name+'.gdb') in Path(member).parts:
                z.extract(member,dest)
    if not next(dest.rglob(name+'.gdb'),None):raise ValueError('Expected FileGDB not present')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('region',type=Path,help='Regional OSM PBF including Toronto')
    args=parser.parse_args()
    if 'CAMPUS' not in os.environ:parser.error('Set CAMPUS to a separate, trusted build directory')
    dest.mkdir(parents=True,exist_ok=True)
    extract(args.region)
    massing()
    for key,package in packages.items():
        load(package,key)
        target=dest/(key+('.zip' if key=='treepts' else '.gpkg'))
        if not target.is_file():raise ValueError('Missing '+target.name)


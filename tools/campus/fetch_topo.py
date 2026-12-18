"""One-time local download from the Toronto Open Data catalogue."""
from pathlib import Path
import json, subprocess,os
dest=Path(os.environ.get("CAMPUS","."))
packages={
 "road":"topographic-mapping-edge-of-road","pavement":"topographic-mapping-physical-area-of-sidewalks",
 "stops":"street-furniture-transit-shelter","cans":"street-furniture-litter-receptacle",
 "trees":"street-tree-data","park":"topographic-mapping-physical-area-of-parking-lots",
 "treepts":"topographic-mapping-physical-location-of-trees","poles":"topographic-mapping-poles",
 "benches":"street-furniture-bench","stands":"street-furniture-bicycle-parking",
 "guideposts":"street-furniture-information-pillar-wayfinding-structure",
}
def fetch(url,path):
    if path.is_file():return True
    print('get',path.name,flush=True)
    tmp=path.with_suffix('.part')
    if subprocess.call(['curl','--location','-fsSL','--max-time','200','--retry','2',url,'-o',str(tmp)]):return False
    tmp.replace(path)
    return True
def load(package,out):
    meta=dest/(package+'.json')
    if not fetch("https://ckan0.cf.opendata.inter.prod-toronto.ca/api/3/action/package_show?id="+package,meta):return
    d=json.loads(meta.read_bytes())["result"]
    if 'open-government-licence-toronto' not in (d.get('license_id'),d.get('license_title')):
        # The city lists the OGL on the Street Tree Data page, while the
        # CKAN counterpart currently has a placeholder instead of that link.
        page=dest/'street-tree-data.html'
        if not (package=='street-tree-data' and d.get('license_id')=='notspecified'
                and fetch('https://open.toronto.ca/dataset/street-tree-data/',page)
                and 'https://open.toronto.ca/open-data-licence/' in page.read_text()):
            raise ValueError('Check the updated licence for '+package)
    for r in d['resources']:
        if out=='treepts' or (r['format'].lower()=='gpkg' and '4326' in r['name']):
            path=dest/(out+('.zip' if out=='treepts' else '.gpkg'))
            if fetch(r['url'],path):print(out,path.stat().st_size,flush=True)
            break
if __name__=="__main__":
    for out,package in packages.items():load(package,out)


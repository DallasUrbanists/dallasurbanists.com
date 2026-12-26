"""Fit survey outlines inside the pilot blocks, without claiming GIS accuracy.
Pass the Lamar–Field and Field–Exchange survey CSVs in that order.
"""
from pathlib import Path
from collections import defaultdict
import csv,json,sys
zones={'B4':(3,1,64),'B5':(4,1,152),'B6':(6,1,64),'B7W':(7,1,39),
       'C4':(3,0,64),'C5':(4,0,64),'C6':(5,0,64),'C7':(6,0,64)}
out=defaultdict(list)
for source in sys.argv[1:]:
    with open(source,encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if r['feature'] not in ('Primary section','Secondary part'):continue
            code=r['fid_key']
            if code in ['B7W-R01','B7W-R07']:continue # uncertain wall lines
            poly=[list(map(int,p.split(','))) for p in r['src_outline_px'].split()]
            n=int(float(r['stories_low'] or 2))
            h=float(r['feet_low'] or (n*12+3))
            if code=='B7W-R13':h=232
            if code=='C6-R01':h=110
            out[code.split('-')[0]].append(dict(id=code,n=n,h=round(h*.3048,2),p=poly,
                 check='priority' in r['review_1947'].lower(),address=r['address_map'] if '-P' in code else '',
                 stone='stone' in r['material'].lower() or 'blue' in r['material'].lower()))
def scale(v,vs,span):
    t=(v-min(vs))/(max(vs)-min(vs))*span
    return 0 if t<.52 else span if t>span-.52 else t
for zid,parts in out.items():
    a,b,w=zones[zid]
    xs,ys=zip(*(pt for r in parts if '-P' in r['id'] for pt in r['p']))
    for r in parts:
        p=[]
        for x,y in r['p']:
            pt=[round(88*a+12+scale(x,xs,w),2),round(88*b+76-scale(y,ys,64),2)]
            if pt not in p:p.append(pt)
        assert len(p)>=3,(r['id'],p)
        if sum(x*v-y*u for (x,y),(u,v) in zip(p,p[1:]+p[:1]))<0:p.reverse()
        r['p']=p
    print(zid,len(parts),sum('-P' in r['id'] for r in parts))
assert sum('-P' in r['id'] for parts in out.values() for r in parts)==98
Path(__file__).with_name('sections.json').write_text(json.dumps(out,separators=(',',':')),encoding='utf8')

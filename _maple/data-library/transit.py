from pathlib import Path
import io,zipfile,sys,csv,collections,json
from shapely.geometry import LineString,box,mapping
z=zipfile.ZipFile(sys.argv[1])
def rows(name):return csv.DictReader(io.TextIOWrapper(z.open(name+'.txt'),encoding='utf-8-sig'))
days={v['service_id'] for v in rows('calendar') if v['tuesday']=='1'}
stops={s['stop_id']:s for s in rows('stops')}
routes={r['route_id']:r['route_short_name'] for r in rows('routes') if r['route_short_name'] in ('001','023','207','GREEN','ORANGE','TRE')}
trips={t['trip_id']:t for t in rows('trips') if t['service_id'] in days and t['route_id'] in routes}
cs=collections.Counter()
ids={x['stop_id'] for x in csv.DictReader(open('input/calls.csv',encoding='utf8'))}
for e in rows('stop_times'):
 t=trips.get(e['trip_id'])
 if not t:continue
 rt=routes[t['route_id']]
 i=e['stop_id'];s=stops[i]
 if rt in ('001','023','207'):
  if i not in ids:continue
 elif not (32.79<float(s['stop_lat'])<32.825 and -96.855<float(s['stop_lon'])< -96.81): continue
 a,b,c=map(int,e['arrival_time'].split(':'))
 m=a*60+b
 for f,inc in enumerate((True,465<=m<525,920<=m<980,1035<=m<1095)):
  if inc:cs[(rt,t['direction_id'],i,f)]+=1
with open('input/transit.csv','w',newline='',encoding='utf8')as f:
 w=csv.writer(f);w.writerow(['route','direction_id','stop_id','stop','lon','lat','tuesday','0745-0845','1520-1620','1715-1815'])
 for rt,dr,i,field in sorted(cs):
  if field:continue
  s=stops[i]
  w.writerow([rt,dr,i,s['stop_name'],s['stop_lon'],s['stop_lat']]+[cs[rt,dr,i,j]for j in range(4)])
for e in csv.DictReader(open('input/calls.csv',encoding='utf8')):
 for f,k in enumerate(['0745-0845','1520-1620','1715-1815'],1):
  assert int(e[k])==sum(cs[e['route'],dr,e['stop_id'],f]for dr in ('0','1'))
print('rows',sum(1 for k in cs if not k[-1]))
c=collections.Counter((routes[t['route_id']],t['direction_id'],t['shape_id']) for t in trips.values())
pts=collections.defaultdict(list)
for s in rows('shapes'):
 pts[s['shape_id']].append((int(s['shape_pt_sequence']),float(s['shape_pt_lon']),float(s['shape_pt_lat'])))
data=[]
for (rt,dr,sh),tr in sorted(c.items()):
 path=LineString([(x,y) for i,x,y in sorted(pts[sh])]).intersection(box(-96.855,32.79,-96.81,32.832))
 if path.is_empty or path.geom_type not in ('LineString','MultiLineString'):continue
 data.append(dict(type='Feature',properties=dict(route=rt,direction_id=dr,shape=sh,trips=tr),geometry=mapping(path)))
print('shapes',len(data),sorted(set(v['properties']['route']for v in data)))
Path('input/dart.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=data),separators=(',',':')))

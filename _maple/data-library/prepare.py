"""Prepare the public tables in place from a reviewed extract folder. No network.
Run from _maple with Python 3 and pyproj. No raw crash reports are accepted."""
from pathlib import Path
import csv,json,sys,re,io,collections,itertools,math
from pyproj import Transformer
root=Path(__file__).resolve().parent.parent
folder=root/'public/data'
inp=Path(sys.argv[1])
def load(f):return json.loads(f.read_text(encoding='utf-8-sig'))
def rows(f):return [row for row in csv.reader(io.StringIO(f.read_text(encoding='utf-8-sig'))) if row]
def table(name,header,body):
 out=list(body)
 assert len(out) and all(len(v)==len(header)for v in out),name
 with (folder/(name+'.csv')).open('w',newline='',encoding='utf8')as f:
  csv.writer(f,lineterminator='\n').writerows([header]+out)
def geo(name,features):
 with (folder/(name+'.geojson')).open('w',encoding='utf8')as f:
  json.dump(dict(type='FeatureCollection',features=list(features)),f,separators=(',',':'),ensure_ascii=False,allow_nan=False)
def feature(geom,**meta):return dict(type='Feature',properties=meta,geometry=geom)
def point(x,y,**meta):
 x,y=float(x),float(y)
 assert -97<x<-96.7 and 32.7<y<32.95
 return feature(dict(type='Point',coordinates=[x,y]),**meta)
# Preserve the published extracted records, column ordering and precision.
for name,count in {'hawthorne':85,'sunshine':19,'retail':6,'composition':9,'annual':3,'monthly':72,'transit':47,'forecast':8,'demand':1728,'capacity':160,'counts':96}.items():
 header,*data=rows(inp/(name+'.csv'))
 assert len(data)==count
 if name=='hawthorne':header=['lane','start_s','end_s','elapsed_s','estimated_mph']
 if name=='counts':header=['start_local','nw','se']
 if name=='capacity':header=['class','direction','seed','opposing_vph','green_parameter_s','capacity_vph','n1','n2','n3']
 if name=='sunshine':
  # Public geography uses the starting junction and destination business only.
  assert all(len(row)==12 for row in data)
 table(name,header,data)
inj={(y,s[0]):v for y,s,v in load(inp/'injury.json')}
assert [sum(v for (_,severity),v in inj.items() if severity==key)for key in 'ABC']==[7,50,52]
table('injury',['year','months','suspected_serious','suspected_minor','possible'],[[year,10 if year==2023 else 12,*[inj.get((str(year),code),0)for code in 'ABC']]for year in range(2019,2024)])
events=load(root/'plan-crashes.json')
assert len(events)==18 and sum(e['deaths'] for e in events)==19
table('fatal',['crash_date','location_class','people_killed','source'],[[e['date'],e['status'],e['deaths'],'FARS' if e.get('fars') else 'TxDOT CRIS']for e in events])
# Chapter 1 used the August R02 register, before the November substitution.
earlier=sorted([[e['date'],e['deaths'],int(e['date']!='2026-11-14'),1]for e in events]+[['2026-04-22',1,1,0]])
assert [sum(r[i]*r[1]for r in earlier) for i in (2,3)]==[19,19]
table('selections',['date','people_killed','chapter_1','chapter_3_4'],earlier)
table('school',['campus','enrollment','modeled_pickups','enrollment_as_of'],[
 ['Obadiah Knight Elementary',230,38,'2026-12-18'],['Montessori Academy at Onésimo Hernández',366,104,'2026-12-18']])
table('walk',['origin','minutes','residents','method','population_year','run_date'],[
 ['Maple & Hawthorne',15,17452,'Director’s original HorizonMapper estimate','',''],
 ['East corner of Maple & Hawthorne',15,17371,'Saved HorizonMapper walk boundary and population grid',2020,'2026-12-14']])
geo('walk',[feature(load(inp/'Horizon.geojson')['features'][0]['geometry'],minutes=15,residents=17371,source='HorizonMapper',year=2020)])
table('signals',['section','reference','count_year','vehicles_day','profile_date','profile_daily_total','cycle_s','green_a_s','green_b_s','left_pct','right_pct'],[
 [area,ref,year,count,'2021-02-23',10722,100,57,67,6,7]for area,ref,year,count in [
 ('Mockingbird – Hudnall','57U2011',2024,11043),('Hudnall – Wycliff','57U2438',2024,18092),('Wycliff – Oak Lawn','57HP7250',2014,13442)]])
table('city',['source','period','horizon','measure','added_seconds','paired_runs','from_s','to_s'],[
 ['City of Dallas','AM and PM','2045','Peak maximum',120,'','',''],
 ['Dallas Urbanists SUMO','PM','Existing demand','Mean change, no diversion',58.258,5,406.160,464.418]])
steps=[]
for frame,_,label in rows(inp/'ambulance.csv')[1:]:
 lanes,event=label.split(' | ')
 start=1 if lanes.startswith('Four')else 858
 steps.append([4 if start==1 else 3,round((int(frame)-start)/30,3),event])
table('response',['lanes','scene_seconds','event'],steps)
table('response-assumptions',['lanes','scene_length_s','speed_cap_mph','queue_assumption','yield_assumption'],[
 [4,28.5667,25.7,'Dense queues in both directions','Lead drivers make gaps and the ambulance merges'],
 [3,20,25.7,'Traffic moving with bikes present','Drivers clear the center and cyclists reach the sidewalk']])
for name in ('map-places','map-crossings','map-parking','transit'):
 head,*body=rows(folder/(name+'.csv'))
 if name=='transit':
  pts={r[2]:r[2:6] for r in body}
  geo(name,(point(x,y,stop_id=i,name=n)for i,n,x,y in pts.values()))
 else:
  geo(name,(point(*r[-2:],**dict(zip(head[:-2],r[:-2]))) for r in body))
geo('dart',load(inp/'dart.geojson')['features'])
table('dart',['route','direction_id','shape','trips'],[[f['properties'][k] for k in ['route','direction_id','shape','trips']]for f in load(inp/'dart.geojson')['features']])
# The Chapter 2 street network uses a local NAD83 / UTM 14N origin at Hawthorne.
trans=Transformer.from_crs(4326,26914,always_xy=True)
e,n=trans.transform(-96.82395337688531,32.812564323117286)
def ll(pt):return [round(v,6) for v in trans.transform(e+pt[0],n+pt[1],direction='INVERSE')]
line=[ll(pt) for pt in load(folder/'map.json')['maple'][0]]
geo('maple',[feature(dict(type='LineString',coordinates=line),name='Maple Avenue',source='OpenStreetMap contributors')])
table('maple',['vertex','lon','lat'],[[i,*pt] for i,pt in enumerate(line,1)])
# Preserve drawing coordinates without inventing a geographic projection.
paths=load(folder/'traffic-traces.json')
table('route-points',['origin','vertex','x','y','maple'],[
 [name,i,x,y,int(i>=split)]for name,(path,split)in zip(('Downtown','Medical District','Oak Lawn Heights'),paths)for i,(x,y)in enumerate(path)])
streets=load(folder/'traffic-streets.json')
table('street-lines',['layer','line','vertices','geometry_xy'],[
 [layer,i,len(coords),json.dumps(coords,separators=(',',':'))]for layer,lines in streets.items()for i,coords in enumerate(lines,1)])
events=load(folder/'history.json')
table('history',['date_en','date_es','event_en','event_es','detail_en','detail_es','sort_year','topic'],events)
def save_text(name,s): (folder/name).write_text(s,encoding='utf8',newline='\n')
# publish.mjs generates transcript.csv from the film passages and credits.

# Preserve the uploaded SRT files byte for byte. Convert timestamp separators
# only on the timing lines. The film page supplies the reader-friendly TXT.
for lang,n in [('en',616),('es',640)]:
 source=inp/('maple-'+lang+'.srt')
 cues=source.read_text(encoding='utf-8-sig').strip().split('\n\n')
 assert len(cues)==n
 end='00:00:00,000'
 lines=['WEBVTT\n']
 for i,entry in enumerate(cues,1):
  number,ts,text=entry.split('\n',2)
  a,b=ts.split(' --> ')
  assert int(number)==i and end<=a<b and '-->' not in text
  end=b
  safe=text.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
  lines.append(ts.replace(',','.')+'\n'+safe+'\n')
 (folder/source.name).write_bytes(source.read_bytes())
 save_text('maple-'+lang+'.vtt','\n'.join(lines))

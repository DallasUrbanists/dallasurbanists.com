"""Dallas 1947 • rebuild survey meshes and the implementation ledger.
python model/trace.py --project <Dallas 1947>  # use ledger paths, verify all GIS layers
python model/trace.py                         # offline rebuild from audited input snapshot
Requires shapely >=2.1, pyproj >=3.6. No external services or GDAL needed.
"""
from pathlib import Path
import argparse, csv, hashlib, json, math, io, sqlite3, re, zipfile
from collections import Counter, defaultdict
import shapely as S
from shapely import Polygon, Point, LineString, box
from shapely.affinity import affine_transform
from shapely.geometry import shape, mapping
from pyproj import Transformer
from operator import itemgetter
HERE=Path(__file__).resolve().parent
snap=HERE/'survey'; report=HERE.parent/'reports' if HERE.name=='model' else HERE/'reports'
for p in [snap,report]:p.mkdir(exist_ok=True)
def dump(f,j):f.write_text(json.dumps(j,ensure_ascii=False,separators=(',',':')),encoding='utf8')
def read(f):return json.loads(f.read_text(encoding='utf-8-sig'))
def digest(b):return hashlib.sha256(b).hexdigest()
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--project',type=Path,help='root containing 03_Data and 02_Notes')
ap.add_argument('--archives',type=Path,help='flat mirror of ledger ZIPs. CSV and notes checked in model/survey')
ap.add_argument('--choices',type=Path,default=HERE/'period.json')
args=ap.parse_args()
choices=read(args.choices) if args.choices.is_file() else {'version': 1, 'include_undated_1947_office': False, 'wilson_1513': 'predecessor', 'predecessor_infill': True, 'hold': [], 'grid': {}}
def path(key):
 return args.project/key if args.project else snap/Path(key).name
ledgerfile=path('03_Data/Buildings/Dallas_1947_Building_Survey_Ledger.json')
ledger=read(ledgerfile)
# Each grid control is a buildable frame in Phase 6 pilot metres. No snapping of interior vertices.
grid={'B4':[3,1,64],'B5':[4,1,152],'B6':[6,1,64],'B7W':[7,1,29.45],
 'B7E':[7,1,28.76,35.24],'B8W':[8,1,64],'B8E':[9,1,64],'B9':[10,1,64],
 'B10':[11,1,64],'B11':[12,1,64],**{'C'+str(j):[j-1 if j<10 else j,0,152 if j==9 else 64] for j in range(4,13)}}
grid.update(choices.get('grid',{}))
def controls(b):
 a,c,w,*offset=grid[b];x=a*88+12+sum(offset);z=c*88+12
 return x,z,x+w,z+64
def pixel(t):return Polygon([tuple(map(float,v.split(','))) for v in t.split()])
def transform(cfg):
 # Scan pixel -> OIM georeferenced pixel -> Web Mercator
 (a,b),(c,d),(e,f)=cfg['matrix'];x,u,_,y,_,v=cfg['geo']
 return [a*u,c*u,b*v,d*v,e*u+x,f*v+y]
def inverse(M):
 a,b,d,e,x,y=M;det=a*e-b*d
 return [e/det,-b/det,-d/det,a/det,(b*y-e*x)/det,(d*x-a*y)/det]
def project(g,src,dst):
 return S.transform(g,Transformer.from_crs(src,dst,always_xy=True).transform,interleaved=False)
def rows(data):return list(csv.DictReader(io.StringIO(data.decode('utf-8-sig'))))
def unpack(c,data):
 zfile=args.archives/Path(c['gis']).name if args.archives else path(c['gis'])
 meta={'path':c['gis'],'sha256':digest(zfile.read_bytes()),'csv_sha256':digest(data)}
 with zipfile.ZipFile(zfile) as z:
  names=z.namelist()
  assert rows(data)==rows(z.read('results/all_features.csv')),c['csv']
  cfg=json.loads(z.read(next(n for n in names if n.endswith('/geo.json') or n=='geo.json')))
  meta['matrices']=cfg
  meta['validation']={n:z.read(n).decode(errors='replace') for n in names if n.startswith('results/') and n.endswith('.txt')}
  meta['methods']={n:digest(z.read(n)) for n in names if n.endswith('.py') or n.endswith('trace.txt')}
  db=sqlite3.connect(':memory:');db.deserialize(z.read(next(n for n in names if n.endswith('.gpkg'))))
  db.execute('pragma trusted_schema=off');db.execute('pragma query_only=on')
  wgs={};utm={};earlier=[]
  for name,col,srid in db.execute('select table_name,column_name,srs_id from gpkg_geometry_columns'):
   assert name in ('primary','secondary','insets','open_checks','parking','projections') and col=='geom' and srid==32614
   for i,blob in db.execute('select fid_key,geom from "'+name+'"'):
    start=8+[0,32,48,48,64][(blob[3]>>1)&7]
    g=S.from_wkb(blob[start:])
    assert g.is_valid and i not in utm
    utm[i]=g
   for ft in json.loads(z.read('results/'+name+'.geojson'))['features']:
    i=ft['properties']['fid_key'];g=shape(ft['geometry']);assert g.is_valid and i not in wgs
    wgs[i]=g
  db.close()
  errors=[];assert set(utm)==set(wgs)=={r['fid_key'] for r in rows(data)}
  for r in rows(data):
   i=r['fid_key'];g=affine_transform(pixel(r['src_outline_px']),transform(cfg[r['sheet']]))
   a=utm[i].hausdorff_distance(project(g,3857,32614));b=utm[i].hausdorff_distance(project(wgs[i],4326,32614))
   if a>.0004:
    clean=affine_transform(project(utm[i],32614,3857),inverse(transform(cfg[r['sheet']])))
    meta.setdefault('gis_cuts',{})[i]=[a,mapping(clean)]
   errors.append(b)
  meta.update(max_gis_residual_m=max(errors),features=len(utm))
  print(zfile.name,len(utm),'max residual (m)',round(max(errors),5))
  assert max(errors)<.1,(c['gis'],max(errors))
  for n in names:
   if n.endswith(('predecessors.geojson','1921_comparison.geojson')):
    for f in json.loads(z.read(n))['features']:
     props=f['properties'];s=transform(cfg[str(c['sheet'])])
     earlier.append([props,mapping(affine_transform(project(shape(f['geometry']),4326,3857),inverse(s)))])
  meta['earlier']=earlier
 return meta
audit=snap/'registration.json';live=args.project or args.archives
meta={} if live else read(audit)
features={};blocks=defaultdict(dict);pkg={}
for c in ledger['completed']:
 data=path(c['csv']).read_bytes()
 if live:
  meta[c['gis']]=unpack(c,data)
  (snap/Path(c['csv']).name).write_bytes(data)
  if 'notes' in c:
   note=path(c['notes']).read_bytes();meta[c['gis']]['notes_sha256']=digest(note)
   (snap/Path(c['notes']).name).write_bytes(note)
 m=meta[c['gis']]
 assert digest(data)==m['csv_sha256'] and len(rows(data))==c['features']
 if 'notes' in c:assert digest(path(c['notes']).read_bytes())==m['notes_sha256']
 for r in rows(data):
  i=r['fid_key'];b,tag=i.split('-');assert b in c['blocks'] and i not in features
  features[i]=r;blocks[b][i]=shape(m["gis_cuts"][i][1]) if i in m.get("gis_cuts",{}) else pixel(r["src_outline_px"]);pkg[b]=c
 for b,n in c['blocks'].items():assert sum('-P' in i for i in blocks[b])==n
if live:
 dump(audit,meta);(snap/ledgerfile.name).write_bytes(ledgerfile.read_bytes())
assert len(features)==ledger['totals']['feature_rows'] and len(blocks)==ledger['totals']['traced_blocks']

# The preset selects a Sunday presentation of a three-day research window.
groups={}
def group(b,style,tags):
 for t in tags.split():
  if ':' in t:
   lo,hi=t.split(':');group(b,style,' '.join(lo[0]+str(j).zfill(2) for j in range(int(lo[1:]),int(hi)+1)))
  else:groups[b+'-'+t]=style
group('B7W','republic','P09:12 R13');group('B7E','first','P01 P06:07 R04')
group('B7E','states','P09:11');group('B7E','kress','P02 P03')
group('B8W','kirby','P09:11 R03:05');group('B8W','harris','P02 P07 P12 R06 R09')
group('B8E','wilson','P06:10 P17 R04:06');group('B8E','praetorian','P11 R07:09')
group('B9','liggett','P01');group('B9','volk','P09:12')
group('B10','titche','P01:03 R01:06');group('B10','plaza','P16:19')
group('C8','adolphus','P16:23 R20:24');group('C8','arcade','P09:11');group('C8','andrews','P12')
group('C9','life','P01:03 R01');group('C9','dallas','P08 P28');group('C9','sumpter','P11')
group('C9','neiman','P14:16 P34:35 R18');group('C9','magnolia','P17:22 R19:20')
group('C9','houston','P31');group('C10','mercantile','P01:09');group('C10','college','P21:23')
group('C11','cokesbury','P04:05');group('C12','municipal','P01 P03');group('C12','western','P08')
group('C5','fidelity','P01:02');group('B4','maurice','P07');group('B4','kahn','P01:02')
group('C7','southland','P01');group('C6','rio','P01');group('C4','fox','P12')
documented_cores={'B8E-P08','B8E-P10','B8W-P09','B8W-P10','B7W-P11','B7E-P06','B10-P01','B10-P02','B10-P16',
 'C11-P04','C12-P01','C12-P08','C9-P08','C9-P15','C9-P16','C8-P22','C8-P16','C9-P17','C9-P21','C10-P05'}
exclude={i for i,r in features.items() if r['review_1947'].lower().startswith('exclude')}
exclude.update('C11-I'+str(k) for k in [31,32,33,34,54])
omit=set(choices['hold'])
if not choices['include_undated_1947_office']:omit.add('C12-P02')
assert choices['wilson_1513'] in ('predecessor','replacement','hold')
if choices['wilson_1513']=='hold':omit.add('B8W-P13')
# Inferred relative height controls, distinct from D08 printed elevations.
matched={'B8E-P09':(8,110),'B8W-R03':(16,200),'B8W-P11':(17,211),'B8E-R04':(9,122),
 'B7W-R13':(20,232),'B7E-P07':(18,216),'B10-P03':(7,108),'B10-P16':(14,150),
 'C10-P05':(28,321),'C8-R21':(24,254),'C9-P01':(16,190),'C9-P14':(4,56),
 'C12-P01':(5,82),'C12-P05':(1,14),'B8E-R03':(2,28),'C6-R01':(8,110)}
def typ(i,r):
 t=r['details'].lower()
 if i in groups:return groups[i]
 if re.search('warehouse|garage|auto supplies|factory|industrial|printing|freight',t):return 'works'
 if 'hotel' in t:return 'hotel'
 if re.search('limestone|terra cotta|stone front|stone.faced',t+' '+r['material'].lower()):return 'ashlar'
 if 'bank' in t or 'office' in t:return 'office'
 if 'restaurant' in t:return 'diner'
 return 'brick' if 'brick' in r['material'].lower() else 'store'
def height(i,r):
 n=int(float(r['stories_low'] or 1));ft=float(r['feet_low'] or 0)
 if i=='B8W-P13' and choices['wilson_1513']=='predecessor':return 3,14.021,'D09 predecessor 46 ft, provisional lot extent'
 if ft:return n,round(ft*.3048,3),'D08 '+r['feet_mark']+' ft'+(' lower reading' if r['feet_low']!=r['feet_high'] else '')
 if i in matched:
  n,ft=matched[i];return n,round(ft*.3048,3),'estimated from related tiers and historic profile'
 return n,round((4.52 if n==1 else 4.68+3.41*(n-1)),3),'inferred floor heights from '+(r['story_mark'] or 'one level assumed')
def conf(i,r):
 if i in exclude:return 'excluded'
 if i in omit or i=='B8W-P13':return 'unresolved'
 if i in documented_cores:return 'probable'
 s=r['review_1947'].lower()
 if 'priority' in s or 'unresolved' in s:return 'unresolved'
 if 'probable' in s or 'pre-1947' in s:return 'probable'
 return 'inferred'
def pieces(p):
 if p.geom_type=='Polygon':
  if p.area>1e-6:yield S.orient_polygons(p)
 elif hasattr(p,'geoms'):
  for q in p.geoms:yield from pieces(q)
def coords(r):return [[round(x,4),round(y,4)] for x,y in list(r.coords)[:-1]]
def facets(g):
 # Constrained triangulation is essential for holes and re-entrant walls.
 tri=[t for t in S.constrained_delaunay_triangles(g).geoms]
 assert abs(sum(t.area for t in tri)-g.area)<.0001
 return [v for t in tri for p in coords(t.exterior) for v in p]
def geom(g):return [[coords(r) for r in (p.exterior,*p.interiors)] for p in pieces(g)]
def additem(i,g,h,n,f,base=0):
 if g.is_empty:return
 for p in pieces(g):
  entry={'id':i,'p':coords(p.exterior),'t':facets(p),'h':h,'n':n,'f':f}
  if base:entry['y']=base
  if len(p.interiors):entry['holes']=[coords(q) for q in p.interiors]
  if i in features and features[i]['basement_mark']:entry['b']=1
  if i in features and 'WG' in features[i]['details'] and p.area>7:
   # An interpreted roof light is anchored strictly inside its supporting roof.
   pole=S.maximum_inscribed_circle(p,tolerance=.09);radius=min(1.06,pole.length*.63)
   if radius>.41:entry['wg']=[round(t,3) for t in [*list(pole.coords)[0],radius]]
  if i in features and re.search(r'\bFE\b|fire escape',features[i]['details'],re.I):entry['fe']=1
  meshes.append((p,entry))
def remaining(i,t):
 if i in exclude:return 'Later construction or linked annotation. No 1947 geometry.'
 if i in omit:return 'Withheld by date preset. Open recess or unresolved site.'
 if i=='B8W-P13':return 'Construction month unknown. Preset selects '+choices['wilson_1513']+'.'
 if t=='I':return 'Extent or symbol copied from composite. Interior state and date unverified.'
 return features[i]['review_1947']+'. Composite to May 1950. Weekend appearance unverified.'
models={};records={};valid={};predecessors=[];transforms={};proxies={}
for b,polys in blocks.items():
 meshes=[];c=pkg[b];reg=meta[c['gis']];x,z,u,v=controls(b)
 left,top,right,bottom=S.total_bounds([g for i,g in polys.items() if i.split('-')[1][0] in 'PRO'])
 a=(u-x)/(right-left);s=(z-v)/(bottom-top)
 M=[a,0,0,s,x-a*left,v-s*top]
 transforms[b]={'scan_to_game':M,'frame':[x,z,u,v],'sheet':features[next(iter(polys))]['sheet'],'gis':c['gis']}
 def into(g):return S.set_precision(affine_transform(g,M),.0001)
 shapes={i:into(g) for i,g in polys.items()}
 void=S.union_all([p for i,p in shapes.items() if '-O' in i])
 ground={};deco=[];slots={'C12-I02','C12-I03','B10-I03','B10-I04','B10-I05'}
 for i,g in shapes.items():
  t=i.split('-')[1][0];r=features[i];family=typ(i,r)
  row=records[i]=dict(id=i,block=b,area=r['zone'],role=t,sheet=r['sheet'],source_polygon=r['src_outline_px'],
   game_id='survey/'+b+'/'+i,disposition='metadata',height_m=None,basis='no separate elevation',material=r['material'],
   treatment='internal annotation',confidence=conf(i,r),discrepancy=remaining(i,t),world=geom(g),address=r['address_map'],
   historical_reading=r['details'],sources=r.get('source_ids','D08 D09'),verified_weekend=False)
  if i in reg.get('gis_cuts',{}):row['discrepancy']+=' GIS export trim retained.'
  if i in exclude or i in omit:
   row.update(disposition='excluded' if i in exclude else 'withheld',treatment='no extrusion');continue
  if t in 'PR':
   n,h,basis=height(i,r)
   if i in {'C7-R07','B8E-R03'}:base=3.45
   else:base=0
   if i=='B8W-P13' and choices['wilson_1513']=='predecessor':family='brick'
   row.update(disposition='predecessor envelope' if basis.startswith('D09') else ('primary mass' if t=='P' else 'accessory mass'),
     height_m=h,basis=basis,treatment=family)
   ground[i]=[g.difference(void),h,n,family,base]
  elif t=='O':
   parking='parking' in r['details'].lower() and 'edge' not in r['details'].lower()
   row.update(disposition='preserved opening',treatment='parking' if parking else 'unbuilt ground',basis='no building')
   if parking:additem(i,g,.164,0,'parking')
  elif t=='X':
   if 'symbol only' in r['details'] or 'frontage mark' in r['details'] or 'stair outline' in r['details']:
    row.update(treatment='projection mark without supported vertical form');continue
   style='escape' if re.search(r'\bFE\b|escape|ladder',r['details'],re.I) else 'awning'
   if i in ('C9-X03','C9-X04','B10-X01'):style='awning'
   deco.append((i,g,style))
 # Alternate earlier envelopes occupy only the removed addition, never a documented parking lot.
 for props,comp in reg['earlier']:
  i=props['id'];removed={'C10':'C10-P10','C11':'C11-P14'}.get(b)
  row=dict(id=i,source=props,block=b,confidence='unresolved',disposition='comparison only')
  predecessors.append(row)
  if not removed or not choices['predecessor_infill']:continue
  # D09 C10 earlier.py applies ll to its local 1950 crop, offset (600,2600).
  # Rebase that comparison using its two declared parcel controls before clipping.
  raw=shape(comp)
  if b=='C10':
   raw=affine_transform(raw,[1,0,0,1,600,2600]);row['offset_px']=[600,2600]
  p=into(raw).intersection(shapes[removed])
  if p.area<.6:continue
  n=int(props.get('stories',props.get('story')) or 1)
  h=round(float(props.get('feet',props.get('height_ft')) or n*12+3)*.3048,3)
  ground[i]=[p,h,n,'brick',0];row.update(disposition='D09 proxy clipped to excluded area',world=geom(p),height_m=h)
 # True occupied cells. Priority goes to the mapped primary over annexes at cut lines.
 occupied=S.GeometryCollection()
 for i,(p,h,n,f,y) in ground.items():
  p=p.difference(occupied);occupied=occupied.union(p)
  for k in sorted(slots.intersection(shapes)):
   cut=p.intersection(shapes[k])
   if cut.area>.01:
    p=p.difference(cut);additem(k,cut,4.27,1,'slot')
    records[k].update(disposition='light slot',treatment='open above low roof',height_m=4.27,basis='inferred first-floor roof')
  assert p.area>.0001,(i,p)
  additem(i,p,h,n,f,y)
 # Relative equipment marks are clipped to supported roof sections; no invented lift towers from text.
 for i,g in shapes.items():
  if '-I' in i and (features[i].get('feet_basis') in ['relative','relative rise','equipment'] or i=='C9-I82'):deco.append((i,g,'roof'))
 basemesh=[(p,r) for p,r in meshes if r['n']]
 for i,g,style in deco:
  row=records[i];r=features[i]
  if style=='roof':
   carrier,maxrow=max(basemesh,key=lambda pr:g.intersection(pr[0]).area)
   a=g.intersection(carrier);y=maxrow['h'];h=round(y+float(r['feet_low'])*.3048,3)
   if i=='C9-I82':h=round(190*.3048,3)
   if a.area<.02 or h<=y:continue
   if i=='B7W-I03':style='dome'
   additem(i,a,h,0,style,y)
   row.update(disposition='roof detail',height_m=h,basis='D08 '+r['feet_mark']+' ft '+r.get('feet_basis',''),treatment=style)
  else:
   carrier,pr=min(basemesh,key=lambda pr:g.distance(pr[0]))
   if g.distance(carrier)>.8:
    row.update(treatment='detached outline, attachment unresolved');continue
   h=round(min(4.09,pr['h']-.25),3) if style=='awning' else pr['h']-.4
   a=g.difference(occupied)
   if a.area<.06:row.update(treatment='within wall envelope');continue
   additem(i,a,h,0,style,h-.17 if style=='awning' else 3.27)
   row.update(disposition='projection',height_m=h,basis='inferred from host '+pr['id'],treatment=style)
 # Node boundary segments against all adjacent parcels. Emit only the exposed vertical interval.
 tree=S.STRtree([p for p,_ in basemesh]);overlap=0;walls=0;interior=0
 for j,(p,r) in enumerate(basemesh):
  for m in tree.query(p):
   if m>j:overlap+=p.intersection(basemesh[m][0]).area
  faces=r['edges']=[]
  for ring in [p.exterior,*p.interiors]:
   for A,B in zip(ring.coords,list(ring.coords)[1:]):
    line=LineString([A,B]);length=line.length
    if length<.0001:continue
    nx=(B[1]-A[1])/length;nz=(A[0]-B[0])/length
    marks={0.,length}
    for m in tree.query(line):
     if m==j:continue
     for cp in S.get_coordinates(line.intersection(basemesh[m][0].boundary)):
      marks.add(line.project(Point(cp)))
    marks=sorted(marks)
    for l1,l2 in zip(marks,marks[1:]):
     if l2-l1<.0001:continue
     mid=line.interpolate((l1+l2)/2)
     eye=Point(mid.x+nx*.002,mid.y+nz*.002)
     ranges=[(r.get('y',.12),r['h'])]
     for m in tree.query(eye,predicate='within'):
      if m==j:continue
      prox=basemesh[m][1];lo=prox.get('y',0);hi=prox['h']
      ranges=[(a,b) for start,end in ranges for a,b in [(start,min(end,lo)),(max(start,hi),end)] if b-a>.001]
     if not ranges:interior+=1;continue
     A1,B1=line.interpolate(l1),line.interpolate(l2)
     # Sightline to the nearest right of way, including surviving Exchange Place.
     test=[(mid.x-x,-nx),(u-mid.x,nx),(mid.y-z,-nz),(v-mid.y,nz)]
     street=any(d<3.6 and dot>.54 for d,dot in test)
     if street and line.length>1:
      ray=LineString([(eye.x,eye.y),(eye.x+nx*3.62,eye.y+nz*3.62)])
      street=not any(m!=j and basemesh[m][0].intersects(ray) for m in tree.query(ray))
     for y0,y1 in ranges:
      faces.append([round(t,4) for t in [A1.x,A1.y,B1.x,B1.y,y0,y1]]+[int(street)])
      walls+=1
 assert overlap<.0001,(b,overlap)
 # Collision loops include setbacks and voids. Elevated passages have no ground obstacle.
 footprint=S.union_all([p for p,r in basemesh if not r.get('y')])
 collision=geom(footprint.simplify(.012,preserve_topology=True))
 proxies[b]=collision
 assert footprint.is_valid and footprint.difference(box(x,z,u,v)).area<.001
 for i,row in [(i,records[i]) for i in polys]:
  row['mesh_keys']=[b+'/'+str(j) for j,(_,r) in enumerate(meshes) if r['id']==i]
  if row['role'] in 'PR' and i not in exclude|omit:assert row['mesh_keys'],i
  if row['role']=='O':assert footprint.intersection(shapes[i]).area<.001,i
 models[b]=[r for _,r in meshes]
 valid[b]={'counts':dict(Counter(i.split('-')[1][0] for i in polys)),'overlap_m2':round(overlap,6),
  'masses':len(basemesh),'exposed_walls':walls,'suppressed_shared':interior,'collision_m2':round(footprint.area,3),
  'open_m2':round((u-x)*(v-z)-footprint.area,2),'setout':controls(b)}
print('records',len(records),Counter(r['disposition'] for r in records.values()))
print('earlier',[(p['id'],round(shape(Polygon(p['world'][0][0])).area)) for p in predecessors if 'world' in p])
print('ground',sum(v['masses'] for v in valid.values()),'walls',sum(v['exposed_walls'] for v in valid.values()))
assert len(records)==ledger['totals']['feature_rows']
dump(HERE/'sections.json',models)
dump(HERE/'parcels.json',{'collision':proxies,'cells':{b:grid[b][:2] for b in blocks},'frames':{b:controls(b) for b in blocks}})
dump(report/'geometry.json',valid)
dump(report/'manifest.json',dict(phase=7,target=ledger['target'],survey=ledger['latest_html'],choices=choices,transforms=transforms,
 legend='World X east, Z north. Rings omit closure. Each mesh key indexes model/sections.json by block and zero-based row. Roof detail heights are tops. Confirmed requires direct weekend evidence. None at this checkpoint.',
 count=ledger['totals'],features=list(records.values()),comparisons=predecessors))
with (report/'reconciliation.csv').open('w',encoding='utf-8-sig',newline='') as f:
 writer=csv.DictWriter(f,fieldnames=next(iter(records.values())).keys());writer.writeheader()
 for r in records.values():writer.writerow({k:json.dumps(v,ensure_ascii=False) if isinstance(v,list) else v for k,v in r.items()})
dump(report/'implementation.json',dict(phase=7,state='geometry compiled',checkpoint=ledger['latest_html'],survey_digest=digest(ledgerfile.read_bytes()),blocks=valid,
 input_sha256={k:v['sha256'] for k,v in meta.items()},mesh_sha256=digest((HERE/'sections.json').read_bytes()),choices=choices))

# Regenerate the local engineering drawing as well. Only sites outside completed
# parcels survive from Phase 6. Preserve transit and existing highlight IDs.
basefile=HERE/'local.geojson'
if basefile.exists():
 layer=read(basefile)
 keep=[]
 for f in layer['features']:
  att=f['properties'];name=att['asset']
  if att.get('group')=='Sections':continue
  if att.get('group')=='Sites' and name in ['Adolphus original','1917 extension','1926 wing','Adolphus arcade block','Neiman Marcus','Mercantile National Bank','Wilson','Magnolia','Titche-Goettinger','Kirby','Municipal Building']:continue
  if name in ['Mercantile clock','Pegasus']:
   f['geometry']['coordinates']=[902.5,44] if name.startswith('M') else [728.4,38.9]
  keep.append(f)
 for b,items in models.items():
  for item in items:
   k=item['id'];props={'asset':k,'group':'Sections','evidence':'D09' if '1921' in k else 'D08 / '+b,'confidence':records.get(k,{}).get('confidence','unresolved')}
   keep.append({'type':'Feature','properties':props,'geometry':{'type':'Polygon','coordinates':[r+r[:1] for r in [item['p']]+item.get('holes',[])]}})
 layer['features']=keep;dump(basefile,layer)
 print('sites',sum(f['properties'].get('group')=='Sites' for f in keep))

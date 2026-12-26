"""Dallas 1947 • rebuild survey meshes and the implementation ledger.
python model/trace.py --project <Dallas 1947>  # use ledger paths, verify all GIS layers
python model/trace.py                         # offline rebuild from audited input snapshot
Requires shapely >=2.1, pyproj >=3.6. No external services or GDAL needed.
"""
from pathlib import Path
import tiers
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
for row,z in zip('ABCD',[2,1,0,-1]):
 for key,x in [('1',-1),('2',0),('3W',1),('3E',2)]:grid[row+key]=[x,z,64]
grid.update(A4=[3,2,64],A5=[4,2,152],A6=[6,2,64],A7=[7,2,64],A8=[8,2,152],
 A9N=[10,2,64],A9S=[10,2,64],A10=[11,2,64],A11W=[12,2,29],A11E=[12,2,29,35],D4W=[3,-1,64])
# Fixed streetcar grid. The block west of Kendall spans two game cells.
grid.update(D4C=[4,-1,152],D4K=[6,-1,64],D4E=[7,-1,64],D5W=[8,-1,64],
 D5C=[9,-1,30],D5E=[9,-1,28,36],D6W=[10,-1,33],D6E=[10,-1,25,39],
 D7=[11,-1,64],D8=[12,-1,64],E5W=[8,-2,64],E5E=[9,-2,64],E4C=[4,-2,240],E4E=[7,-2,64],E4W=[3,-2,64],E6=[10,-2,64],E7=[11,-2,64],E8=[12,-2,64])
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
def batch(z,data,meta):
 # Geographic exports preserve holes and precision that the rounded CSV lacks.
 from shapely.affinity import rotate
 rr=rows(data)
 assert rows(z.read('results/manifest.csv')) and len(rr)==len({r['fid_key'] for r in rr})
 db=sqlite3.connect(':memory:');db.deserialize(z.read('results/survey.gpkg'))
 db.execute('pragma trusted_schema=off');db.execute('pragma query_only=on')
 assert db.execute('select srs_id from gpkg_geometry_columns where table_name="survey"').fetchone()==(32614,)
 utm={i:S.from_wkb(blob[8+[0,32,48,48,64][(blob[3]>>1)&7]:]) for i,blob in db.execute('select fid_key,geom from survey')}
 geo={f['properties']['fid_key']:shape(f['geometry']) for f in json.loads(z.read('results/batch.geojson'))['features']}
 assert set(geo)==set(utm)=={r['fid_key'] for r in rr}
 residual=max(project(g,4326,32614).hausdorff_distance(utm[i]) for i,g in geo.items())
 assert residual<.01,residual
 meta.update(earlier=[],features=len(rr),max_gis_residual_m=residual,local={},axis_deg={},matrices={})
 for b in sorted({r['block_id'] for r in rr}):
  subset=[r for r in rr if r['block_id']==b]
  assert subset==rows(z.read('results/'+b+'/all.csv')),b
  cfg=json.loads(z.read('geo/%02d.json'%int(subset[0]['sheet'])))
  meta['matrices'].update(cfg)
  env=S.oriented_envelope(S.union_all([utm[r['fid_key']] for r in subset if r['fid_key'].split('-')[1][0] in 'PRO']))
  (x,y),(u,v)=list(env.exterior.coords)[:2]
  deg=15.9 if b in ('A9N','A9S') else math.degrees(math.atan2(v-y,u-x))%90
  # Key 128 straddles Wood. Check Young independently before tying to E8 on sheet 15.
  if b=="F8":
   assert 38<deg<45,deg
   ring=utm["F8-O02"].exterior.coords
   (x,y),(u,v)=max(zip(ring,list(ring)[1:]),key=lambda pair:math.dist(*pair))
   deg=math.degrees(math.atan2(v-y,u-x))%90
   assert 36<deg<39
   meta['young_deg']=deg
   deg=next(m['axis_deg']['E8'] for m in globals()['meta'].values() if 'E8' in m.get('axis_deg',{}))
   assert 16<deg<19
  else:assert 12<deg<19,(b,deg)
  meta['axis_deg'][b]=deg
  correction='geo/'+b+'-adjust.json'
  adj=None
  if correction in z.namelist():
   (aa,ba),(ca,da),(ex,ey)=meta.setdefault('corrections',{})[b]=json.loads(z.read(correction))
   adj=[aa,ca,ba,da,ex,ey]
  for r in subset:
   i=r['fid_key'];g=utm[i]
   ring=pixel(r['src_outline_px'])
   if adj:ring=affine_transform(ring,adj)
   check=project(affine_transform(ring,transform(cfg[r['sheet']])),3857,32614)
   assert check.exterior.hausdorff_distance(g.exterior)<.02,i
   meta['local'][i]=mapping(affine_transform(rotate(g,-deg,origin=(0,0)),[1,0,0,-1,0,0]))
 if 'south/D6E_D09.geojson' in z.namelist():
  meta['D6E_comparison']=json.loads(z.read('south/D6E_D09.geojson'))['features']
  assert len(meta['D6E_comparison'])==10
 meta['checks']=json.loads(z.read('results/checks.json'))
 print('batch',len(rr),residual)
 return meta
def unpack(c,data):
 zfile=args.archives/Path(c['gis']).name if args.archives else path(c['gis'])
 meta={'path':c['gis'],'sha256':digest(zfile.read_bytes()),'csv_sha256':digest(data)}
 with zipfile.ZipFile(zfile) as z:
  names=z.namelist()
  if 'results/batch.geojson' in names:return batch(z,data,meta)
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
# A flat archive directory can contain only the delta. Verify cached inputs below.
meta={} if args.project or not audit.is_file() else read(audit)
rebuilt=set()
features={};blocks=defaultdict(dict);pkg={}
for c in ledger['completed']:
 data=path(c['csv']).read_bytes()
 if c['gis'] not in rebuilt and (args.project or args.archives and (args.archives/Path(c['gis']).name).exists()):
  rebuilt.add(c['gis'])
  meta[c['gis']]=unpack(c,data)
  (snap/Path(c['csv']).name).write_bytes(data)
  if 'notes' in c:
   note=path(c['notes']).read_bytes();meta[c['gis']]['notes_sha256']=digest(note)
   (snap/Path(c['notes']).name).write_bytes(note)
 m=meta[c['gis']]
 def key(r):
  part=r['fid_key'].split('-')[0]
  return part[:-1] if part in ('D4Ca','D4Cb','E4Ca','E4Cb') else part
 assert digest(data)==m['csv_sha256'] and len([r for r in rows(data) if key(r) in c['blocks']])==c['features']
 if 'notes' in c:assert digest(path(c['notes']).read_bytes())==m['notes_sha256']
 for r in rows(data):
  i=r['fid_key'];b=key(r)
  if b not in c['blocks']:continue
  assert b in c['blocks'] and i not in features
  features[i]=r;blocks[b][i]=shape(m["local"][i]) if "local" in m else shape(m["gis_cuts"][i][1]) if i in m.get("gis_cuts",{}) else pixel(r["src_outline_px"]);pkg[b]=c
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
 if i=='C1-P01':return 'oldred'
 if i in ('F6-P03','F8-P10'):return 'concreteblock'
 if i in ('F6-P05','F6-P06','F6-P07','F6-P08','F8-P05','F8-P06'):return 'works'
 if i=='F7E-P01':return 'sanctuary'
 if i in ('F7W-P08','F6-P21'):return 'office'
 if i in ('B1-P01','B1-P02','B1-P03','B1-P04'):return 'ashlar'
 if i in tiers.style:return tiers.style[i]
 if i in groups:return groups[i]
 if re.search('warehouse|garage|auto supplies|factory|industrial|printing|freight',t):return 'works'
 if 'hotel' in t:return 'hotel'
 if re.search('limestone|terra cotta|stone front|stone.faced',t+' '+r['material'].lower()):return 'ashlar'
 if 'bank' in t or 'office' in t:return 'office'
 if 'restaurant' in t:return 'diner'
 return 'brick' if 'brick' in r['material'].lower() else 'store'
def height(i,r):
 if i in tiers.estimates:
  n,ft,why=tiers.estimates[i];return n,round(ft*.3048,3),why
 n=int(float(r['stories_low'] or 1));ft=float(r['feet_low'] or 0)
 if i=='B8W-P13' and choices['wilson_1513']=='predecessor':return 3,14.021,'D09 predecessor 46 ft, provisional lot extent'
 if i=='C1-P01':return 4,21.9,'Phase 7 courthouse eave estimate'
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
  if i not in ('E6-P02','E6-P05') and i in features and 'WG' in features[i]['details'] and p.area>7:
   # An interpreted roof light is anchored strictly inside its supporting roof.
   pole=S.maximum_inscribed_circle(p,tolerance=.09);radius=min(1.06,pole.length*.63)
   if radius>.41:entry['wg']=[round(t,3) for t in [*list(pole.coords)[0],radius]]
  if i in features and re.search(r'\bFE\b|fire escape',features[i]['details'],re.I):entry['fe']=1
  meshes.append((p,entry))
def remaining(i,t):
 if i=='C1-I01':return 'Clock tower removed in 1919. No replica.'
 if i in exclude:return 'Later construction or linked annotation. No 1947 geometry.'
 if i in omit:return 'Withheld by date preset. Open recess or unresolved site.'
 if i=='B8W-P13':return 'Construction month unknown. Preset selects '+choices['wilson_1513']+'.'
 if t=='I':return 'Extent or symbol copied from composite. Interior state and date unverified.'
 return features[i]['review_1947']+'. Composite to May 1950. Weekend appearance unverified.'
models={};records={};valid={};predecessors=[];transforms={};proxies={}
for b,polys in blocks.items():
 meshes=[];c=pkg[b];reg=meta[c['gis']];x,z,u,v=controls(b)
 familyblocks=['A9N','A9S'] if b in ('A9N','A9S') else [b]
 left,top,right,bottom=S.total_bounds([g for k in familyblocks for i,g in blocks[k].items() if i.split('-')[1][0] in 'PRO'])
 a=(u-x)/(right-left);s=(z-v)/(bottom-top)
 M=[a,0,0,s,x-a*left,v-s*top]
 transforms[b]={'input_space':'UTM14 rotated clockwise, Y flipped' if 'local' in reg else 'scan px','axis_deg':reg.get('axis_deg',{}).get(b),'scan_to_game':M,'frame':[x,z,u,v],'sheet':features[next(iter(polys))]['sheet'],'gis':c['gis']}
 def into(g):return S.set_precision(affine_transform(g,M),.0001)
 shapes={i:into(g) for i,g in polys.items()}
 if b in ('D4C','E4C'):
  # The fitted UTM gap is registration error. Match the two plate edges to
  # one seam while preserving the relative frontage and every source vertex.
  halves=[b+'a',b+'b'];bb={}
  for k in halves:
   bb[k]=S.total_bounds([g for i,g in polys.items() if i.startswith(k) and i.split('-')[1][0] in 'PRO'])
  seam=x+(u-x)*(bb[halves[0]][2]-bb[halves[0]][0])/sum(r-l for l,t,r,d in bb.values())
  # Both terminals share sheet 7. Tie the south footprint to the north
  # terminal's western wall and the axis of its bridge. Keep Field fixed.
  if b=='E4C':seam=transforms['D4C']['seam']
  panels={}
  for k,L,R in zip(halves,[x,seam],[seam,u]):
   l,t,r,d=bb[k];sa=(R-L)/(r-l);st=(z-v)/(d-t)
   fit=[sa,0,0,st,L-l*sa,v-t*st]
   panels[k]=dict(matrix=fit,axis=reg['axis_deg'][k],sheet=features[k+'-P01']['sheet'])
   if k=='E4Cb':
    pivot=polys['E4Cb-X01'].centroid.x
    anchor=Polygon(records['D4Cb-X01']['world'][0][0]).centroid.x
    panels[k]['eastings']=[[l,L],[pivot,anchor],[r,R]]
    # Maintain one affine scale across the terminal, then fit the remaining east front.
    edge=polys['E4Cb-P01'].bounds[2]
    end=L+(edge-l)*(anchor-L)/(pivot-l)
    panels[k]['eastings']=[[l,L],[edge,end],[r,R]]
    panels[k]['matrix']=None
    panels[k]['northing']=[st,v-t*st]
    import numpy as np
    for i,g in polys.items():
     if i.startswith(k):
      shapes[i]=S.set_precision(S.transform(g,lambda X,Y:(np.interp(X,[l,edge,r],[L,end,R]),v+(Y-t)*st),interleaved=False),.0001)
    continue
   for i,g in polys.items():
    if i.startswith(k):shapes[i]=S.set_precision(affine_transform(g,fit),.0001)
  transforms[b].update(panels=panels,seam=seam,sheet=[panels[k]['sheet'] for k in halves],scan_to_game=None)
 void=S.union_all([p for i,p in shapes.items() if '-O' in i])
 ground={};deco=[];slots={'C12-I02','C12-I03','B10-I03','B10-I04','B10-I05'}
 for i,g in shapes.items():
  t=i.split('-')[1][0];r=features[i];family=typ(i,r)
  row=records[i]=dict(id=i,block=b,area=r['zone'],role=t,sheet=r['sheet'],source_polygon=r['src_outline_px'],
   game_id='survey/'+b+'/'+i,disposition='metadata',height_m=None,basis='no separate elevation',material=r['material'],
   treatment='internal annotation',confidence=conf(i,r),discrepancy=remaining(i,t),world=geom(g),address=r['address_map'],
   historical_reading=r['details'],sources=r.get('source_ids','D08 D09'),verified_weekend=False)
  if i=='D4W-P02':row['discrepancy']+=' Commerce height extended to 905 Jackson provisionally.'
  if i=='D4W-P03':row['discrepancy']+=' Seven grouped bays informed by D247 (1978). No later signage.'
  if i=='A10-X02':row['discrepancy']+=' Thin canopy only. No 1948 enclosure.'
  if i=='C2-P11':row['discrepancy']+=' Preserved Phase 7 interactive shop shell. Corner extends beyond D08 wall to existing entrance.'
  if i in reg.get('gis_cuts',{}):row['discrepancy']+=' GIS export trim retained.'
  if i in exclude or i in omit:
   row.update(disposition='excluded' if i in exclude else 'withheld',treatment='no extrusion');continue
  if i in ('F7E-X01','F7E-X02'):
   # Use the longer outward edge for the column line. Keep steps at ground
   # level and use identical centers for rendering and collision tests.
   additem(i,g,13.716,0,'portico',10.9)
   port=meshes[-1][1];pts=port['p']
   a1,a2=max(zip(pts,pts[1:]+pts[:1]),key=lambda e:math.dist(*e) if (e[0][0]>e[1][0] if i.endswith('1') else e[1][1]>e[0][1]) else 0)
   port['front']=[a1,a2]
   port['columns']=[[round(x+(u-x)*t,4) for x,u in zip(a1,a2)] for t in (.09,.36,.64,.91)]
   row.update(disposition='projection',height_m=13.716,treatment='pediment, four columns and low steps',basis='D268 portico. Inferred column proportions and peak tied to the D08 eave.')
   continue
  if i=='F7E-I01':
   cap=g.intersection(shapes['F7E-P01'])
   assert abs(cap.area-g.area)<.01
   additem(i,cap,20.116,0,'sanctuaryRoof',13.716)
   row.update(disposition='roof detail',height_m=20.116,basis='45 ft eave + estimated 6.4 m drum and cap. Finish unverified.',treatment='dome over F7E-P01',discrepancy='D08/D09 metal, D144 bronze, D268 green tile. Neutral placeholder. Apex number unreadable.')
   continue
  if i=='F5W-X02':
   additem(i,g,26.822,0,'reserveEntry',18.9)
   meshes[-1][1]['columns']=[[716.12,round(-197.12-2.13*j,3)] for j in range(4)]
   row.update(disposition='projection',treatment='open colonnade with upper return',height_m=26.822,basis='D08 88 ft. Four columns and profiles interpreted from D271. No later grilles.')
   continue
  if i in ('F5W-R01','F5W-R03','F5W-R04','F5W-R05','F5E-R02','F5E-R03','F5E-R04','F5E-R05','F6-R03','F6-R04','F6-R05','F6-R07','F8-R02','F8-R04'):
   additem(i,g,3.65,0,'motor',3.47)
   row.update(disposition='open shelter',height_m=3.65,treatment='open-sided roof on posts',basis='Inferred clearance 3.47 m, provisional roof depth 0.18 m')
   continue
  if i=='F6-R01':
   row.update(treatment='steel chute, no vertical support evidence')
   continue
  if i=='F8-X01':
   row.update(treatment='unresolved strip or fire wall, no canopy assumed')
   continue
  if i=='E8-O01':
   row['discrepancy']='D09 flats vs D08 parking. Neither occupation assigned on the target date. No paving or stalls.'
  if i=='E7-X01':
   additem(i,g,8.11,0,'gaslink',4.45)
   row.update(disposition='projection',treatment='glazed second-floor link open below',height_m=8.11,basis='Second floor per D08. Level height inferred.')
   continue
  if i in ('D4Cb-X01','E4Cb-X01'):
   additem(i,box(483.32,-88 if b=='D4C' else -100.65,488.17,-75.46 if b=='D4C' else -88),38.71,0,'skybridge',35.04)
   row.update(disposition='projection',height_m=38.71,treatment='joined Santa Fe bridge, one shared span',basis='D08 tenth to eleventh level. Alignment and depth inferred at the Jackson crossing.')
   continue
  if i in tiers.flat:
   row.update(disposition='metadata',treatment='no separate upper mass',discrepancy=tiers.flat[i]);continue
  if t in 'PR':
   n,h,basis=height(i,r)
   if i in {'C7-R07','B8E-R03','D3E-P04','B11-R05','C1-R01'}:base=3.45
   else:base=0
   if i=='F5E-P06':
    base=3.84
    basis+=' with open lower level. Inferred 3.84 m clearance on posts.'
   if i=='F5W-P01':
    family='reserve';basis='94 ft main mass. Seven levels including the two 1940 floors. Eighth mark unresolved.'
   if i=='F5E-P15':basis='Earlier D09 22 ft, uncertain persistence.'
   if i=='B8W-P13' and choices['wilson_1513']=='predecessor':family='brick'
   row.update(disposition='predecessor envelope' if basis.startswith('D09') else ('primary mass' if t=='P' else 'accessory mass'),
     height_m=h,basis=basis,treatment=family)
   body=g.difference(void)
   if b=='C2':
    # Existing interactive store shell is kept at full scale at 601 Commerce.
    shop=box(12,12,24.8,24.8)
    if body.intersection(shop).area>0:
     row['treatment']+=' / inset playable Skillern corner, Phase 7 height override'
     body=body.difference(shop)
   ground[i]=[body,h,n,family,base]
  elif t=='O':
   parking=i=='F8-O01' or i not in ('E8-O01','F7E-O01','F7E-O03','F7W-O02') and 'do not infer' not in r['details'].lower() and 'parking' in r['details'].lower() and 'edge' not in r['details'].lower()
   row.update(disposition='preserved opening',treatment='parking' if parking else 'unbuilt ground',basis='no building')
   if parking:additem(i,g,.164,0,'parking')
  elif t=='X':
   if 'local' in reg and i not in ('E4E-X01','E4E-X03','F7E-X05') and not re.search('canopy|cover|open loading porch|overhang|fire escape|iron and glass',r['details'],re.I):
    row['treatment']='projection metadata, vertical form unverified';continue
   if 'symbol only' in r['details'] or 'frontage mark' in r['details'] or 'stair outline' in r['details']:
    row.update(treatment='projection mark without supported vertical form');continue
   style='escape' if re.search(r'\bFE\b|escape|ladder',r['details'],re.I) else 'awning'
   if i in ('C9-X03','C9-X04','B10-X01'):style='awning'
   deco.append((i,g,style))
 # Alternate earlier envelopes occupy only the removed addition, never a documented parking lot.
 if b=='D6E':
  from shapely.affinity import rotate
  for alt in reg['D6E_comparison']:
   attr=alt['properties'];i=attr['id']
   row=dict(id=i,source=attr,block=b,confidence='unresolved',disposition='comparison only')
   predecessors.append(row)
   if not choices.get('D6E_comparison',True) or not attr.get('feet'):continue
   raw=project(shape(alt['geometry']),4326,32614)
   p=into(affine_transform(rotate(raw,-reg['axis_deg'][b],origin=(0,0)),[1,0,0,-1,0,0])).intersection(shapes['D6E-P01'])
   assert p.area>0.1,(i,p.area)
   h=round(float(attr['feet'])*.3048,3)
   ground[i]=[p,h,int(attr['stories']),'works' if i.endswith(('02','03')) else 'brick',0]
   row.update(disposition='D09 provisional earlier envelope',height_m=h,world=geom(p))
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
  tiers.tiered(b,i,p,h,n,f,y,shapes,records,additem)
 # Relative equipment marks are clipped to supported roof sections; no invented lift towers from text.
 for i,g in shapes.items():
  if i not in exclude|omit and '-I' in i and (i.startswith('E4W-') and features[i]['feet_low'] or features[i].get('feet_basis') in ['relative','relative rise','equipment'] or i=='C9-I82'):deco.append((i,g,'roof'))
 if b=='F5W':
  for k,parent,dy in [('F5W-I01','F5W-P01',1.829)]+[('F5W-I%d'%j,'F5W-P05',1.524) for j in [19,20,21]]:
   shell,base,*_=ground[parent]
   cap=shapes[k].intersection(shell);top=round(base+dy,3)
   additem(k,cap,top,0,'glass' if k!='F5W-I01' else 'attic',base)
   records[k].update(disposition='roof detail',height_m=top,basis='Local D08 100 ft western mark. Extent approximate, no full extra floor.' if k=='F5W-I01' else 'Mapped 5 ft raised wired glass, extent approximate',treatment='western roof' if k=='F5W-I01' else 'raised glazing')
 if b in ('E6','E7'):
  for k,parent,kind,dy in ([('E7-I12','E7-P13','roof',3.12)] if b=='E7' else [('E6-I%02d'%j,'E6-P02' if j<10 else 'E6-P05','glass',.16) for j in [2,3,11,12]]):
   body,y0,*_=ground[parent];cap=shapes[k].intersection(body);top=round(y0+dy,3)
   if cap.area>.04:
    additem(k,cap,top,0,kind,y0)
    records[k].update(disposition='roof detail',height_m=top,basis='Mapped wired glass, inferred curb' if kind=='glass' else 'D08 roof house. Rise and extent approximate.',treatment=kind)
 if b=='E4C':
  k='E4Cb-I01';cap=shapes[k].intersection(ground['E4Cb-P01'][0])
  additem(k,cap,43.18,0,'studio',37.186)
  records[k].update(disposition='roof detail',height_m=43.18,basis='D103 paired hipped wings. Estimated 6 m rise above 122 ft.',treatment='two hipped wings and flat connector')
 if b=='D6W':
  k='D6W-I01';cap=shapes[k].intersection(ground['D6W-P01'][0])
  additem(k,cap,65.82,0,'roof',62.179)
  records[k].update(height_m=65.82,basis='D257 penthouse, inferred 3.64 m rise above 204 ft',disposition='roof detail',treatment='19th level')
 if b=='C1':
  host=next(r for p,r in meshes if r['id']=='C1-P01')
  host['turrets']=[]
  for j in range(2,10):
   i=f'C1-I{j:02}';g=shapes[i]
   host['turrets'].append([round(g.centroid.x,3),round(g.centroid.y,3),round(math.sqrt(g.area/math.pi),3)])
   records[i].update(disposition='merged into C1-P01',treatment='mapped turret center and radius, Phase 7 conical crown estimate',height_m=34.65,basis='Phase 7 roof profile')
 basemesh=[(p,r) for p,r in meshes if r['n']]
 for i,g,style in deco:
  row=records[i];r=features[i]
  if style=='roof':
   carrier,maxrow=max(basemesh,key=lambda pr:g.intersection(pr[0]).area)
   a=g.intersection(carrier);y=maxrow['h'];h=round(y+float(r['feet_low'])*.3048,3)
   if i=='E4W-I05':h=round(91*.3048,3)
   if i=='C9-I82':h=round(190*.3048,3)
   if a.area<.02 or h<=y:continue
   if i=='B7W-I03':style='dome'
   additem(i,a,h,0,style,y)
   row.update(disposition='roof detail',height_m=h,basis='D08 '+r['feet_mark']+' ft '+('absolute elevation' if i=='E4W-I05' else 'above 80 ft roof' if b=='E4W' else r.get('feet_basis','')),treatment=style)
  else:
   carrier,pr=min(basemesh,key=lambda pr:g.distance(pr[0]))
   if g.distance(carrier)>.8 and i not in ('E4E-X01','E4E-X02','E4E-X03'):
    row.update(treatment='detached outline, attachment unresolved');continue
   h=3.79 if i in ('E4E-X01','E4E-X02','E4E-X03') else round(min(4.09,pr['h']-.25),3) if style=='awning' else pr['h']-.4
   a=g.difference(occupied)
   if a.area<.06:row.update(treatment='within wall envelope');continue
   additem(i,a,h,0,style,h-.17 if style=='awning' else 3.27)
   row.update(disposition='projection',height_m=h,basis='parking shade on posts, assumed 3.79 m' if i.startswith('E4E-') else 'inferred from host '+pr['id'],treatment=style)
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
     if b=='F8' and ((nx<-.7 and mid.x<1081) or (nz<-.60 and mid.y< -209)):street=True
     if b in ('A9N','A9S') and abs(nx)>.5 and abs(nz)>.5:street=True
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
  if row['role'] in 'PR' and i not in exclude|omit and i not in tiers.flat:assert row['mesh_keys'],i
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
  if att.get('group')=='Sites' and name in ['Bell','Interurban','Santa Fe 1 offices','Santa Fe 1 warehouse','Dallas Power and Light','Baker Hotel','501 Elm','Old Red','Criminal Courts','County Records','Adolphus original','1917 extension','1926 wing','Adolphus arcade block','Neiman Marcus','Mercantile National Bank','Wilson','Magnolia','Titche-Goettinger','Kirby','Municipal Building']:continue
  if name in ['Mercantile clock','Pegasus']:
   f['geometry']['coordinates']=[902.5,44] if name.startswith('M') else [728.4,38.9]
  keep.append(f)
 for b,items in models.items():
  for item in items:
   k=item['id'];props={'asset':k,'group':'Sections','evidence':'D09' if '1921' in k or '-ALT' in k else 'D08 / '+b,'confidence':records.get(k,{}).get('confidence','unresolved')}
   keep.append({'type':'Feature','properties':props,'geometry':{'type':'Polygon','coordinates':[r+r[:1] for r in [item['p']]+item.get('holes',[])]}})
 layer['features']=keep;dump(basefile,layer)
 print('sites',sum(f['properties'].get('group')=='Sites' for f in keep))

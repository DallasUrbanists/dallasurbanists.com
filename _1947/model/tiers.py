"""Rare 1947 profiles on the south side. Elevations are metres above the street."""
import shapely as S
from shapely.geometry import box

# Explicit roofs replace portions of the larger parent envelope. No interior
# symbol is assumed to be an independent building. Keep IDs on the source shells.
style={
 'E6-P02':'hotel','E6-P11':'brick','E7-P01':'exchange','E7-P13':'lonegas','E8-P02':'exchange',
 **{'E7-P%02d'%j:'gas' for j in range(4,12)},
 'E4Cb-P01':'santatwo','E4Cb-P02':'works','E4Cb-P04':'works','E4Ca-P06':'works',
 **{'E4W-P0%d'%k:'cotton' for k in (1,2,3)},
 'D4Ca-P01':'works','D4Ca-P06':'works','D4Cb-P01':'santafe','D4Cb-P02':'freight',
 'D4K-P01':'hotel','D4E-P02':'works','D4E-P07':'works','D5E-P01':'works',
 'D5C-P02':'power','D5C-P03':'power','D5W-P01':'baker','D5W-P02':'baker',
 'D6W-P01':'allen','D7-P07':'carnegie','D8-P10':'bluitt',
 'E5E-P01':'interurban','E5E-P02':'interurban','E5E-P03':'works',
 'E5W-P01':'exchange','E5W-P02':'works','E5W-R01':'bell',
 **{'E5W-P%02d'%k:'bell' for k in range(3,9)},
 **{'D5W-P%02d'%k:'office' for k in [7,8,9,11,14]}}
flat={'F6-R01':'Steel chute. No mapped enclosed mass.','E8-R02':'Barbecue pit. Vertical form unknown. No additional building.','E5W-R02':'Subbasement only. Access strip left clear at grade.',
 'D5W-R01':'26 ft cooling frame extent and support uncertain. Service court remains open.',
 'D5C-R01':'Three courts or stalls without a secure roof. No enclosure.',
 'D7-R05':'Possible booth, extent and use unresolved.',
 'E5E-R04':'Uncertain below-grade portion. No verified above-ground volume.'}
estimates={'E5W-R01':(14,184,'Adjoining Bell wing, assumed equal top'),
 'D4Cb-P01':(20,286,'D08 286 ft. D99 20 levels including attic. D147 counts 18.'),
 'E5E-R01':(1,20,'Provisional tie to the mapped 20 ft concourse'),
 'E5E-R02':(1,20,'Provisional tie to the mapped 20 ft concourse')}
def tiered(b,i,p,h,n,f,y,shapes,records,add):
 def piece(k,outline,H,levels,treatment,reason,base=0):
  nonlocal p
  cut=p.intersection(outline)
  if cut.area<.003:return
  p=p.difference(cut)
  add(k,cut,H,levels,treatment,base)
  if i!=k:records[k].update(disposition='linked tier',treatment=treatment,height_m=H,basis=reason)
 if i in ('D4E-P08','D4K-P01'):
  for k in (['D4E-I18','D4E-I19'] if b=='D4E' else ['D4K-I08','D4K-I09']):
   piece(k,shapes[k],4.2,1,'slot','Upper light court above a provisional ground floor')
 if i in ('E6-R05','E7-R04','E7-R05','E7-R06'):
  add(i,p,3.64,0,'motor',3.46)
  records[i].update(disposition='open shelter',treatment='open parking or wash bay',height_m=3.64,basis='Estimated light canopy clearance')
  return
 if i in ('E8-P01','E8-P07'):
  k='E8-I03' if i=='E8-P01' else 'E8-I15'
  piece(k,shapes[k].buffer(.24,join_style=2),h,2,f,'First level open. Elevation of vault or upper return inferred.',4.1)
 if i=='E4E-P04':
  for k in ('E4E-I04','E4E-I05'):piece(k,shapes[k],4.2,1,'slot','Second floor light court. Roof elevation estimated')
 if i=='E4E-P01':
  piece(i,box(625,-105,645,-99),h,n,f,'',3.7)
  records[i]['discrepancy']+=' North-side garage opening depth estimated.'
 if i=='E4Cb-P01':
  for k in ('E4Cb-I02','E4Cb-I03','E4Cb-I04','E4Cb-I16'):
   piece(k,shapes[k].buffer(.56,join_style=2),h,n,f,'Open freight bay below continuous 122 ft shaft. 4.45 m clearance estimated.',4.45)
 if i=='D4Ca-P02':
  a,z,x,v=p.bounds
  piece(i,box(a-1,z-1,x+1,z+.33*(v-z)),h,2,f,'',4.45)
  records[i]['discrepancy']+=' Open first floor at rear. Depth estimated.'
 if i=='D5W-P14':
  piece('D5W-I01',shapes['D5W-I01'],39.624,11,'office','D08 130 ft annex inside the 118 ft base outline')
  piece('D5W-I02',shapes['D5W-I02'],31.8,9,'office','Inferred lower west step, exact elevation unresolved')
 if i=='D5C-P03':
  # Read the mapped shoulder lines before allocating the intermediate podium.
  # The 239 foot crest location is less certain than its elevation.
  ctr=shapes['D5C-I01'];l,t,r,d=ctr.bounds
  piece(i,ctr.intersection(box(l+.16*(r-l),t+.2*(d-t),r-.16*(r-l),d-.18*(d-t))),h,n,f,'')
  for j,ft in enumerate([219,112,132,112,132,112,45,45],1):
   k='D5C-I%02d'%j
   piece(k,shapes[k],round(ft*.3048,3),{219:17,112:8,132:10,45:3}[ft],f,'D08 %d ft shoulder within D5C-P03'%ft)
  records[i]['discrepancy']+=' 239 ft crest footprint estimated inside 219 ft center. Remaining lower roof tied to 45 ft podium.'
  h,n=13.716,3
 if i in ('E5E-P01','E5E-P02'):
  # Keep the ticket hall continuous at grade. The upper notch opens toward
  # the south yard, maintaining a 20 ft canopy across the hall.
  opening=shapes['E5E-I25'].union(shapes['E5E-I26'])
  # The return on the shaft protrudes 46 mm beyond the waiting room
  # outline. Carry the mapped hall over the wall thickness to its yard bay.
  piece('E5E-I26',shapes['E5E-I26'].union(box(815.8,-128.3,820.1,-127)),6.096,1,'hallroof','D55 seven-bay recess over D08 20 ft hall, depth approximate',5.78)
  piece('E5E-I25',opening,h,7,'interurban','Upper volume carried across open 20 ft waiting room. 96 ft roof',5.78)
 if i=='E5E-R02':
  piece(i,shapes['E5E-R08'].envelope.buffer(.035).envelope.union(box(815.8,-133,820.1,-126)),6.096,1,'hallroof','',5.78)
  records[i]['discrepancy']+=' Inferred yard entrance aligned with R08. Room boundaries approximate.'
 if i=='D4E-R04':
  y=3.95;records[i]['treatment']='open bay'
 if i.startswith('E5E-R') and int(i.split('R')[1])>=5:
  # Six aerial coverings. No building walls or ground obstruction.
  f='shed' if i[-1] in '567' else 'link'
  y=4.74 if f=='shed' else 4.22;h=y+.19
  records[i].update(height_m=h,disposition='open shelter',treatment=f,basis='D08 wood on steel roof, inferred eave clearance')
 if p.area>.0001:add(i,p,h,n,f,y)

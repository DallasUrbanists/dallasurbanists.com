# Run from _maple after updating the film's walkshed or route artwork.
from pathlib import Path
import json,re
from pyproj import Transformer
data=json.loads(Path('public/data/map.json').read_text(encoding='utf8'))
svg=Path('public/media/neighborhood/walk.svg').read_text()
forward=Transformer.from_crs(4326,26914,always_xy=True)
inverse=Transformer.from_crs(26914,4326,always_xy=True)
e,n=forward.transform(-96.82395337688531,32.812564323117286)
def ll(x,y):
 lon,lat=inverse.transform(e+x,n+y)
 return [round(lat,7),round(lon,7)]
def lines(paths):
 return [[ll(*pt) for pt in line] for line in paths]
# SVG y increases southward. Each M starts a disconnected path.
routes=[]
for m in range(1,16):
 d=re.search(f'id="minute{m}" d="([^"]+)"',svg)[1]
 for path in d.split('M')[1:]:
  routes.append([ll(float(x),-float(y)) for x,y in (pair.split() for pair in path.split('L'))])
out=dict(start=ll(*data['start']),boundary=lines(data['w15']),maple=lines(data['maple']),routes=routes)
Path('public/data/walk-map.json').write_text(json.dumps(out,separators=(',',':')))

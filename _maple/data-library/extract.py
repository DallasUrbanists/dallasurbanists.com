# Read-only release preparation. Extract public tables and aggregate injury counts only.
from pathlib import Path
import csv,json,sys,io,collections
r=Path(sys.argv[1])
cap='SUMO - Maple traffic and school pickup/24 hour capacity - updated four lanes - 2026-12-17/'
sumo='SUMO - Maple traffic and school pickup/'
area='Neighborhood Context - Maple Lawn and Crash Course shots/Neighborhood Context/research/'
biz='Business activity - Mixed beverage sales and former merchants/01 Annual receipts/'
crash='Part 4 - Reported injuries and timeline 070-075/'
out=Path('input')
out.mkdir(exist_ok=True)
def data(file):
 return (r/file).read_text(encoding='utf-8-sig')
def write(file,rows):
 with (out/file).open('w',encoding='utf-8',newline='') as f:csv.writer(f).writerows(rows)
def get(file):return list(csv.reader(io.StringIO(data(file))))
for name,file in {
 'hawthorne':'Hawthorne - observed traffic at 5 PM - DJI 0002/Timed vehicles.csv',
 'sunshine':'Part 4 - Travel, school demand and evidence checks/Sunshine Cleaners routes/Segment calculations.csv',
 'retail':'Maple history - commerce and roadway evolution/1953 retail comparison.csv',
 'composition':'Maple history - commerce and roadway evolution/1953 retail composition.csv',
 'annual':biz+'Annual totals.csv','monthly':biz+'Monthly receipts.csv',
 'calls':sumo+'Cross-study review 2026-12-17/Scheduled calls.csv',
 'capacity':cap+'capacity.csv','demand':cap+'Input demand check.csv',
 'forecast':sumo+'Full corridor - four cases - 2026-12-17/Comparison.csv',
 'ambulance':'Ambulance access and roadway animation - Blender methods/02 Motion data and checks/Timeline markers.csv'}.items():
 rows=get(file)
 print(name,len(rows)-1,len(rows[0]))
 write(name+'.csv',rows)
records=get(crash+'Injury crashes.csv')[1:]
assert len(records)==109==len({row[0]for row in records})
counts=collections.Counter((row[1][:4] if row[1][4]=='-' else row[1].split('/')[-1][:4],row[2])for row in records)
(out/'injury.json').write_text(json.dumps([[y,s,n] for (y,s),n in sorted(counts.items())]))
(out/'Horizon.geojson').write_text(data(area+'Horizon.geojson'),encoding='utf8')

for lang in ('en','es'):
 f=r.parent/'04 Rendered Scenes'/f'Maple Avenue Safety - YouTube Upload - 1440p.{lang}.srt'
 (out/f'maple-{lang}.srt').write_bytes(f.read_bytes())

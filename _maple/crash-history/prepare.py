"""Build the public crash index from the Maple research library. No reports or person identifiers are read.
Run with python prepare.py LIBRARY OUTPUT.json. Requires pyproj.
"""
import csv, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
from pyproj import Transformer

lib, out = map(Path, sys.argv[1:])
source = lib / 'Maple fatality markers - Earth Studio and EffectCraft/01 Cases and sources'
dec = lib / 'Crash records - Maple 2026 and Kings Road/CRIS update 2026-12-21'
reel = lib / 'Crash reconstructions - Lucas Kings and Hawthorne'
loop = reel / '06 Hawthorne - November 30 insert'
audit = lib / 'Maple crash audit and annual charts - November 2026 snapshot/02 Crash data'
def rows(path, skip=0):
    with path.open(encoding='utf-8-sig', newline='') as f:
        for i in range(skip): next(f)
        return list(csv.DictReader(f))
def by_id(path, field='Crash ID'):
    return {x[field].removeprefix('CRIS-'):x for x in rows(path)}
def clean(v):
    return None if v in (None,'','UNKNOWN','N/A','NO DATA','No Data','NOT APPLICABLE','NOT REPORTED') else v
def integer(n):
    return int(n) if n is not None and str(n).isdigit() else None
def pairs(values):
    return {k:v for k,v in values.items() if v is not None and v!='' and v!=[]}
def read_addr(x):
    return ' '.join((x or '').title().split())
def numtime(v):
    n=str(v).zfill(4)
    return n[:2]+':'+n[2:]

features = json.loads((source/'Maple_Avenue_Crashes_and_Fatalities_2001_2026.geojson').read_text('utf-8-sig'))['features']
base = {f['id'].removeprefix('CRIS-'):f for f in features}
latest = by_id(dec/'Candidates.csv')
dec_ids = by_id(dec/'Corridor.csv')
frozen = by_id(lib/'Maple crash counts and business evidence - R02/Crash register.csv','ID')
screen = by_id(audit/'Maple_Avenue_CRIS_2016_2026.csv')
case_audit = by_id(audit/'Maple_Avenue_Case_Audit.csv')
first = by_id(audit/'Maple_crash_data_2018_2026.csv')
pedestrian = by_id(lib/'Pedestrian injuries - Knight to Hawthorne/CRIS matches.csv')
serious = by_id(lib/'Suspected serious injuries - Maple 2016 to 2026/Case fields.csv')
film_injury = by_id(lib/'Part 4 - Reported injuries and timeline 070-075/Injury crashes.csv')
primary = set(screen)|{key for key,d in dec_ids.items() if d['Street Name']=='MAPLE AVE'}
people = defaultdict(list)
for x in rows(reel/'04 Crash records and fatalities/Fatalities by person.csv'):
    people[x['Feature'].removeprefix('CRIS-')].append([x['Role'],integer(x['Age'])])
replay = by_id(loop/'Maple Avenue - Loop v2 - Case staging.csv','Case ID')
white = {k:v for k,v in replay.items() if v['Return treatment']=='White reconstruction'}
motion=defaultdict(list)
for unit in rows(loop/'Reel v3 - Vehicle evidence/Maple Avenue - Loop v3 - Vehicle register.csv'):
    key=unit['Case ID']
    assert int(unit['Contact frame'])==int(white[key]['Contact frame'])
    for note in (unit['V2 role review'],unit['Assumptions']):
        if clean(note) and note not in motion[key]:motion[key].append(note)
assert set(motion)==set(white)
vehicles=defaultdict(dict)
for x in rows(dec/'Units.csv',9)+rows(loop/'Reel v3 - Vehicle evidence/v3_unit_selected.csv'):
    key,num=x['Crash ID'],x['Unit Number']
    vehicle=vehicles[key].setdefault(num,{})
    vehicle['number']=num
    for k,v in [('unit','Unit Description'),('type','Vehicle Body Style'),('year','Vehicle Model Year'),
        ('make','Vehicle Make'),('model','Vehicle Model Name'),('direction','Vehicle Travel Direction'),
        ('involved','First Harmful Event Involvement'),('factor','Contributing Factor 1'),('hitRun','Vehicle Hit and Run Flag')]:
        value=clean(x.get(v))
        if value and not value.startswith(('99 -','95 - UNKNOWN')):vehicle[k]=value
for x in rows(dec/'Persons.csv',9):
    key,num=x['Crash ID'],x['Unit Number']
    v=vehicles[key].get(num)
    if v and clean(x.get('Person Type')):
        person=x['Person Type']+' / '+x['Person Injury Severity']
        v['occupants']=v['occupants']+' | '+person if 'occupants' in v else person
trans=Transformer.from_crs(4326,26914,always_xy=True)
e0,n0=trans.transform(-96.82395337688531,32.812564323117286)
def project(lon,lat):
    if not lat or not lon:return None
    e,n=trans.transform(lon,lat)
    return [round(e-e0,1),round(n-n0,1)]
db=[]
# The police and research IDs refer to one crash even where FARS or the map
# separately feature each person killed. Keep original location decisions.
for key in sorted(set(base)|set(latest)):
    feature=base.get(key,{})
    p=feature.get('properties',{})
    new=latest.get(key,{})
    fields={}
    for record in (case_audit.get(key),first.get(key),screen.get(key),pedestrian.get(key),serious.get(key),new):
        if record:
            fields.update({k:v for k,v in record.items() if clean(v) is not None})
    def get(k):return clean(fields.get(k))
    if p and new:assert p['crash_date']==new['Crash Date']
    date=get('Crash Date') or p['crash_date']
    geo=(feature.get('geometry') or {}).get('coordinates')
    lon,lat=(float(get('Longitude')),float(get('Latitude'))) if get('Longitude') and get('Latitude') else geo or (None,None)
    killed=integer(get('Crash Death Count')) or p.get('people_killed') or 0
    severity='K' if killed else (get('Crash Severity') or p.get('crash_severity') or '99').split(' ')[0]
    addr=read_addr(get('Street Name') or p.get('street'))
    intersect=read_addr(get('Intersecting Street Name') or clean(p.get('cross_street')))
    number=get('Street Number')
    if number in ('0','9999'):number=None
    location=p.get('location') or (addr+' & '+intersect if intersect and intersect!=addr else ((number+' ') if number else '')+addr)
    if key=='15610471':location='Alley near Maple & Arroyo'
    if key=='21751799':location='Maple Ave & Kings Rd'
    if key=='21779582':location='Maple Ave & Hawthorne Ave'
    status=p.get('corridor_status','exclude')
    if key in dec_ids or key in primary:status='include'
    if key in ('15610471','18644418','18813906'):status='nearby'
    if status=='likely_exclude':status='outside'
    if status=='exclude':status='outside'
    event=get('First Harmful Event') or p.get('first_harmful_event')
    roles=' '.join(str(x.get('unit','')) for x in vehicles[key].values())+str(get('People'))+str(people[key])+str(event)
    modes=[]
    if key in pedestrian or 'PEDESTRIAN' in roles.upper():modes.append('walk')
    if 'PEDALCYCLIST' in roles.upper() or 'PEDALCYCL' in roles.upper():modes.append('bike')
    if 'MOTORCYCL' in roles.upper() or any('MOTORCYCLE' in v.get('type','') for v in vehicles[key].values()):modes.append('moto')
    s=white.get(key,{})
    if s:assert date==s['Date']
    facts=pairs({field:get(k) for field,k in [('street','Street Name'),('block','Street Number'),('cross','Intersecting Street Name'),
        ('junction','Intersection Related'),('at','At Intersection Flag'),('road','Roadway Relation'),('light','Light Condition'),
        ('weather','Weather Condition'),('limit','Speed Limit'),('school','Active School Zone Flag'),('base','Road Base Type'),
        ('bridge','Bridge Detail'),('nearest','nearest_named_junction'),('endpoint','closest_endpoint'),
        ('factors','Contributing Factors'),('codes','Factors'),('participants','People'),('hitRun','HitRunFlag')]})
    if facts.get('codes') and not facts['codes'].replace('No Data','').replace('|','').strip(): del facts['codes']
    for name,k in [('distance','maple_distance_m'),('junctionDistance','nearest_named_junction_m'),('endDistance','endpoint_distance_m')]:
        if get(k):facts[name]=round(float(get(k))/0.3048)
    # Preserve the dates and placement uncertainty in the federal file. The film
    # sometimes uses an editorial marker where the original has no coordinates.
    if key=='FARS-2015-481273':
        vehicles[key]['1']=dict(unit='Motor vehicle',make='Chevrolet',model='Silverado 1500 Crew Cab',year='2013',type='Pickup')
    raw=p.get('source_records',{})
    if not get('Case ID'):
        fields['Case ID']={'15610471':'041021-2017','18644418':'219285-2021','18813906':'046581-2022','20099164':'039896-2024'}.get(key)
    federal={k:v for k,v in raw.get('historical_fars',{}).items() if k.lower() not in ('latitude','longitud','longitude') and clean(v)}
    record=pairs(dict(id=key,date=date,time=numtime(get('Crash Time')) if get('Crash Time') else p.get('local_time'),
        location=location,xy=project(lon,lat),coords=[round(lat,6),round(lon,6)] if lat and lon else None,
        sev=severity,killed=killed,injured=integer(get('Crash Total Injury Count')) if get('Crash Total Injury Count') else p.get('people_injured'),
        serious=integer(get('Crash Suspected Serious Injury Count')),minor=integer(get('Crash Non-Suspected Serious Injury Count')),
        possible=integer(get('Crash Possible Injury Count')),status=status,person=people[key],event=event,modes=modes,
        collision=get('Manner of Collision'),facts=facts,vehicles=list(vehicles[key].values()),
        case=get('Case ID') or ('168011-2026' if key=='21751799' else None),
        fars=p.get('fars_case_id'),url=p.get('source_url'),more=p.get('additional_source_url'),
        reason=p.get('audit_reason'),december=new.get('Screen'),evidence=p.get('evidence'),narrative=p.get('narrative'),
        federal=federal or None,screening=raw.get('polygon_candidates',{}).get('review_reason'),
        staging=motion.get(key),sequence=s.get('Recorded event or report sequence'),
        primary=1 if key in primary else None,film=1 if key in frozen else None,
        study=1 if key in film_injury else None,source=p.get('source_datasets'),
        replay=[int(s['Contact frame']),float(s['From left %']),float(s['From top %'])] if s else None))
    assert location and len(record['time'])==5 and severity in ['A','B','C','K','N','99'],record
    assert len(people[key])==killed,(key,killed,people[key])
    db.append(record)
db.sort(key=lambda r:(r['date'],r['time'],r['id']),reverse=True)
ids={x['id'] for x in db}
assert len(ids)==len(db)
for table in (frozen,primary,dec_ids,white,serious,pedestrian,film_injury,case_audit,first):
    assert not set(table)-ids
assert len(primary)==685 and len(white)==88
out.write_text(json.dumps(db,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
print('Unique',len(ids),'positions',sum('xy' in r for r in db),'missing', [r['id'] for r in db if 'xy' not in r])
print(Counter(x['status'] for x in db),Counter(x['sev'] for x in db))
print('Deaths',sum(r['killed'] for r in db),'record range',db[-1]['date'],db[0]['date'])

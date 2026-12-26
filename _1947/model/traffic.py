"""Seventh alignment study. All placements, times, turns and blocks are design geometry in meters."""
from pathlib import Path
from math import pi, cos, sin, dist
import subprocess as sp, json, os, xml.etree.ElementTree as ET
os.chdir(Path(__file__).parent)
def save(n,s):
    Path(n).write_text(s,encoding='utf8')
def run(*args):
    sp.run(args,check=True)
# Track chainage increases toward Young. The three curves are tangent to the straight sections.
def arc(cx,cz,angle,sign):
    return [(round(cx+16*cos(angle+sign*pi*i/128),5),round(cz+16*sin(angle+sign*pi*i/128),5)) for i in range(65)]
rail=[(998,90.1),*arc(101.9,74.1,pi/2,1),*arc(69.9,18.1,0,-1),*arc(13.9,-13.9,pi/2,1),(-2.1,-385)]
length=sum(dist(a,b) for a,b in zip(rail,rail[1:]))
offset=88
span=length-offset-152
# The passenger position is opposite the forward door on the outbound car.
points=[('Main & Ervay',910,90.1),('Main & Stone',822,90.1),
        ('Main & Akard',734,90.1),('Main & Field',646,90.1),('Main & Murphy',558,90.1),('Main & Martin',470,90.1),
        ('Main & Poydras',382,90.1),('Main & Lamar',294,90.1),('Main & Market',119,90.1),
        ('Commerce & Record',44,2.1),('Record & Jackson',-2.1,-57),('Record & Wood',-2.1,-145),('Record & Young',-2.1,-233)]
stations=[]
features=[]
def feature(kind,coords,**props):
    features.append(dict(type='Feature',geometry=dict(type=kind,coordinates=coords),properties=props))
feature('LineString',rail,asset='Seventh',evidence='D22 D35 D53 D54 D78',confidence='Probable turn at Commerce and Record only. Test alignment.')
for i,(name,x,z) in enumerate(points):
    s=910-x if i<9 else span-233-z
    if i==9:
        s=sum(dist(a,b) for a,b in zip(rail[:131],rail[1:131]))+(69.9-x)-offset
    px,pz=(x-5.7,z+6.45) if i<10 else (x-6.45,z-5.7)
    stations.append(dict(name=name,s=round(s,4),x=px,z=pz,vertical=i>=10))
    feature('Point',[px,pz],asset=name,evidence='D120 D132 - street order only' if i<6 else '',confidence='Illustrative stop')
for a in range(-1,11):
    for b in range(-4,2):
        if a==9 and b==0: continue
        end=164 if a==8 and b==0 else 76
        feature('Polygon',[[[a*88+x,b*88+z] for x,z in [(12,12),(end,12),(end,76),(12,76),(12,12)]]],asset='Block',confidence='Massing only')
# Separate test track and landmark massing for review. No survey coordinates.
for name,x,z,w,d,ids in [('Adolphus original',680,26,24,28,'D48'),('1917 extension',648,24,40,24,'D48'),
                          ('1926 wing',660,49,40,26,'D48'),('Adolphus arcade block',660,70,64,12,'D19 D48'),
                          ('Neiman Marcus',850,44,36,64,'D129 D130 D131 D132'),
                          ('Mercantile National Bank',910,44,36,64,'D72 D134'),
                          ('Wilson',843,131,50,62,'D132 D133'),
                          ('Magnolia',733,28,34,32,'D52'),('Union Terminal',-116,-220,19,71,'D64 D106')]:
    feature('Polygon',[[[x+i*w/2,z+j*d/2] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]]],asset=name,evidence=ids,confidence='Approximate game footprint',group='Sites')
feature('Point',[913,44],asset='Mercantile clock',evidence='D72 D134',confidence='Illustrative center',group='Highlights')
feature('Point',[732,18.8],asset='Pegasus',evidence='D52',confidence='Illustrative center of rotation',group='Highlights')
feature('Point',[-144.84,-234.8],asset='Train boarding',evidence='D64',confidence='Game only',group='Highlights')
for i in range(10):
    dx=-((i+1)//2)*12.4+(4.5 if i%2 else 0)
    feature('LineString',[[round(-151+dx-29*(max(0,z+181)/163)**2,5),z] for z in range(-344,-33,2)],asset='Terminal track '+str(i+1),evidence='D64',confidence='Illustrative axes only',group='Terminal')
save('local.geojson',json.dumps(dict(type='FeatureCollection',features=features)))
routes=[('seventh',rail,'tram',7.7),('commerce',[(-120,-4.8),(1000,-4.8)],'passenger',8),('record',[(4.8,-384),(4.8,208)],'passenger',8)]
nodes,edges='',''
for name,pts,kind,v in routes:
    for end,p in [('0',pts[0]),('1',pts[-1])]:
        nodes+=f'<node id="{name}{end}" x="{p[0]}" y="{p[1]}"/>\n'
    shape=' '.join(f'{x},{z}' for x,z in pts)
    edges+=f'<edge id="{name}" from="{name}0" to="{name}1" spreadType="center" allow="{kind}" speed="{v}" shape="{shape}"/>\n'
save('city.nod.xml','<nodes>'+nodes+'</nodes>')
save('city.edg.xml','<edges>'+edges+'</edges>')
run('netconvert','-n','city.nod.xml','-e','city.edg.xml','--offset.disable-normalization','true','-o','city.net.xml')
save('scenario.rou.xml',f"""<routes>
<vType id="pcc" vClass="tram" length="14.326" width="2.54" accel="1.12" decel="1.25" maxSpeed="7.7" sigma="0" speedFactor="1"/>
<vType id="sedan" vClass="passenger" length="4.72" width="1.82" accel="1.6" decel="2.9" sigma="0" speedFactor="1"/>
<vehicle id="car" type="sedan" depart="0" departSpeed="max"><route edges="commerce"/></vehicle>
<vehicle id="auto" type="sedan" depart="0" departSpeed="max"><route edges="record"/></vehicle>
<vehicle id="620" type="pcc" depart="0" departPos="{offset+7.163}"><route edges="seventh"/>
{''.join('<stop lane="seventh_0" endPos="%.4f" duration="12"/>'%(offset+7.163+q["s"]) for q in stations)}
</vehicle></routes>""")
save('pilot.sumocfg','<configuration><input><net-file value="city.net.xml"/><route-files value="scenario.rou.xml"/></input><time><step-length value="0.1"/><end value="410"/></time></configuration>')
from tempfile import TemporaryDirectory
with TemporaryDirectory() as temp:
    out=Path(temp)/'motion.xml'
    stops=Path(temp)/'stops.xml'
    run('sumo','-c','pilot.sumocfg','--seed','1947','--fcd-output',str(out),'--fcd-output.attributes','id,x,y,speed,distance','--stop-output',str(stops),'--no-step-log')
    events=[e.attrib for e in ET.parse(stops).iter('stopinfo')]
    print(len(events),"SUMO stops")
    samples={k:[] for k in ('620','car','auto')}
    for f in ET.parse(out).iter('timestep'):
        for v in f.iter('vehicle'):
            samples[v.get('id')].append([float(f.get('time')),float(v.get('x')),float(v.get('y')),float(v.get('speed'))])
assert len(events)==len(stations)
legs=[]
for i,(a,b) in enumerate(zip(events,events[1:])):
    sec=round(float(b['started'])-float(a['ended']),2)
    rows=[e for e in samples['620'] if float(a['ended'])<=e[0]<=float(b['started'])]
    s=[0.]
    for v,w in zip(rows,rows[1:]):
        s.append(s[-1]+dist(v[1:3],w[1:3]))
    extent=stations[i+1]['s']-stations[i]['s']
    assert abs(s[-1]-extent)<.35 and abs(sec*10-len(s)+1)<.01
    legs.append(dict(duration=sec,distance=[round(x*extent/s[-1],4) for x in s]))
    print(stations[i]['name'],sec,round(extent,1))
data=dict(rail=rail,span=round(span,4),offset=offset,legs=legs,stations=stations,east=[x[1] for x in samples['car']],north=[x[2] for x in samples['auto']])
save('trips.json',json.dumps(data,separators=(',',':')))
print('run',sum(v['duration'] for v in legs),'distance',span)

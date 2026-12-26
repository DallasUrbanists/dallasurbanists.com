"""Run in Blender background mode. Dimensions from D53, all detailing schematic."""
import bpy,os,math
from math import sin,cos,pi
from pathlib import Path
os.chdir(Path(__file__).parent)
bpy.ops.wm.read_factory_settings(use_empty=True)
red='b8231c'; white='f8eed2'; dark='262d31'; silver='bec4b9'; trim='e7ba63'; green='32665e'
parts={};mats={}
def face(n,c,*points):
    vs,fs=parts.setdefault((n,c),([],[]))
    fs.append(list(range(len(vs),len(vs)+len(points))))
    vs.extend([(x,-z,y) for x,y,z in points])
def box(n,c,x,y,z,w,h,d):
    p=[(x+w*(i-.5),y+h*(j-.5),z+d*(k-.5)) for i in (0,1) for j in (0,1) for k in (0,1)]
    for corners in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]:
        face(n,c,*[p[k] for k in corners])
def disk(n,c,x,y,z,r,d,ax=0):
    def p(i,s):
        a=2*pi*i/20
        return (x+s*d/2,y+cos(a)*r,z+sin(a)*r) if ax==0 else (x+sin(a)*r,y+cos(a)*r,z+s*d/2)
    for i in range(20):
        face(n,c,p(i,-1),p(i+1,-1),p(i+1,1),p(i,1))
        for s in [-1,1]:face(n,c,(x+s*d/2,y,z) if ax==0 else (x,y,z+s*d/2),p(i,s),p(i+1,s))
box('floor','735342',0,.78,0,2.44,.13,13.68)
box('underbody',dark,0,.565,0,2.24,.32,12.35)
box('runner','c39b68',0,.85,0,.73,.016,11.5)
for a in (-1,1):
    for end in (-1,1):
        for z in (3.55,5.33):
            disk('bogies','222427',a*0.742,.356,z*end,.356,.18)
            disk('bogies','62666a',a*.85,.356,z*end,.213,.06)
        for z in [5.09,6.3]:
            box('pillars',white,a*1.23,1.92,z*end,.08,2.19,.09)
        box('step','666461',a*1.01,.545,5.7*end,.52,.15,1.24)
        box('step',trim,a*1.23,.625,5.7*end,.07,.04,1.24)
        box('rail',trim,a*.98,1.95,5.06*end,.042,2.18,.042)
    for y,h,c in [(.56,.25,silver),(1.015,.66,red),(1.378,.075,white),(1.476,.12,red),(1.56,.05,silver),(2.88,.33,white),(3.065,.045,red)]:
        box('sides',c,a*1.235,y,0,.07,h,10.16)
    for i in range(11):
        box('window',white,a*1.221,2.15,(i-5)*1.005,.09,1.18,.075)
    box('window',dark,a*1.236,2.49,0,.063,.046,10.08)
    box('rail',trim,a*.78,2.72,0,.044,.044,9.94)
    for i in range(10):
        z=(i-4.5)*.975
        box('seats',dark,a*.79,1.06,z,.55,.42,.36)
        box('seats',green,a*.79,1.29,z,.735,.15,.5)
        box('seats',green,a*.79,1.537,z-.234,.735,.54,.096)
        box('seats',trim,a*.79,1.818,z-.234,.74,.045,.1)
    # Rounded roof with twelve longitudinal facets
for i in range(16):
    def roof(k,z):
        t=(k/16-.5)*pi
        return (1.266*sin(t),3.075+.36*cos(t),z)
    face('roof',silver,roof(i,-6.76),roof(i,6.76),roof(i+1,6.76),roof(i+1,-6.76))
    for end in (-1,1):face('roof',silver,roof(i,6.76*end),roof(i+1,6.76*end),(0,3.075,6.76*end))
box('roof',white,0,3.035,0,2.45,.075,13.52)
for end in (-1,1):
    p=[(-1.262,6.3),(-1.22,6.6),(-1.07,6.85),(-.83,7.04),(-.55,7.13),(0,7.163),(.55,7.13),(.83,7.04),(1.07,6.85),(1.22,6.6),(1.262,6.3)]
    for y,h,c in [(.46,.12,dark),(.58,.12,silver),(.99,.7,red),(1.38,.08,white),(1.49,.14,red),(1.582,.044,silver),(2.85,.45,white),(3.097,.044,red)]:
        for (x,z),(u,v) in zip(p,p[1:]):
            face('nose',c,(x,y-h/2,z*end),(x,y+h/2,z*end),(u,y+h/2,v*end),(u,y-h/2,v*end))
    for i in [1,3,5,7,9]:
        x,z=p[i]
        box('windshield',white,x,2.11,z*end,.063,1.06,.07)
    for s in (-1,1):
        disk('lamps',dark,s*.737,1.19,7.12*end,.126,.082,1)
        disk('lamps','ffda90',s*.737,1.19,7.177*end,.094,.045,1)
    disk('lamps',silver,0,1.03,7.175*end,.224,.074,1)
    disk('lamps','fff6cb',0,1.03,7.22*end,.173,.05,1)
    box('sign',dark,0,2.868,end*7.13,1.65,.397,.155)
    box('pilot',dark,-.47*end,1.43,end*6.46,.72,.27,.41)
    box('roof',silver,0,3.505,3.1*end,.78,.18,2.1)
for (n,c),(vs,fs) in parts.items():
    if c not in mats:
        mat=bpy.data.materials.new(c)
        mat.diffuse_color=[(int(c[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1]
        mat.use_backface_culling=False
        mats[c]=mat
    me=bpy.data.meshes.new(n)
    me.from_pydata(vs,[],fs);me.update()
    ob=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(ob);me.materials.append(mats[c])
bpy.ops.wm.save_as_mainfile(filepath=str(Path('PCC620.blend').resolve()))
bpy.ops.export_scene.gltf(filepath=str(Path('PCC620.glb').resolve()),export_format='GLB',export_yup=True,export_normals=False)


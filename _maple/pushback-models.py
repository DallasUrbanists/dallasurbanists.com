"""Build two compact, animated, vertex-colored GLB diagrams for the shared viewer.
Run with Python 3 in _maple. No media inputs or video outputs. Dimensions are in feet.
Original scenes illustrating the 04D merge concept and the Kings green-light release.
"""
from pathlib import Path
import math,struct,json
from functools import lru_cache
root=Path(__file__).parent/'public/media'
DURATION=12
rate=12
scale=.108
times=[n/rate for n in range(DURATION*rate+1)]
@lru_cache(None)
def color(rgb):
 return [(int(rgb[i:i+2],16)/255)**2.2 for i in (0,2,4)]
class Mesh:
 def __init__(self):
  self.pts=[];self.cols=[];self.indices=[]
 def block(self,x,y,z,width,depth,height,c,shrink=1,offset=0):
  start=len(self.pts)//3
  for k in range(2):
   for i,j in ((-1,-1),(-1,1),(1,1),(1,-1)):
    self.pts.extend([scale*(x+width*.5*i*(shrink if k else 1)+offset*k),scale*(z+k*height),scale*(y+depth*.5*j*(shrink if k else 1))])
    self.cols.extend(color(c))
  for a,b,c,d in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
   self.indices.extend([start+i for i in (a,b,c,a,c,d)])
class Model:
 def __init__(self):
  self.bin=bytearray()
  self.g=dict(asset=dict(version='2.0',generator='Dallas Urbanists'),scene=0,scenes=[dict(nodes=[])],nodes=[],bufferViews=[],accessors=[],meshes=[],animations=[dict(channels=[],samplers=[])])
  self.time=self.buffer(times,'SCALAR')
 def buffer(self,arr,typ,index=False):
  size={'SCALAR':1,'VEC3':3,'VEC4':4}[typ]
  blob=struct.pack('<'+str(len(arr))+('I' if index else 'f'),*arr)
  n=len(self.g['accessors'])
  self.g['bufferViews'].append(dict(buffer=0,byteLength=len(blob),byteOffset=len(self.bin)))
  self.bin.extend(blob)
  self.g['accessors'].append(dict(bufferView=n,componentType=5125 if index else 5126,count=len(arr)//size,type=typ,min=[min(arr[i::size])for i in range(size)],max=[max(arr[i::size]) for i in range(size)]))
  return n
 def shape(self,m):
  idx=len(self.g['meshes'])
  self.g['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=self.buffer(m.pts,'VEC3'),COLOR_0=self.buffer(m.cols,'VEC3')),indices=self.buffer(m.indices,'SCALAR',True))]))
  return idx
 def put(self,key,mesh,path=None):
  node=len(self.g['nodes'])
  self.g['scenes'][0]['nodes'].append(node)
  self.g['nodes'].append(dict(name=key,mesh=mesh))
  if not path:return
  frames=[path(t)for t in times]
  anim=self.g['animations'][0]
  for kind,vals,typ in [('translation',[scale*v for x,y,z,a in frames for v in (x,z,y)],'VEC3'),('rotation',[v for x,y,z,a in frames for v in (0,-math.sin(a/2),0,math.cos(a/2))],'VEC4')]:
   if kind=='rotation' and not any(f[3] for f in frames):continue
   anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=node,path=kind)))
   anim['samplers'].append(dict(input=self.time,output=self.buffer(vals,typ)))
 def write(self,name):
  self.g['buffers']=[dict(byteLength=len(self.bin))]
  header=json.dumps(self.g,separators=(',',':')).encode()
  header+=b' '*(-len(header)%4)
  data=struct.pack('<4s4I',b'glTF',2,28+len(header)+len(self.bin),len(header),0x4e4f534a)+header+struct.pack('<I4s',len(self.bin),b'BIN\0')+self.bin
  (root/('street-'+name+'.glb')).write_bytes(data)
def car(paint):
 m=Mesh()
 for axle in (-4.8,4.8):
  for side in [-2.82,2.82]:m.block(axle,side,.08,2.65,.68,2.57,'1B2430')
 m.block(0,0,1,15.3,6.05,2.12,paint,.96)
 m.block(-.5,0,3.12,10,5.8,2.13,'214358',.74)
 m.block(-.5,0,5.25,7.4,4.3,.22,paint,.97)
 for side in [-2,2]:
  m.block(7.53,side,1.8,.32,1.25,.85,'FFF5C6')
  m.block(-7.53,side,1.8,.32,1.25,.85,'C82331')
 return m
def build(school):
 scene=Model(); ground=Mesh(); box=ground.block
 ink='36414D';wh='FFFDF0';gold='FFCF36';bike='177D64'
 box(0,0,-2.5,316,110,2,'ABC5A1')
 box(0,0,-.5,316,44,.5,ink)
 for side in [-1,1]:
  box(0,side*27,-.5,316,10,.8,'EADFCC')
  for x in [-138,-93,-49,0,43,86,131]:
   if (school and side==1 and -53<x<0) or (not school and -95<x<-40):continue
   box(x,side*36,-.5,2,2,9,'80563F')
   box(x,side*36,8,12,12,6,'2B7549',1.2)
   box(x,side*36,14,14.4,14.4,7,'559458',.52)
  for x in [-110,0,113]:
   if school and side==1:continue
   box(x,side*46,-.5,42,15,8,'D3B38A' if x else 'C48255')
   box(x,side*46,7.5,44,16,.8,'FFF2D5')
   for i in range(-15,19,7):box(x+i,side*38.4,1.6,5,.5,4.2,'416276')
 models=[scene.shape(car(c))for c in ['FFFEF8','2288E7','D84534','FFD121','73B7AC','DB8551']]
 def put(name,i,fn):scene.put(name,models[i],fn)
 if school:
  for side in [-1,1]:
   box(0,19*side,.04,316,5.8,.03,bike)
   box(0,16*side,.08,316,.43,.05,wh)
  box(0,-5.65,.06,316,.4,.07,gold)
  box(0,-5,.06,316,.4,.07,gold)
  for x in range(-153,158,13):box(x,5.4,.08,6,.44,.05,wh)
  # Downstream edge of the entrance at -20 ft. Start merge at +5, finish at +105.
  box(-32,39,.11,24,32,.28,'778087')
  box(-32,26,.4,24,9,.04,'EADFCC')
  box(-32,19,.1,24,6,.04,'70B895')
  box(49,47,-.5,96,16,15,'BE774F')
  box(49,47,14.5,98,18,.8,'FFECCC')
  for x in range(8,93,10):box(x,38.9,3,7,.6,7,'325365')
  for x in [5,105]:
   box(x,24,.5,2,2,11,'26323A')
   box(x,24,11,6,3,5,gold)
  for i in range(7):
   def pickup(t,i=i):
    origin=-38-19*i
    u=max(0,min(1,(t-1-i*.52)/4))
    d=(u*u*(3-2*u))*42
    if d<19*i:return origin+d,10.6,0,0
    a=min(math.pi/2,(d-19*i)/13)
    return -38+13*math.sin(a),10.6+13*(1-math.cos(a))+max(0,d-19*i-13*math.pi/2),.06,a
   put('Pickup'+str(i),2 if i in [1,4] else 1,pickup)
  def pass_lane(t):
   x=-170+20*5280/3600*t
   u=min(1,max(0,(x-5)/100))
   return x,10.7*u*u*(3-2*u),0,math.atan(.642*u*(1-u))
  put('Through',0,pass_lane)
  for i in range(3):put('Opposing'+str(i),[4,5,0][i],lambda t,i=i:(130-i*114-25*t,-10.8,0,math.pi))
 else:
  box(-78,0,.02,34,110,.3,ink)
  for x in [-97,-59]:
   for z in range(-19,22,4):box(x,z,.35,6.8,2.2,.04,wh)
  for x in range(-153,158,12):
   if -105<x<-50:continue
   for y in [-11,11]:box(x,y,.05,5.8,.46,.04,wh)
  for x,w in [(-130,56),(51,214)]:
   for y in [-.5,.5]:box(x,y,.06,w,.35,.08,gold)
  box(-104,11,.1,1,22,.12,wh)
  box(-55,-23,.2,1.6,1.6,24,'44505A')
  box(-55,-3,23.5,1,42,1,'44505A')
  for i,z in enumerate([5.5,16.5]):
   box(-55,z,17,3,4,8,'273338')
   for phase in (0,1):
    light=Mesh();light.block(0,0,0,4,4,3,'ED2B21' if not phase else '28E581')
    scene.put('Light%d%d'%(i,phase),scene.shape(light),lambda t,z=z,phase=phase:(-56,z,20-3*phase if phase==int(t>=1.5) else -9,0))
   for j in range(6):
    def traffic(t,i=i,j=j,z=z):
     # A staggered queue release with finite acceleration and a 26 mph cruise.
     v=26*5280/3600;elapsed=max(0,t-1.5-.24*i-.77*j)
     ramp=min(elapsed,4.5);distance=v*(ramp*ramp/9+max(0,elapsed-4.5))
     return -114-20*j+distance,z,.36,0
    put('Platoon%d%d'%(i,j),[3,4,2,0,1,5][(j+i*3)%6],traffic)
  for j in range(3):
   put('Opposing'+str(j),[4,1,0][j],lambda t,j=j:(161-j*110-32*max(t-1.5,0),-5.5-j%2*11,.36,math.pi))
 scene.put('Road',scene.shape(ground))
 scene.write('dismissal' if school else 'wave')
if __name__=='__main__':
 build(True);build(False)

"""Compile selected Poly Molly character downloads for the Dallas 1947 game.
Usage from root: python model/people.py [directory of original GLBs]
Requires Python 3.10+, NumPy, Pillow. Does not edit the originals.
"""
from pathlib import Path
from PIL import Image
import numpy as np
import sys, json, struct, io, base64, hashlib

wardrobe = [
 ('commuter_yr1k7k', 'suit', ['walk','idle','sit']),
 ('commuter-f_ymbsaa', 'beret', ['walk','idle','sit']),
 ('ww2-villager_jan2o5', 'scarf',['walk','idle','sit']),
 ('ww2-villager-f_9634gv', 'felt',['walk','idle','sit']),
 ('ww2-villager-f_hnl9mw', 'ruth',['idle']),
 ('bus-driver_ddly2s', 'motorman',['sit_desk'])
]
def pack(a,ty): return base64.b64encode(np.asarray(a,dtype=ty).tobytes()).decode('ascii')
def affine(t,q):
 x,y,z,w=q/np.linalg.norm(q)
 return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),t[0]],
                  [2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),t[1]],
                  [2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),t[2]],[0,0,0,1]])
def compile_file(file,name,keep):
 raw=file.read_bytes()
 magic,v,size,l,kind=struct.unpack_from('<4s4I',raw)
 assert magic==b'glTF' and v==2 and size==len(raw) and kind==0x4E4F534A
 g=json.loads(raw[20:20+l])
 def view(i):
  v=g['bufferViews'][i]
  assert 'byteStride' not in v
  off=28+l+v.get('byteOffset',0)
  return raw[off:off+v['byteLength']]
 def get(i):
  a=g['accessors'][i]; ty={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
  return np.frombuffer(view(a['bufferView']),ty,offset=a.get('byteOffset',0)).reshape(a['count'],-1)
 skin=g['skins'][0]; joints=skin['joints']; nodes=g['nodes']
 assert len(joints)==25 and all('rotation' not in nodes[i] and 'scale' not in nodes[i] for i in joints)
 parents={n:i for i in joints for n in nodes[i].get('children',[])}
 inv=get(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
 img=np.asarray(Image.open(io.BytesIO(view(g['images'][0]['bufferView']))).convert('RGB'))
 data=[]; normals=[]; triangles=[]; colors=[]; parts=[]
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   assert p['mode']==4
   a={k:get(i) for k,i in p['attributes'].items()}
   uv=a['TEXCOORD_0']; pos=a['POSITION']; w=a['WEIGHTS_0']
   assert np.allclose(w.sum(1),1,.0001) and (a['JOINTS_0']<25).all()
   idx=get(p['indices']).ravel()
   triangles.append(idx+sum(len(x) for x in data))
   rgb=img[(uv[:,1]*len(img)).astype(int).clip(0,len(img)-1),(uv[:,0]*img.shape[1]).astype(int).clip(0,img.shape[1]-1)]
   data.append(np.column_stack([np.round(pos*8192),a['JOINTS_0'],np.round(255*w)]).astype('i4'))
   colors.append(rgb);normals.append(a['NORMAL']);parts.extend([mesh['name']]*len(pos))
 geom,remap=np.unique(np.vstack(data),axis=0,return_inverse=True)
 tri=np.concatenate(triangles).astype(int)
 ids=remap.reshape(-1)[tri]
 assert ids.max()<65535
 palette,col=np.unique(np.vstack(colors),axis=0,return_inverse=True)
 colors=col.reshape(-1)[tri]
 assert len(palette)<256
 normal=np.vstack(normals)[tri]
 # Soft directional modelling of the flat facets. Keep faces legible under hat brims.
 tone=np.clip(.855+normal@np.array([-.105,.156,.125]),.63,1.07)
 points=geom[:,:3]/8192.
 weights=geom[:,7:11]/255.
 idx=geom[:,3:7]
 mask=np.asarray(parts)[tri]
 def apply(m):
  mm=(m[idx]*weights[:,:,None,None]).sum(1)
  return (np.einsum('ijk,ik->ij',mm[:,:,:3],points)+mm[:,:,3])[ids]
 def transforms(values):
  world={}
  for i in joints:
   tr=values.get((i,'translation'),nodes[i]['translation'])
   q=values.get((i,'rotation'),[0,0,0,1])
   mat=affine(tr,q)
   world[i]=world[parents[i]]@mat if i in parents else mat
  return (np.stack([world[i] for i in joints])@inv)[:,:3,:]
 assert np.max(np.abs(transforms({})-np.eye(4)[:3]))<.001
 def clip(ani):
  channels={}
  for c in ani['channels']:
   key=(c['target']['node'],c['target']['path']);s=ani['samplers'][c['sampler']]
   assert s['interpolation']=='LINEAR' and key[1] in ['translation','rotation']
   channels[key]=get(s['input']).ravel(),get(s['output'])
  length=max(t[-1] for t,y in channels.values())
  n={'idle':32,'sit':20,'walk':30,'sit_desk':32}[ani['name']]
  frames=[]
  for time in np.arange(n)*length/n:
   vals={}
   for k,(times,y) in channels.items():
    i=max(0,np.searchsorted(times,time,side='right')-1);j=min(i+1,len(times)-1)
    u=(time-times[i])/(times[j]-times[i]) if i!=j else 0
    v=y[j]
    if k[1]=='rotation' and y[i]@v<0: v=-v
    vals[k]=(1-u)*y[i]+u*v
   m=transforms(vals)
   xyz=apply(m)
   seated=ani['name'].startswith('sit')
   # Feet on pavement, rear of trousers on the cushion for either sitting clip.
   base=.51 if seated else xyz[:,1].min()
   if seated:
    m[:,2,3]+=.118 if name!='motorman' else .046
   m[:,1,3]-=base
   if time==0:
    p=apply(m)
    print(name,ani['name'],len(points),len(ids)//3,'bounds',p.min(0).round(2),p.max(0).round(2),'seat',xyz[mask=='hips'].min(0).round(2),'feet',p[mask=='foot_L'].mean(0).round(2))
   frames.append(m)
  arr=np.round(np.stack(frames)*8192)
  assert np.max(np.abs(arr))<32767
  return [float(length),n,pack(arr,'<i2')]
 clips={a['name']:clip(a) for a in g['animations'] if a['name'] in keep}
 assert set(keep)==set(clips)
 return dict(name=name,source=file.stem,sha256=hashlib.sha256(raw).hexdigest(),
  xyz=pack(geom[:,:3],'<i2'),jw=pack(geom[:,3:],'u1'),index=pack(ids,'<u2'),
  palette=['%02x%02x%02x'%tuple(x) for x in palette],color=pack(colors,'u1'),
  tone=pack(np.round(tone*230),'u1'),clips=clips)

if __name__=='__main__':
 root=Path(sys.argv[1] if len(sys.argv)>1 else 'private-glb')
 cast=[compile_file(root/(f+'.glb'),name,clips) for f,name,clips in wardrobe]
 Path('model/people.cache').write_text(json.dumps(cast,separators=(',',':')),encoding='ascii')


import {guideIndex} from './model/guide-index.mjs'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=f=>fs.readFileSync(f,'utf8')
const glb=fs.readFileSync("model/PCC620.glb")
const len=glb.readUInt32LE(12), scene=JSON.parse(glb.toString('utf8',20,len+20))
function get(id){
 let a=scene.accessors[id], view=scene.bufferViews[a.bufferView]
 return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType])(glb.buffer,glb.byteOffset+28+len+view.byteOffset+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
let model=scene.meshes.flatMap(m=>m.primitives.map(p=>[scene.materials[p.material].name.slice(0,6),Array.from(get(p.attributes.POSITION),x=>+x.toFixed(4)),Array.from(get(p.indices))]))
const files=['motion','metric','network','world','weekend','fleet','activity','streetscape','motors','journeys','connections','calendar','district','store','cast','landmarks','ervay','atlas','south','wood','ferris','survey','guide','terminal','route','render','audio','play','controls']
const code='const BLOCK_INDEX='+JSON.stringify(guideIndex())+';\nconst MILESTONE='+(Number(process.env.MILESTONE)||5)+',LOCAL_DATA='+read('transport/local/services.json')+',WEEKEND='+read('transport/weekend/weekend.json')+',STREET='+read('transport/streets/street.json')+';\n'+files.map(f=>stripTypeScriptTypes(read('src/'+f+'.ts'))).join('\n')
// The editable distribution uses the finished game as its asset source.
// Private GLBs stay in the artist's workspace, outside public source archives.
const cache='model/people.cache'
const people=fs.existsSync(cache)?read(cache).trim():read('dist/index.html').split('/*CAST_BEGIN*/')[1].split('/*CAST_END*/')[0]
if(JSON.parse(people).length!==6)throw Error('Expected the six Dallas characters')
let source='const PEOPLE=/*CAST_BEGIN*/'+people+'/*CAST_END*/;\nconst PARCELS='+read('model/parcels.json')+',SECTIONS='+read('model/sections.json')+',TRIPS='+read('model/trips.json')+',PCC='+JSON.stringify(model)+';\n'+code
const html=read('src/frame.html').replace('/*GAME*/',()=>source)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)
fs.writeFileSync('index.html',html)
console.log('Built',html.length,'characters,',model.length,'Blender primitives')

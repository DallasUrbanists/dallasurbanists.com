import {citationTarget} from '../research-library/connections.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {loadTables,edition,dir,web,extras,bundle} from './data.mjs'
import {kinds,topics} from './catalog.mjs'
import {sources} from '../library.mjs'
import {creditPassages} from '../closing-captions.mjs'
const csv=(name,list)=>fs.writeFileSync(dir+name,list.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
const stamp=seconds=>new Date(Math.round(seconds*1000)).toISOString().slice(11,23)
const lines=JSON.parse(fs.readFileSync(dir+'transcript.json','utf8')).concat(creditPassages)
csv('transcript.csv',[
 ['start_s','start','speaker','en','es','end_s','end'],
 ...lines.map(({t,end,speaker,en,es})=>[t,stamp(t),speaker||'',en,es,end,stamp(end)])
])
const tables=loadTables()
const dictionary=[['file','column','English','Español']]
const manifest=[['file','dataset_en','dataset_es','topic_en','topic_es','chapters','type_en','type_es','period_en','period_es','source_en','source_es','rows','bytes','also_available','method_en','method_es','chapter','capitulo','sources','permalink']]
for(const row of tables){
 const {files,columns,fields,title,groups,chapters,kind,period,source,rows,method,ref,links,id}=row
 const other=files.slice(1).join(' ')
 manifest.push([files[0],...title,...[0,1].map(i=>groups.map(key=>topics[key][i]).join(' / ')),chapters.join(', '),...kinds[kind],...period,...source,rows.length,fs.statSync(dir+files[0]).size,other,...method,web+ref,web+'es/'+ref,links.map(v=>citationTarget(row.key,v,sources)).join(' '),web+'downloads/#'+id])
 columns.forEach((col,i)=>dictionary.push([files[0],col,...fields[i]]))
}
csv('catalog.csv',manifest)
csv('dictionary.csv',dictionary)
fs.writeFileSync(dir+'README.txt',`Maple Avenue Data Library / Biblioteca de datos de Maple Avenue
Dallas Urbanists    ${edition}
${web}downloads/
${web}es/downloads/

ENGLISH
Open maple-data.xlsx for a filterable sheet per dataset. Start with the
Catalog and Fields sheets. For the original data in UTF-8, use the CSV files.
catalog.csv lists the coverage, source, method and chapter for every table.
dictionary.csv defines every CSV column in English and Spanish.
Import route and stop codes as text to preserve zeros. Blank cells mean
unknown or inapplicable. Times are local to Dallas except film timecodes.

Keep the city crash board, the nonfatal map, the injury query and the
fatality selections separate. Consult selections.csv before comparing
chapters. Do not add the totals. Simulations are conditional estimates.
The city forecast uses different assumptions. Scripted ambulance scenes
illustrate possible behavior. Their durations do not measure response times.
Retail totals and mixed-beverage receipts describe different activities.
The latter are nominal dollar amounts for specified street ranges.

GeoJSON uses WGS 84 longitude and latitude. Parking points mark centroids.
The Avila’s JSON drawings use a local frame. They are not geographic layers.
history.json follows the history.csv column order. The TXT, transcript.csv
and Transcript worksheet include the closing credits. In transcript.json,
t and end mark the start and end in seconds, en and es give the text and
speaker identifies the voice. This JSON ends before the credits. SRT and
WebVTT follow the shorter captions timed for YouTube.

ESPAÑOL
En maple-data.xlsx hay una hoja filtrable por conjunto. Empieza por Catalog
y Fields. Los CSV usan UTF-8. catalog.csv indica período, fuentes, método y
capítulo de cada tabla. dictionary.csv define las columnas en ambos idiomas.
Importa los códigos de ruta y parada como texto para conservar los ceros.
Un blanco significa que el dato se desconoce o no corresponde. Las horas
son de Dallas salvo las marcas de tiempo de la película.

Distingue los choques municipales, el mapa de choques no mortales, la consulta
de lesiones y las selecciones de muertes. Consulta selections.csv antes de
comparar capítulos. No sumes los totales. Las simulaciones dependen de sus
supuestos. La proyección municipal usa otras condiciones. Las ambulancias
ilustran comportamientos y las escenas no miden tiempos reales de respuesta.
El conteo de comercios y los ingresos por bebidas mixtas son cosas distintas.
Los ingresos son dólares nominales de tramos definidos.

GeoJSON usa longitud y latitud WGS 84. Los estacionamientos son puntos
centrales. Los dibujos JSON de Avila’s usan coordenadas locales.
history.json sigue el orden de columnas de history.csv. Los TXT, transcript.csv
y la hoja Transcript incluyen los créditos. En transcript.json, t y end indican
el inicio y el final en segundos, en y es contienen los textos y speaker
identifica la voz. El JSON termina antes de los créditos. SRT y WebVTT usan
los subtítulos más breves sincronizados para YouTube.

CREDITS / CRÉDITOS
Maple and lunch street and route data / Datos viales y rutas
© OpenStreetMap contributors, available under ODbL
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
Transit / Transporte    DART and TRE GTFS 2026-12-03 to 2026-12-20
Walking area / Zona peatonal    HorizonMapper
See catalog.csv for original sources and scope. Individual source terms apply.
Consulta las fuentes y el alcance en catalog.csv. Cada fuente tiene sus condiciones.
`)
if(!process.argv.includes('--metadata-only')){
 const list=[...extras,...tables.flatMap(r=>r.files)]
 if(new Set(list).size!==list.length)throw Error('Duplicate archive entries')
 execFileSync(process.env.PYTHON||'python',['-B',fileURLToPath(new URL('./archive.py',import.meta.url)),dir,bundle,edition,...list],{stdio:'inherit'})
}

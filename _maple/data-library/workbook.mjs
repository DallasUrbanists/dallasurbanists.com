import fs from 'node:fs/promises'
import path from 'node:path'
import {Workbook,SpreadsheetFile,FileBlob} from '@oai/artifact-tool'
import {dir,loadTables,web} from './data.mjs'
import {parseCSV} from '../public/library-csv.js'
import assert from 'node:assert/strict'
const out=path.resolve(process.argv[2]||'outputs/maple-library')
await fs.mkdir(out,{recursive:true})
const records=loadTables()
const [fields,...definitions]=parseCSV(await fs.readFile(dir+'dictionary.csv','utf8'))
const guide=records.map(a=>[a.sheet,...a.title,a.rows.length,a.files[0],a.period[0],a.source[0],a.method[0],a.method[1],web+a.ref,web+'es/'+a.ref])
const pages=[
 {sheet:'Catalog',columns:['Worksheet','Dataset','Conjunto de datos','Rows','CSV file','Period','Source','Method and limitations','Método y límites','Chapter link','Enlace al capítulo'],rows:guide},
 {sheet:'Fields',columns:['CSV file','Field','English definition','Definición en español'],rows:definitions},
 ...records
]
const alpha=n=>String.fromCharCode(65+n)
const dest=path.join(out,'maple-data.xlsx')
const wb=Workbook.create()
const font={name:'Helvetica Neue',size:10,color:'#171815'}
const fits=(txt,size)=>String(txt).split('\n').reduce((s,line)=>s+Math.max(1,Math.ceil(line.length/(size*.82))),0)
const visual=[]
for(const [index,{sheet:name,columns,rows,key}] of pages.entries()){
 const sheet=wb.worksheets.add(name)
 const n=rows.length,m=columns.length
 const at=(i,j,h,w)=>sheet.getRangeByIndexes(i,j,h,w)
 const data=rows.map(r=>[...r])
 const widths=[],aligns=[],formats=[]
 for(let j=0;j<m;j++){
  const values=rows.map(row=>String(row[j])).filter(Boolean)
  const nameCol=columns[j]
  let number=false,fmt=''
  if(values.length&&!['route','stop_id','shape','direction_id','vehicle','date_en','date_es'].includes(nameCol)&&values.every(s=>/^-?\d+(\.\d+)?$/.test(s))){
   number=true
   fmt=values.some(s=>s.includes('.'))?'0.0#####':'0'
   if((key==='annual'&&[1,2,3].includes(j))||(key==='monthly'&&j===3))fmt='"$"#,##0'
   if(key?.startsWith('traffic-capacity-')&&j)fmt='0.00%'
   for(const r of data)if(r[j]!=='')r[j]=Number(r[j])
  }else if(values.length&&values.every(s=>/^\d{4}-\d\d-\d\d$/.test(s))){
   fmt='yyyy-mm-dd';number=true
   for(const r of data)if(r[j])r[j]=Date.parse(r[j]+'T00:00:00Z')/86400000+25569
  }else if(values.length&&values.every(s=>/^\d\d:\d\d$/.test(s))){
   fmt='hh:mm';number=true
   for(const r of data)if(r[j])r[j]=Number(r[j].slice(0,2))/24+Number(r[j].slice(-2))/1440
  }else if(values.length&&values.every(s=>/^\d\d:\d\d:\d\d\.\d{3}$/.test(s))){
   fmt='hh:mm:ss.000';number=true
   for(const r of data)if(r[j])r[j]=Date.parse('1970-01-01T'+r[j]+'Z')/86400000
  }
  const length=Math.max(...values.map(s=>s.length),0)
  let width=Math.max(number?16:19,Math.min(31,nameCol.length+5),number?18:Math.min(65,Math.ceil(length*1.04)+4))
  if(key==='street-lines'&&j===3)width=94
  if(name==='Catalog'&&(j===7||j===8))width=71
  if(name==='Fields'&&j>1)width=56
  widths.push(width);aligns.push(number?'right':'left');formats.push(fmt)
 }
 const body=at(1,0,n,m)
 const full=at(0,0,n+1,m)
 full.values=[columns,...data]
 const table=sheet.tables.add('A1:'+alpha(m-1)+(n+1),true,'MapleTable'+(index+1))
 table.style='TableStyleLight1'
 table.showFilterButton=true
 full.format.font=font
 full.format.verticalAlignment='center'
 full.format.wrapText=true
 body.format.rowHeight=17
 for(let j=0;j<m;j++){
  const column=at(1,j,n,1)
  column.format.columnWidth=widths[j]
  column.format.horizontalAlignment=aligns[j]
  if(formats[j])column.setNumberFormat(formats[j])
 }
 const labels=at(0,0,1,m)
 labels.format.fill=index<2?'#FFDE12':'#CFE9DF'
 labels.format.font={...font,bold:true}
 labels.format.rowHeight=Math.max(32,...columns.map((s,i)=>fits(s,widths[i]-4)*16+6))
 labels.format.horizontalAlignment='center'
 labels.format.borders={bottom:{style:'thin',color:'#006951'}}
 const heights=rows.map(r=>Math.min(392,Math.max(1,...r.map((x,j)=>fits(x,widths[j])))*16+4))
 for(let i=0;i<n;){
  let end=i+1
  while(end<n&&heights[i]===heights[end])end++
  if(heights[i]>20)at(i+1,0,end-i,m).format.rowHeight=heights[i]
  i=end
 }
 sheet.freezePanes.freezeRows(1)
 if(index<2)sheet.tabColor='#006951'
 if(index===0)at(1,9,n,2).format.font={...font,color:'#006951',underline:'single'}
 visual.push([name,'A1:'+alpha(key==='transcript'?m-1:Math.min(m-1,4))+Math.min(4,n+1)])
}
wb.recalculate()
const errors=await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!',options:{useRegex:true,maxResults:5},maxChars:360})
console.log(errors.ndjson.slice(0,200))
console.log((await wb.inspect({kind:'table',range:'Catalog!A1:D4',include:'values',tableMaxCols:4,tableMaxRows:3,maxChars:210})).ndjson.slice(0,210))
const result=await SpreadsheetFile.exportXlsx(wb)
await result.save(dest)
console.log('Saved',dest)
if(process.env.LIBRARY_PREVIEWS){
 for(const [index,[sheetName,range]] of visual.entries()){
  const img=await wb.render({sheetName,range,scale:1,format:'png'})
  await fs.writeFile(path.join(out,'tab-'+String(index).padStart(2,'0')+'.png'),new Uint8Array(await img.arrayBuffer()))
 }
}
const check=await SpreadsheetFile.importXlsx(await FileBlob.load(dest))
for(const [i,s] of pages.entries()){
 const tab=check.worksheets.getItemAt(i)
 assert.equal(tab.name,s.sheet)
 assert.equal(tab.getRange('A1').values[0][0],s.columns[0])
 if(s.key==='transcript'){
  const values=tab.getRangeByIndexes(1,0,s.rows.length,s.columns.length).values
  for(const [index,[start,,speaker,en,es,end]] of s.rows.entries()){
   const [t,from,voice,english,spanish,last,to]=values[index]
   assert.deepEqual([t,voice??'',english,spanish,last],[+start,speaker,en,es,+end])
   assert(Math.abs(from*86400-t)<0.0005 && Math.abs(to*86400-last)<0.0005)
  }
 }
 for(const j of [0,Math.floor(s.rows.length/2),s.rows.length-1]){
  const vals=tab.getRangeByIndexes(j+1,0,1,s.columns.length).values[0]
  assert(vals.some(x=>x!==null&&x!==''),s.sheet+' row '+j)
 }
}
console.log('Verified',pages.length,'sheets')

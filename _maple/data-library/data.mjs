import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {catalog} from './catalog.mjs'
import {parseCSV} from '../public/library-csv.js'
export const dir=fileURLToPath(new URL('../public/data/',import.meta.url))
export const edition='2026-12-20'
export function loadTables(){
 return catalog.map(rec=>{
  const [columns,...rows]=parseCSV(fs.readFileSync(dir+rec.files[0],'utf8'))
  if(!rows.length||columns.length!==rec.fields.length||rec.fields.some(x=>x.length!==2||x.some(s=>!s)))throw Error(rec.key+' column definitions')
  return {...rec,columns,rows}
 })
}
export const web='https://dallasurbanists.org/maple/'
export const extras=['catalog.csv','dictionary.csv','README.txt','maple-data.xlsx']
export const bundle='maple-data.zip'

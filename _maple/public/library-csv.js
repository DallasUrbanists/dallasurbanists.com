// Shared by the browser, the static generator and the release workbook.
// Read quoted commas, escaped quotes, embedded newlines, UTF-8 BOM and CRLF.
export function parseCSV(text){
 const rows=[]
 let row=[],value='',quoted=false
 const data=text.replace(/^\uFEFF/,'')
 for(let i=0;i<data.length;i++){
  const ch=data[i]
  if(ch==='"'){
   if(quoted&&data[i+1]==='"'){value+='"';i++}
   else quoted=!quoted
  }else if(!quoted&&(ch===','||ch==='\n'||ch==='\r')){
   row.push(value);value=''
   if(ch!==','){
    if(ch==='\r'&&data[i+1]==='\n')i++
    if(row.length>1||row[0])rows.push(row)
    row=[]
   }
  }else value+=ch
 }
 if(quoted)throw Error('Unclosed quotation mark')
 if(row.length||value)rows.push([...row,value])
 if(!rows.length||rows.some(c=>c.length!==rows[0].length))throw Error('Incomplete table')
 return rows
}

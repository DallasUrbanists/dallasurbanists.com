// Read after style.css has loaded. Keep drawing loops free of style queries.
export function readColors(tokens){
 const style=getComputedStyle(document.documentElement)
 return Object.fromEntries(Object.entries(tokens).map(([key,token])=>{
  const color=style.getPropertyValue(token).trim()
  if(!color)throw new Error('Missing Maple color '+token)
  return [key,color]
 }))
}

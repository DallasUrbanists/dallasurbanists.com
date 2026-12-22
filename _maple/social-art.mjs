// Optional authoring step. Only the JPEGs and static HTML are sent to the site.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'

export async function render(cards,root,brand){
 const {chromium}=createRequire(import.meta.url)('playwright-core')
 const browser=await chromium.launch({channel:process.env.MAPLE_CHROME||'chrome',headless:true})
 try{
  const canvas=await browser.newPage()
  const asset=(filename,type)=>'data:image/'+type+';base64,'+fs.readFileSync(filename).toString('base64')
  const images={brand:asset(brand,'svg+xml')}
  for(const {art:{photo}} of cards)if(photo&&!images[photo])images[photo]=asset(root+'media/'+photo+'.webp','webp')
  await canvas.evaluate(async sources=>{
   window.images={}
   await Promise.all(Object.entries(sources).map(async ([id,src])=>{
    const img=new Image()
    img.src=src
    await img.decode()
    images[id]=img
   }))
  },images)
  for(const {art,asset,hash} of cards){
   const target=path.join(root,asset)
   if(fs.existsSync(target)&&fs.readFileSync(target).subarray(6,70).toString()===hash)continue
   const jpeg=Buffer.from((await canvas.evaluate(draw,art)).split(',')[1],'base64')
   // A JPEG comment identifies stale art after a text, photo or style change.
   const stamp=Buffer.concat([Buffer.from([255,254,0,66]),Buffer.from(hash)])
   fs.writeFileSync(target,Buffer.concat([jpeg.subarray(0,2),stamp,jpeg.subarray(2)]))
  }
 }finally{await browser.close()}
}

function draw(art){
 const c=document.createElement('canvas')
 c.width=1200;c.height=630
 const g=c.getContext('2d',{alpha:false})
 const {style,headline,label,photo,lang}=art
 const ink='#142934',green='#006951',forest='#004c40',paper='#f8f5eb',gold='#ffde12',white='#fffefa'
 const es=lang==='es'
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const font=(size,weight)=>{g.font=weight+' '+size+'px "Segoe UI",sans-serif'}
 const measure=text=>g.measureText(text).width
 const line=(text,x,y,color,size,w,weight=700)=>{
  font(size,weight)
  while(measure(text)>w&&size>22)font(--size,weight)
  if(measure(text)>w+1)throw Error('Line overflow '+text)
  g.fillStyle=color;g.textBaseline='middle';g.fillText(text,x,y)
 }
 // Balance short last lines without splitting words or cutting a question short.
 function block(text,x,y,w,h,max,color,weight=700){
  const words=text.split(/\s+/)
  function wrap(limit){
   const lines=[]
   let row=''
   for(const word of words){
    const test=row?row+' '+word:word
    if(measure(test)>limit&&row){lines.push(row);row=word}
    else row=test
   }
   return [...lines,row]
  }
  for(let size=max;size>=32;size--){
   font(size,weight)
   const lead=size*1.12
   let rows=wrap(w)
   if(rows.length*lead>h||rows.some(row=>measure(row)>w))continue
   for(let target=w-12;target>w*.69;target-=12){
    const tighter=wrap(target)
    if(tighter.length>rows.length)break
    if(measure(tighter.at(-1))>=measure(rows.at(-1)))rows=tighter
   }
   rows.forEach((row,i)=>line(row,x,y+(i-(rows.length-1)/2)*lead,color,size,w,weight))
   return
  }
  throw Error('Card text too long '+text)
 }
 function picture(name,x,w){
  const img=images[name],dw=img.naturalWidth,dh=img.naturalHeight
  const scale=Math.max(w/dw,630/dh),sw=w/scale,sh=630/scale
  g.imageSmoothingQuality='high'
  g.drawImage(img,(dw-sw)*.5,(dh-sh)*.5,sw,sh,x,0,w,630)
 }
 function brand(dark,left=54){
  rect(left,505,58,58,ink)
  g.drawImage(images.brand,left+5,510,48,48)
  line('Maple Ave',left+73,531,dark?white:ink,36,203,800)
  rect(left+274,517,2,33,dark?white:green)
  line('Dallas Urbanists',left+293,533,dark?white:green,29,248,600)
 }
 function tag(text,dark,w=600){
  rect(56,65,48,9,dark?gold:green)
  line(text.toUpperCase(),122,67,dark?gold:green,28,w-66)
 }
 if(style==='passage'){
  const bg=[ink,'#18394b',forest,'#173c4f','#004d44','#143449'][art.number]
  rect(0,0,1200,630,bg)
  rect(56,48,174,72,gold)
  line(art.time,78,81,ink,45,132,800)
  line(art.label.toUpperCase(),261,83,white,31,284)
  font(31,700)
  const topicStart=Math.max(498,285+measure(art.label.toUpperCase()))
  line(art.topic,topicStart,83,'#d1e5df',30,1140-topicStart,500)
  rect(56,151,1088,2,'#ffffff42')
  const quote=art.speaker?(es?'«'+headline+'»':'“'+headline+'”'):headline
  block(quote,56,310,1086,277,76,white,700)
  rect(56,472,1088,2,'#ffffff42')
  brand(true,56)
  if(art.speaker){
   font(32,600)
   line(art.speaker,1140-measure(art.speaker),533,gold,32,470,600)
  }
 }else if(style==='scenario'||style==='graph'){
  const scenario=style==='scenario'
  rect(0,0,1200,630,forest)
  tag(label,true,1080)
  if(scenario){
   block(headline,56,276,555,325,85,white,800)
   rect(653,134,490,315,paper)
   rect(653,134,490,12,gold)
   line(art.value,693,232,forest,134,415,800)
   block(art.caption,695,361,404,115,38,ink)
   brand(true)
   line(art.legend,659,534,'#d8ede4',30,483,600)
  }else{
   block(headline,56,163,1086,111,58,white)
   for(let i=0;i<4;i++){
    const [n,pct]=art.bars[i],y=247+i*58
    line('ABCD'[i],56,y,white,37,48,800)
    line(art.labels[i],112,y,white,33,258,600)
    rect(390,y-12,520,26,'#ffffff27')
    rect(390,y-12,520*pct/100,26,gold)
    line(n,954,y,white,38,189)
   }
   brand(true)
   line(art.legend,659,534,'#d8ede4',30,483,600)
  }
 }else{
  const chapter=style==='chapter',question=style==='question'
  const dark=chapter||!question&&['street/m067','crossing','course/el-rey','worth/m089','sky','lanes'].includes(photo)
  const split=question?750:668
  rect(0,0,1200,630,dark?chapter&&art.number%2===0?forest:ink:paper)
  picture(photo,split,1200-split)
  rect(split-10,0,10,630,gold)
  tag(label,dark,split-114)
  block(headline,54,278,split-104,330,question?73:headline==='The Road Diet'?80:87,dark?white:ink,800)
  brand(dark)
 }
 return c.toDataURL('image/jpeg',style==='passage'?.79:.84)
}

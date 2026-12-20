import {sourceFor,racingPortrait} from './racing'
import {createRoot} from 'react-dom/client'
import {useLayoutEffect,useRef,useState} from 'react'
import {tones} from '../data/teams'
import {drivers,type Driver} from '../data/drivers'
import './studio.css'

const root=new URL(location.pathname.endsWith('/fan.html')?'./':'../',document.baseURI).href

const portraits=new Image()
portraits.src=root+'fan/fan-portraits.png'
const styles=[
 {name:'Leo Hoodie',team:'Ferrari',center:255,chin:457},
 {name:'Leo Knit',team:'Ferrari',center:735,chin:457},
 {name:'Pony Racing',team:'Ferrari',center:1237,chin:457},
 {name:'Max Lion',team:'Red Bull',center:1734,chin:471},
]
type Portrait=typeof styles[number]
function drawPortrait(ctx:CanvasRenderingContext2D,style:Portrait,tone:number,number:number){
 const column=styles.indexOf(style)
 const left=Math.round(column*portraits.width/4)
 const side=725
 const top=style.chin-480
 ctx.save()
 ctx.scale(1080/side,1080/side)
 ctx.drawImage(portraits,left,0,495,793,side/2+left-style.center,-top,495,793)
 ctx.restore()
 if(tone){
   const frame=ctx.getImageData(0,0,1080,1080)
   const d=frame.data
   for(let y=310;y<1080;y++)for(let x=150;x<930;x++){

     const p=(y*1080+x)*4
     const r=d[p],g=d[p+1],b=d[p+2]
     const w=Math.max(0,Math.min(1,(r-g-4)/18,(g-b+2)/12,(g-55)/40,(g-r*.53)/20))
     d[p]*=1-.078*tone*w
     d[p+1]*=1-.111*tone*w
     d[p+2]*=1-.131*tone*w
   }
   // Clip the tint to the face opening and exposed skin of each portrait.
   const tinted=document.createElement('canvas')
   tinted.width=tinted.height=1080
   tinted.getContext('2d')!.putImageData(frame,0,0)
   const face=[
     'M-135 314 Q-136 224 -70 221 Q0 218 70 221 Q136 223 131 315 Q130 432 52 445 L52 469 L0 499 L-52 469 L-52 445 Q-135 420 -135 314Z',
     'M-137 310 Q-136 224 -70 221 Q0 218 70 221 Q137 223 137 310 Q137 409 73 435 Q0 477 -73 435 Q-137 408 -137 310Z',
     'M-132 308 Q-131 239 -70 213 Q0 252 70 213 Q132 242 132 308 Q132 406 74 434 Q0 478 -74 434 Q-132 406 -132 308Z',
     'M-130 319 Q-130 244 -64 239 Q0 245 65 239 Q132 245 132 319 Q132 424 56 460 L56 484 Q0 537 -56 484 L-56 460 Q-130 424 -130 319Z M-155 623 L-260 730 L-155 730 L-111 656Z M155 623 L260 730 L155 730 L111 656Z'
   ]
   ctx.save()
   ctx.scale(1080/side,1080/side)
   ctx.translate(side/2,-top)
   ctx.clip(new Path2D(face[column]))
   ctx.resetTransform()
   ctx.drawImage(tinted,0,0)
   ctx.restore()
 }
 if(number){
   ctx.save()
   ctx.translate(645,601)
   ctx.rotate(-.18)
   ctx.font='italic 900 38px Arial'
   ctx.fillStyle=tone>=3?'#fff1cf':'#962e39'
   ctx.fillText(numbers[number],0,0)
   ctx.restore()
 }
}
const sheets=['looks','mercedes-redbull','alpine-williams','aston-audi','cadillac','racingbulls-haas'].map(name=>{
 const image=new Image()
 image.src=root+'fan/'+name+'.png'
 return image
})
// Cadillac occupies one row. Skip its duplicate row in the sprite sheet.
function spriteIndex(index:number){return index<36?index:index+4}
function thumbnail(index:number){
 const i=spriteIndex(index)
 return {backgroundImage:'url("'+sheets[Math.floor(i/8)].src+'")',
   backgroundPosition:(i%4*100/3)+'% '+(i%8<4?0:100)+'%'}
}
const hats=['Pony','Leclerc 16','Hamilton 44','Carbon 44','Frog','Koala','Black cap','Piastri 81',
 'Polar bear','Antonelli 12','Russell 63','Silver white','Bull','Hadjar 6','Max orange 3','Max navy 3',
 'Bunny','Blue 43','Pink 43','Gasly 10','Dolphin','Albon 23','Sainz 55','Team cap',
 'Swan','Green 14','Lime 14','Stroll black','Panda','Audi red','Bortoleto 5','Hülkenberg 27',
 'Black cat','Bottas 77','Pérez white 11','Pérez black 11',
 'Blue cow','Lawson 30','Lindblad 41','RB white','Eagle','Bearman 87','Ocon 31','Haas cap','Leo','Max Lion']
const shirts=['Ferrari red','Ferrari carbon','McLaren',
 'Mercedes black','Mercedes white','Red Bull navy','Hadjar 6','Verstappen 3',
 'Alpine blue','Alpine black','Williams navy','Albon 23','Sainz 55','Sainz racing',
 'Aston green','Alonso 14','Stroll 18','Audi grey','Bortoleto cream','Hülkenberg 27',
 'Cadillac black','Cadillac white','Pérez 11',
 'RB team','Lawson 30','Lindblad 41','Haas team','Bearman 87','Ocon 31','Haas polo','Hoodie','Leo Knit','Race Jacket','Oracle Tee','Racing Suit']
const colors=['#ffdfcd','#f8edcc','#d5ead9','#cce5fa','#e4ddfa','#ffd8e1','#ffffff','#18294b']
const numbers=['None','16','44','4','81','12','63','6','3','43','10','23','55','14','18','5','27','77','11','30','41','87','31']
const options={Headwear:hats,Outfit:shirts,Skin:tones,Cheek:numbers,Background:colors}
type Tab=keyof typeof options
const tabs=Object.keys(options) as Tab[]
const initial={Headwear:0,Outfit:0,Skin:0,Cheek:0,Background:1}
const raceSuit=shirts.indexOf('Racing Suit')
const helmets=new Map<number,Driver>()
const teams=[
 {name:'Ferrari',hats:[0,44,1,2,3],outfits:[0, 1, 30, 31, 32],color:'#d82532'},
 {name:'McLaren',hats:[4,5,6,7],outfits:[2],color:'#ff8700'},
 {name:'Mercedes',hats:[8,9,10,11],outfits:[3, 4],color:'#00a99e'},
 {name:'Red Bull',hats:[12,45,13,14,15],outfits:[5, 6, 7, 33],color:'#203d86'},
 {name:'Alpine',hats:[16,17,18,19],outfits:[8, 9],color:'#f493c6'},
 {name:'Williams',hats:[20,21,22,23],outfits:[10, 11, 12, 13],color:'#167cda'},
 {name:'Aston Martin',hats:[24,25,26,27],outfits:[14, 15, 16],color:'#00675d'},
 {name:'Audi',hats:[28,29,30,31],outfits:[17, 18, 19],color:'#e52a32'},
 {name:'Cadillac',hats:[32,33,34,35],outfits:[20, 21, 22],color:'#242426'},
 {name:'Racing Bulls',hats:[36,37,38,39],outfits:[23, 24, 25],color:'#1756c7'},
 {name:'Haas',hats:[40,41,42,43],outfits:[26, 27, 28, 29],color:'#e21a31'},
].map(team=>{
 const id=team.name.toLowerCase().replace(' ','-')
 for(const d of drivers.filter(d=>d.teamId===id)){
   const index=hats.push('Helmet '+d.number)-1
   helmets.set(index,d)
   team.hats.push(index)
 }
 team.outfits.push(raceSuit)
 return {...team,id}
})
type Photo={image:HTMLImageElement,Zoom:number,Horizontal:number,Vertical:number}
function asset(path:string){
 const img=new Image()
 img.src=root+'images/'+path+(path.startsWith('racing/')?'.webp':'.png')
 return img
}
const assets=new Map<string,HTMLImageElement>()
function load(path:string){
 let img=assets.get(path)
 if(!img){
   img=asset(path)
   assets.set(path,img)
 }
 return img
}
function layers(look:typeof initial){
 const d=helmets.get(look.Headwear)
 if(d)return [load('final/'+d.id),load('final/'+d.id+'-skin')]
 if(look.Outfit===raceSuit)return [load('racing/'+sourceFor(look.Headwear))]
 return []
}
function useAvatar(ref:React.RefObject<HTMLCanvasElement|null>,look:typeof initial,paint:()=>void){
 useLayoutEffect(()=>{
   let active=true
   const images=layers(look)
   const canvas=ref.current!
   if(images.every(img=>img.complete&&img.naturalWidth))paint()
   else{
     canvas.dataset.loading='true'
     Promise.all(images.map(img=>img.decode())).then(()=>{
       if(active){paint();delete canvas.dataset.loading}
     }).catch(()=>{
       if(active)canvas.dataset.loading='error'
     })
   }
   return ()=>{active=false;delete canvas.dataset.loading}
 })
}
function drawHelmet(ctx:CanvasRenderingContext2D,helmet:Driver,tone:number,fullSuit:boolean){
 const image=load('final/'+helmet.id)
 const mask=load('final/'+helmet.id+'-skin')
 const chin=helmet.id==='leclerc'?140:137
 ctx.save()
 // Work in 224 × 300 source coordinates and follow the chin guard above the neck brace.
 ctx.translate(222,348)
 ctx.scale(2.7,2.7)
 ctx.translate(-112,-chin)
 if(!fullSuit)ctx.clip(new Path2D(`M0 0H224V110H158 Q112 ${2*chin-110} 66 110H0Z`))
 ctx.drawImage(image,0,0,224,300)
 if(tone){
   const tint=document.createElement('canvas')
   tint.width=image.width
   tint.height=image.height
   const layer=tint.getContext('2d')!
   layer.drawImage(mask,0,0)
   layer.globalCompositeOperation='source-in'
   layer.fillStyle='#9b4222'
   layer.fillRect(0,0,tint.width,tint.height)
   ctx.globalCompositeOperation='multiply'
   ctx.globalAlpha=tone*.17
   ctx.drawImage(tint,0,0,224,300)
 }
 ctx.restore()
}
function draw(canvas:HTMLCanvasElement,look:typeof initial,photo:Photo|null){
 const ctx=canvas.getContext('2d')!
 const {Headwear:h,Outfit:o,Skin:s,Cheek:n,Background:b}=look
 ctx.clearRect(0,0,1080,1080)
 ctx.save()
 const extended=o>=30
 const side=o===raceSuit?462:extended?522:400
 ctx.scale(1080/side,1080/side)
 ctx.translate(side/2-222,o===raceSuit?12:extended?8:3)
 if(!extended&&[5,12,16,20,36,44,45].includes(h)){ctx.translate(222,397);ctx.scale(.89,.89);ctx.translate(-222,-397)}
 // Align extended portraits with the original 443px layers at the chin.
 function portrait(column:number){
   const layer=document.createElement('canvas')
   layer.width=layer.height=1080
   drawPortrait(layer.getContext('2d')!,styles[column],s,0)
   ctx.drawImage(layer,-39,-8,522,522)
 }
 function tile(index:number){
   const i=spriteIndex(index)
   const layer=document.createElement('canvas')
   layer.width=443
   layer.height=429
   const buffer=layer.getContext('2d')!
   // Register each sheet at the same chin and collar line.
   const row=i%8<4?0:1
   const x=Math.round(i%4*443.5)
   if(i<8)buffer.drawImage(sheets[0],x,row?452:6,443,429,0,0,443,429)
   else buffer.drawImage(sheets[Math.floor(i/8)],x,row?443:0,443,407,0,22,443,407)
   if(s){
     const pixels=buffer.getImageData(0,0,443,429)
     const d=pixels.data
     for(let y=120;y<356;y++)for(let x=95;x<349;x++){
       if(y>322 && Math.abs(x-222)>44)continue
       const p=(y*443+x)*4
       const r=d[p],g=d[p+1],blue=d[p+2]
       const weight=Math.max(0,Math.min(1,(r-g-4)/18,(g-blue+2)/12,(g-55)/40,(r-90)/40,(g-r*.53)/20))
       d[p]*=1-.078*s*weight
       d[p+1]*=1-.111*s*weight
       d[p+2]*=1-.131*s*weight
     }
     buffer.putImageData(pixels,0,0)
   }
   ctx.drawImage(layer,0,0)
 }
 const helmet=helmets.get(h)
 if(o===raceSuit&&!helmet){
   racingPortrait(ctx,layers(look)[0],h,s)
   if(sourceFor(h)!==h){
     ctx.save()
     ctx.translate(0,4)
     ctx.clip(new Path2D('M0 0 H444 V306 H312 Q222 375 132 306 H0 Z'))
     tile(h)
     ctx.restore()
   }
 }else if(o===raceSuit&&helmet){
   // Preserve the original neck brace and shadows when the outfit matches.
   drawHelmet(ctx,helmet,s,true)
 }else{
   if(extended)portrait(o-30)
   else tile([1,3,6,9,10,12,13,14,17,18,20,21,22,23,24,25,27,28,29,31,32,33,34,36,37,38,40,41,42,43][o])
   ctx.save()
   ctx.beginPath()
   ctx.moveTo(-40,310)
   ctx.lineTo(145,320)
   ctx.quadraticCurveTo(221,360,298,320)
   ctx.lineTo(484,310)
   ctx.lineTo(484,-10)
   ctx.lineTo(-40,-10)
   ctx.closePath()
   ctx.clip()
   ctx.clearRect(-40,-10,530,370)
   if(!helmet){
     if(h===44)portrait(0)
     else if(h===45)portrait(3)
     else if(h===0&&extended)portrait(2)
     else tile(h)
   }
   ctx.restore()
   if(helmet)drawHelmet(ctx,helmet,s,false)
 }
 if(n){
   if(helmet)ctx.translate(271,237)
   else if(o===raceSuit&&sourceFor(h)===h)ctx.translate(273,282)
   else ctx.translate(284,274)
   ctx.rotate(-.18)
   ctx.font='italic 900 18px Arial'
   ctx.fillStyle=s>=3?'#fff1cf':'#962e39'
   ctx.fillText(numbers[n],0,0)
 }
 ctx.restore()
 ctx.save()
 ctx.globalCompositeOperation='destination-over'
 if(photo){
   const {image,Zoom,Horizontal,Vertical}=photo
   const size=Math.min(image.naturalWidth,image.naturalHeight)*100/Zoom
   ctx.drawImage(image,(image.naturalWidth-size)*Horizontal/100,
     (image.naturalHeight-size)*Vertical/100,size,size,0,0,1080,1080)
 }
 ctx.fillStyle=colors[b]
 ctx.fillRect(0,0,1080,1080)
 ctx.restore()
}
function Preview({look,tab,index}:{look:typeof initial,tab:'Headwear'|'Outfit',index:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useAvatar(ref,{...look,[tab]:index},()=>{
   ref.current!.getContext('2d')!.clearRect(0,0,200,200)
   const source=document.createElement('canvas')
   source.width=source.height=1080
   const outfit=tab==='Outfit'?index:look.Outfit
   draw(source,{...look,[tab]:index,Cheek:0,Background:6},null)
   const ctx=ref.current!.getContext('2d')!
   const width=tab==='Headwear'?(outfit>=30?860:1050):(outfit>=30?840:760)
   const height=tab==='Headwear'?width:(outfit>=30?420:230)
   ctx.drawImage(source,(1080-width)/2,tab==='Headwear'?0:1080-height,width,height,0,(200-200*height/width)/2,200,200*height/width)
 })
 return <canvas className="sample" width="200" height="200" ref={ref} aria-hidden="true"/>
}
function Studio(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [look,set]=useState(initial)
 const activeTeam=teams.find(team=>team.hats.includes(look.Headwear))!
 const teamHats=activeTeam.hats
 function choices(tab:Tab){
   return tab==='Headwear'?teamHats:tab==='Outfit'?activeTeam.outfits:options[tab].map((_,i)=>i)
 }
 function surprise(){
   const next={...look}
   for(const tab of tabs){
     const pool=choices(tab)
     next[tab]=pool[Math.floor(Math.random()*pool.length)]
   }
   set(next)
 }
 const [tab,select]=useState<Tab|'Team'>('Team')
 const [photo,setPhoto]=useState<Photo|null>(null)
 const [message,notify]=useState('')
 const request=useRef(0)
 const input=useRef<HTMLInputElement>(null)
 useAvatar(canvas,look,()=>draw(canvas.current!,look,photo))
 function clearPhoto(){
   request.current++
   setPhoto(null)
   notify('')
 }
 async function upload(file:File){
   const id=++request.current
   notify('Loading photo…')
   const image=new Image()
   const url=URL.createObjectURL(file)
   try{
     image.src=url
     await image.decode()
     if(id!==request.current)return
     setPhoto({image,Zoom:100,Horizontal:50,Vertical:50})
     notify('')
   }catch{
     if(id===request.current)notify('Unable to open this image. Try a JPEG or PNG.')
   }finally{URL.revokeObjectURL(url)}
 }
 function download(){
   if(canvas.current!.dataset.loading){
     notify(canvas.current!.dataset.loading==='error'?'Image unavailable. Please reload.':'Still loading. Please try again in a moment.')
     return
   }
   notify('')
   const link=document.createElement('a')
   link.href=canvas.current!.toDataURL()
   link.download='fan-studio-'+hats[look.Headwear]+'.png'
   link.click()
 }
 return <main>
 <header><b>Sonny Angel × F1</b><span>FAN STUDIO</span></header>
 <section><article>
 <canvas width="1080" height="1080" ref={canvas} aria-label="Avatar preview"/>
 <div className="tools"><button onClick={()=>{clearPhoto();set(initial);select("Team")}}>↺ Reset</button>
 <button onClick={surprise}>✦ Surprise me</button></div>
 </article><aside>
 <small>PADDOCK COLLECTION　 /　 01</small>
 <h1>Make your fan PFP</h1>
 <nav><button aria-pressed={tab==='Team'} onClick={()=>select('Team')}>Team</button>{tabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>select(t)}>{t}</button>)}</nav>
 {tab==='Team'?<div className="teams">
 <h2>Choose your team</h2>
 <p>Pick a team to explore its headwear and outfits.</p>
 <div>{teams.map(team=><button key={team.name} onClick={()=>{
   set({...look,Headwear:team.hats[0],Outfit:team.outfits[0],Cheek:0})
   select('Headwear')
 }}>
 <i style={thumbnail(team.hats[0])}/>
 <span style={{borderColor:team.color}}>{team.name} →</span>
 </button>)}</div></div>:<>
 {tab==='Background'&&<div className="upload">
 <input hidden ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
   const file=e.target.files?.[0]
   e.target.value=''
   if(file)void upload(file)
 }}/>
 <button onClick={()=>input.current?.click()}>{photo?'Replace photo':'+ Upload photo'}</button>
 {photo&&<button onClick={clearPhoto}>Remove</button>}
 <p role="status">{message||'Your photo stays on this device.'}</p>
 {photo&&(['Zoom','Horizontal','Vertical'] as const).map(key=>
 <label key={key}>{key}<input type="range" min={key==='Zoom'?100:0} max={key==='Zoom'?300:100}
 value={photo[key]} onChange={e=>setPhoto({...photo,[key]:e.target.valueAsNumber})}/></label>)}
 </div>}
 <div className="grid">{choices(tab).map(i=>({i,v:options[tab][i]})).map(({v,i})=>
 <button key={v} aria-label={tab+' '+v} aria-pressed={look[tab]===i&&!(tab==='Background'&&photo)} onClick={()=>{
   if(tab==='Background')clearPhoto()
   set({...look,[tab]:i})
 }}>
 {tab==='Headwear'||tab==='Outfit'?<Preview look={look} tab={tab} index={i}/>: 
 v.startsWith('#')?<em style={{background:v}}/>:null}
 {!v.startsWith('#')&&v}</button>)}</div></>}
 {message&&tab!=="Background"&&<p role="status">{message}</p>}
 <button className="save" onClick={download}>Download PNG　↓</button>
 <footer>1080 × 1080 px　·　Square image with circular preview</footer>
 </aside></section></main>
}
Promise.all([...sheets,portraits].map(sheet=>sheet.decode())).then(()=>createRoot(document.getElementById('root')!).render(<Studio/>)).catch(()=>{document.getElementById('root')!.textContent='Could not load the portrait sheet. Please reload.'})

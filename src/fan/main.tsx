import {createRoot} from 'react-dom/client'
import {useLayoutEffect,useRef,useState} from 'react'
import {tones} from '../data/teams'
import './studio.css'

const sheets=['looks','mercedes-redbull','alpine-williams','aston-audi','cadillac','racingbulls-haas'].map(name=>{
 const image=new Image()
 image.src=import.meta.env.BASE_URL+'fan/'+name+'.png'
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
 'Blue cow','Lawson 30','Lindblad 41','RB white','Eagle','Bearman 87','Ocon 31','Haas cap']
const shirts=['Ferrari red','Ferrari carbon','McLaren',
 'Mercedes black','Mercedes white','Red Bull navy','Hadjar 6','Verstappen 3',
 'Alpine blue','Alpine black','Williams navy','Albon 23','Sainz 55','Sainz racing',
 'Aston green','Alonso 14','Stroll 18','Audi grey','Bortoleto cream','Hülkenberg 27',
 'Cadillac black','Cadillac white','Pérez 11',
 'RB team','Lawson 30','Lindblad 41','Haas team','Bearman 87','Ocon 31','Haas polo']
const colors=['#ffdfcd','#f8edcc','#d5ead9','#cce5fa','#e4ddfa','#ffd8e1','#ffffff','#18294b']
const numbers=['None','16','44','4','81','12','63','6','3','43','10','23','55','14','18','5','27','77','11','30','41','87','31']
const options={Headwear:hats,Outfit:shirts,Skin:tones,Cheek:numbers,Background:colors}
type Tab=keyof typeof options
const tabs=Object.keys(options) as Tab[]
const initial={Headwear:0,Outfit:0,Skin:0,Cheek:0,Background:1}
const teams=[
 {name:'Ferrari',hats:[0,1,2,3],Outfit:0,color:'#d82532'},
 {name:'McLaren',hats:[4,5,6,7],Outfit:2,color:'#ff8700'},
 {name:'Mercedes',hats:[8,9,10,11],Outfit:3,color:'#00a99e'},
 {name:'Red Bull',hats:[12,13,14,15],Outfit:5,color:'#203d86'},
 {name:'Alpine',hats:[16,17,18,19],Outfit:8,color:'#f493c6'},
 {name:'Williams',hats:[20,21,22,23],Outfit:10,color:'#167cda'},
 {name:'Aston Martin',hats:[24,25,26,27],Outfit:14,color:'#00675d'},
 {name:'Audi',hats:[28,29,30,31],Outfit:17,color:'#e52a32'},
 {name:'Cadillac',hats:[32,33,34,35],Outfit:20,color:'#242426'},
 {name:'Racing Bulls',hats:[36,37,38,39],Outfit:23,color:'#1756c7'},
 {name:'Haas',hats:[40,41,42,43],Outfit:26,color:'#e21a31'},
]
type Photo={image:HTMLImageElement,Zoom:number,Horizontal:number,Vertical:number}
function draw(canvas:HTMLCanvasElement,look:typeof initial,photo:Photo|null){
 const ctx=canvas.getContext('2d')!
 const {Headwear:h,Outfit:o,Skin:s,Cheek:n,Background:b}=look
 ctx.clearRect(0,0,1080,1080)
 ctx.save()
 ctx.scale(2.7,2.7)
 ctx.translate(-22,3)
 if([5,12,16,20,36].includes(h)){ctx.translate(222,397);ctx.scale(.89,.89);ctx.translate(-222,-397)}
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
 tile([1,3,6,9,10,12,13,14,17,18,20,21,22,23,24,25,27,28,29,31,32,33,34,36,37,38,40,41,42,43][o])
 ctx.save()
 ctx.beginPath()
 ctx.moveTo(0,320)
 ctx.lineTo(145,320)
 ctx.quadraticCurveTo(221,360,298,320)
 ctx.lineTo(443,320)
 ctx.lineTo(443,0)
 ctx.lineTo(0,0)
 ctx.closePath()
 ctx.clearRect(0,0,443,360)
 tile(h)
 ctx.restore()
 if(n){
   ctx.translate(284,274)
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
function Studio(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [look,set]=useState(initial)
 const teamHats=teams.find(team=>team.hats.includes(look.Headwear))!.hats
 function choices(tab:Tab){
   return tab==='Headwear'?teamHats:options[tab].map((_,i)=>i)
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
 useLayoutEffect(()=>draw(canvas.current!,look,photo),[look,photo])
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
 <p>Choose your team’s headwear, then mix in any outfit.</p>
 <div>{teams.map(team=><button key={team.name} onClick={()=>{
   set({...look,Headwear:team.hats[0],Outfit:team.Outfit,Cheek:0})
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
 {tab==='Headwear'?<i style={thumbnail(i)}/>:
 v.startsWith('#')?<em style={{background:v}}/>:null}
 {!v.startsWith('#')&&v}</button>)}</div></>}
 <button className="save" onClick={download}>Download PNG　↓</button>
 <footer>1080 × 1080 px　·　Square image with circular preview</footer>
 </aside></section></main>
}
Promise.all(sheets.map(sheet=>sheet.decode())).then(()=>createRoot(document.getElementById('root')!).render(<Studio/>)).catch(()=>{document.getElementById('root')!.textContent='Could not load the portrait sheet. Please reload.'})

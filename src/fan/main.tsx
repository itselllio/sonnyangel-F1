import {createRoot} from 'react-dom/client'
import {useLayoutEffect,useRef,useState} from 'react'
import {tones} from '../data/teams'
import './studio.css'

const sheet = new Image()
sheet.src = import.meta.env.BASE_URL+'fan/looks.png'
const hats=['Pony','Leclerc 16','Hamilton 44','Carbon 44','Frog','Koala','Black cap','Piastri 81']
const shirts=['Ferrari red','Ferrari carbon','McLaren']
const colors=['#ffdfcd','#f8edcc','#d5ead9','#cce5fa','#e4ddfa','#ffd8e1','#ffffff','#18294b']
const numbers=['None','16','44','4','81']
const options={Headwear:hats,Outfit:shirts,Skin:tones,Cheek:numbers,Background:colors}
type Tab=keyof typeof options
const tabs=Object.keys(options) as Tab[]
const initial={Headwear:0,Outfit:0,Skin:0,Cheek:0,Background:1}
function draw(canvas:HTMLCanvasElement,look:typeof initial){
 const ctx=canvas.getContext('2d')!
 const {Headwear:h,Outfit:o,Skin:s,Cheek:n,Background:b}=look
 ctx.fillStyle=colors[b]
 ctx.fillRect(0,0,1080,1080)
 ctx.save()
 ctx.scale(2.7,2.7)
 ctx.translate(-22,3)
 if(h===5){ctx.translate(222,397);ctx.scale(.89,.89);ctx.translate(-222,-397)}
 function tile(i:number){
   const layer=document.createElement('canvas')
   layer.width=443
   layer.height=429
   const buffer=layer.getContext('2d')!
   buffer.drawImage(sheet,Math.round(i%4*443.5),i<4?6:452,443,429,0,0,443,429)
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
 tile([1,3,6][o])
 ctx.save()
 ctx.beginPath()
 ctx.moveTo(0,320)
 ctx.lineTo(145,320)
 ctx.quadraticCurveTo(221,360,298,320)
 ctx.lineTo(443,320)
 ctx.lineTo(443,0)
 ctx.lineTo(0,0)
 ctx.closePath()
 ctx.fillStyle=colors[b]
 ctx.fillRect(0,0,443,360)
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
}
function Studio(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [look,set]=useState(initial)
 const [tab,select]=useState<Tab>('Headwear')
 useLayoutEffect(()=>draw(canvas.current!,look),[look])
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
 <div className="tools"><button onClick={()=>set(initial)}>↺ Reset</button>
 <button onClick={()=>set(Object.fromEntries(tabs.map(t=>[t,Math.floor(Math.random()*options[t].length)])) as typeof initial)}>✦ Surprise me</button></div>
 </article><aside>
 <small>PADDOCK COLLECTION　 /　 01</small>
 <h1>Make your fan PFP</h1>
 <nav>{tabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>select(t)}>{t}</button>)}</nav>
 <div className="grid">{options[tab].map((v,i)=>
 <button key={v} aria-label={tab+' '+v} aria-pressed={look[tab]===i} onClick={()=>set({...look,[tab]:i})}>
 {tab==='Headwear'?<i style={{backgroundPosition:(i%4*100/3)+'% '+(i<4?0:100)+'%'}}/>:
 v.startsWith('#')?<em style={{background:v}}/>:null}
 {!v.startsWith('#')&&v}</button>)}</div>
 <button className="save" onClick={download}>Download PNG　↓</button>
 <footer>1080 × 1080 px　·　Square image with circular preview</footer>
 </aside></section></main>
}
sheet.decode().then(()=>createRoot(document.getElementById('root')!).render(<Studio/>)).catch(()=>{document.getElementById('root')!.textContent='Could not load the portrait sheet. Please reload.'})

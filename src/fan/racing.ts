import silhouettes from './outlines.json'

// Headwear index to source chin height in the 1728 × 2304 studio photos.
const chins:Record<keyof typeof silhouettes,number>={
  0:1024, 1:1025, 2:1004,
  4:1046, 5:1047, 6:1042,
  8:1040, 10:1050,
  12:981, 13:1056,
  16:1032, 18:1020,
  20:1026, 21:1006, 22:998,
  24:1020, 25:1054, 26:1050, 27:999,
  28:935, 29:1058, 30:1022, 31:983,
  32:990, 33:989, 34:1005, 35:935,
  36:1040, 37:1038, 38:1062, 39:1003,
  40:998, 41:1037, 42:1035, 43:1040,
  44:989, 45:1060
}
const suits=[1,6,10,13,18,22,26,30,34,38,40]
export function sourceFor(h:number){
 return h in chins?h:suits[Math.floor(h/4)]
}
const tinted=new WeakMap<HTMLImageElement,HTMLCanvasElement>()
function skinMask(image:HTMLImageElement,chin:number){
 const cached=tinted.get(image)
 if(cached)return cached
 const mask=document.createElement('canvas')
 mask.width=640
 mask.height=520
 const ctx=mask.getContext('2d')!
 ctx.drawImage(image,544,chin-520,640,520,0,0,640,520)
 const pixels=ctx.getImageData(0,0,640,520)
 const d=pixels.data
 for(let i=0;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2]
   d[i+3]=255*Math.max(0,Math.min(1,(r-g-4)/18,(g-b+2)/12,(g-55)/40,(r-90)/40,(g-r*.53)/20))
   d[i]=155;d[i+1]=113;d[i+2]=88
 }
 ctx.putImageData(pixels,0,0)
 tinted.set(image,mask)
 return mask
}
export function racingPortrait(ctx:CanvasRenderingContext2D,image:HTMLImageElement,h:number,tone:number){
 const id=sourceFor(h)
 const key=String(id) as keyof typeof silhouettes
 const chin=chins[key]
 ctx.save()
 ctx.translate(222,338)
 ctx.scale(.39,.39)
 ctx.translate(-864,-chin)
 ctx.clip(new Path2D(silhouettes[key]),"evenodd")
 if(id!==h)ctx.clip(new Path2D(`M0 ${chin-45} H686 Q864 ${chin+48} 1042 ${chin-45} H1728 V1380 H0 Z`))
 ctx.drawImage(image,0,0)
 if(tone&&id===h){
   ctx.globalCompositeOperation='multiply'
   ctx.globalAlpha=tone*.2
   ctx.drawImage(skinMask(image,chin),544,chin-520)
 }
 ctx.restore()
}

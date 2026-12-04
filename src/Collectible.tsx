import { useState } from 'react'
import { motion } from 'framer-motion'
import { tones } from './data/teams'

const baseImage = `${import.meta.env.BASE_URL}images/sonny-base.png`
const suitedMask = `${import.meta.env.BASE_URL}images/sonny-suited-mask.png`
const toneMask = `${import.meta.env.BASE_URL}images/sonny-tone-mask.png`
const toneFilters = [
  'brightness(1) saturate(1) sepia(0) hue-rotate(0deg)',
  'brightness(.95) saturate(1.06) sepia(.04) hue-rotate(-3deg)',
  'brightness(.89) saturate(1.13) sepia(.08) hue-rotate(-5deg)',
  'brightness(.82) saturate(1.17) sepia(.13) hue-rotate(-7deg)',
  'brightness(.69) saturate(1.25) sepia(.20) hue-rotate(-11deg)',
]
export const filterFor = (tone: string) => toneFilters[tones.indexOf(tone)] ?? toneFilters[0]

export function OptionalImage({ src, alt, layer }: { src: string, alt: string, layer?: 'suit' }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading')
  if (status === 'missing') {
    return layer
      ? import.meta.env.DEV && <span className={`asset-note note-${layer}`} role="status">Waiting for {src}</span>
      : <span className="helmet-placeholder">Preview unavailable</span>
  }
  return <img src={src} alt={alt} data-layer={layer}
    hidden={status !== 'ready'}
    onLoad={() => setStatus('ready')} onError={() => setStatus('missing')} draggable={false} />
}

export function Collectible({ skinTone, suit, finalImage, faceMask }: {
  skinTone: string
  suit?: string
  finalImage?: string
  faceMask?: string
}) {
  const [loadedFinal, setLoadedFinal] = useState<string | null>(null)
  const finalReady = !!finalImage && loadedFinal === finalImage
  return <motion.div className="collectible" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .26 }}>
    <div className="portrait" data-finished={finalReady || undefined}>
      <div className="portrait-photo">
        <img className="portrait-base" src={baseImage} width={1120} height={1500} alt="Sonny Angel collectible" draggable={false} />
        <img className="portrait-tone" src={baseImage} alt="" aria-hidden="true" style={{ filter: filterFor(skinTone) }} draggable={false} />
      </div>
      <div className="portrait-shadow" aria-hidden="true" />
      <div className="portrait-outfit">
        {suit && !finalReady && <OptionalImage key={suit} src={suit} alt="Selected team racing suit" layer="suit" />}
        {finalImage && <img key={finalImage} src={finalImage} alt="Finished driver figurine" data-layer="final"
          hidden={!finalReady} onLoad={() => setLoadedFinal(finalImage)}
          onError={() => setLoadedFinal(current => current === finalImage ? null : current)} draggable={false} />}
        {finalReady && faceMask && <img src={finalImage} alt="" aria-hidden="true" className="final-tone" data-face-mask={faceMask}
          style={{ filter: filterFor(skinTone), maskImage: `url("${faceMask}")` }} draggable={false} />}
      </div>
    </div>
  </motion.div>
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export async function downloadCollectible(stage: HTMLElement, skinTone: string, filename: string) {
  const layers = [...stage.querySelectorAll<HTMLImageElement>('.portrait-outfit img[data-layer]:not([hidden])')]
  const finished = layers.find(image => image.dataset.layer === 'final')
  const faceMask = stage.querySelector<HTMLImageElement>('[data-face-mask]')?.dataset.faceMask
  const [base, mask, coverage, finishedFaceMask] = await Promise.all([
    loadImage(baseImage),
    loadImage(toneMask),
    layers.some(image => image.dataset.layer === 'suit') ? loadImage(suitedMask) : null,
    faceMask ? loadImage(faceMask) : null,
    ...layers.map(image => image.decode()),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = base.naturalWidth
  canvas.height = base.naturalHeight
  const ctx = canvas.getContext('2d')
  const overlay = document.createElement('canvas')
  overlay.width = canvas.width
  overlay.height = canvas.height
  const tone = overlay.getContext('2d')
  if (!ctx || !tone) throw Error('Image export is unavailable in this browser.')
  ctx.drawImage(base, 0, 0)
  tone.filter = filterFor(skinTone)
  tone.drawImage(base, 0, 0)
  tone.filter = 'none'
  tone.globalCompositeOperation = 'destination-in'
  tone.drawImage(mask, 0, 0)
  ctx.drawImage(overlay, 0, 0)
  if (coverage) {
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(coverage, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
  }
  if (finished) {
    ctx.globalCompositeOperation = 'destination-in'
    tone.globalCompositeOperation = 'source-over'
    tone.clearRect(0, 0, canvas.width, canvas.height)
    tone.beginPath()
    tone.ellipse(canvas.width * .5, canvas.height * .286, canvas.width * .155, canvas.height * .076, 0, 0, Math.PI * 2)
    tone.fill()
    ctx.drawImage(overlay, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
  }
  layers.forEach(image => ctx.drawImage(image, 0, 0, canvas.width, canvas.height))
  if (finished && finishedFaceMask) {
    tone.globalCompositeOperation = 'source-over'
    tone.clearRect(0, 0, canvas.width, canvas.height)
    tone.filter = filterFor(skinTone)
    tone.drawImage(finished, 0, 0)
    tone.filter = 'none'
    tone.globalCompositeOperation = 'destination-in'
    tone.drawImage(finishedFaceMask, 0, 0)
    ctx.drawImage(overlay, 0, 0)
  }
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw Error('Could not create the PNG.')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

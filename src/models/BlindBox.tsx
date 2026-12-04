import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group, MeshBasicMaterial,
  SRGBColorSpace,
} from 'three'
import type { TeamId } from '../data/teams'
import type { Driver } from '../data/drivers'
import { filterFor } from '../Collectible'

const boxHeight = 3.16
const frontWidth = 1.08
type Point = [number, number]
const corners: Point[] = [
  [-.86, 0], [-frontWidth / 2, .69], [frontWidth / 2, .69],
  [.86, 0], [.54, -.69], [-.54, -.69],
]
export type BoxPrint = { driver: Driver, skinTone: string }

const boxColors = {
  ferrari: ['#821b27', '#bd3036'],
  mercedes: ['#10363b', '#26887f'],
  williams: ['#16386b', '#6594c3'],
  audi: ['#8c2532', '#c65b60'],
  cadillac: ['#1a2029', '#525761'],
  alpine: ['#743653', '#da8cb0'],
  'aston-martin': ['#103c33', '#39896b'],
  'red-bull': ['#121e46', '#303f73'],
  mclaren: ['#87431e', '#e68635'],
  'racing-bulls': ['#263d76', '#91a9d1'],
  haas: ['#802d38', '#c86164'],
} satisfies Record<TeamId, [string, string]>

function drawHelmet(ctx: CanvasRenderingContext2D, map: CanvasTexture) {
  const helmet = new Image()
  helmet.onload = () => {
    ctx.save()
    ctx.translate(254, 210)
    ctx.scale(.59, .405)
    const outline = new Path2D('M96 725 C68 683 42 584 50 496 C61 381 134 290 235 220 C341 148 458 122 547 56 Q571 43 571 65 L574 135 C696 163 761 231 798 310 C834 386 848 456 851 513 C852 571 819 622 758 654 C699 693 660 742 597 805 C535 889 472 1029 394 1092 C350 1059 256 1022 210 973 C166 916 127 811 96 725 Z')
    ctx.clip(outline)
    ctx.globalCompositeOperation = 'multiply'
    ctx.globalAlpha = .92
    ctx.filter = 'saturate(.84) contrast(.94)'
    ctx.drawImage(helmet, 0, 0)
    ctx.restore()
    map.needsUpdate = true
  }
  helmet.src = `${import.meta.env.BASE_URL}images/box-leclerc-helmet.png`
}

function makePaper(front: boolean, shade: string, print?: BoxPrint) {
  const canvas = document.createElement('canvas')
  canvas.width = front ? 1024 : 512
  canvas.height = 2048
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const cream = ctx.createLinearGradient(0, 0, width, height / 2)
  cream.addColorStop(0, '#e6dfce')
  cream.addColorStop(.16, '#fffdf2')
  cream.addColorStop(.84, '#f5efdd')
  cream.addColorStop(1, '#e1dacc')
  ctx.fillStyle = cream
  ctx.fillRect(0, 0, width, height / 2)
  const navy = ctx.createLinearGradient(0, height / 2, width, height)
  navy.addColorStop(0, '#244276')
  navy.addColorStop(.46, '#183260')
  navy.addColorStop(1, '#11264c')
  ctx.fillStyle = navy
  ctx.fillRect(0, height / 2, width, height / 2)
  const check = 64
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 928, width, check * 3)
  ctx.fillStyle = '#12141a'
  for (let row = 0; row < 3; row++) {
    for (let column = row % 2; column < width / check; column += 2) {
      ctx.fillRect(column * check, 928 + row * check, check, check)
    }
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  if (print) {
    const [top, middle] = boxColors[print.driver.teamId]
    const finish = ctx.createLinearGradient(0, 0, 0, height)
    finish.addColorStop(0, top)
    finish.addColorStop(.43, middle)
    if (['williams', 'audi', 'racing-bulls', 'haas'].includes(print.driver.teamId)) finish.addColorStop(.64, '#f7f2e9')
    finish.addColorStop(.8, '#f4e6bd')
    finish.addColorStop(1, '#ebd79f')
    ctx.fillStyle = finish
    ctx.fillRect(0, 0, width, height)
  }
  if (front) {
    ctx.fillStyle = '#fff4df'
    ctx.font = '800 120px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Sonny Angel', width / 2, print ? 220 : 1370)
    ctx.fillStyle = '#ff987e'
    ctx.font = 'italic 900 160px system-ui, sans-serif'
    ctx.fillText('× F1', width / 2, print ? 400 : 1557)
    ctx.fillStyle = '#fff4df'
    ctx.font = '700 51px system-ui, sans-serif'
    if (print) ctx.fillStyle = boxColors[print.driver.teamId][0]
    ctx.fillText(print ? `#${print.driver.number}  ${print.driver.name}` : 'MINI RACING FIGURE', width / 2, print ? 1860 : 1763, width * .9)

    if (print) {
      const figure = new Image()
      const mask = new Image()
      figure.src = print.driver.finalImage
      mask.src = print.driver.faceMask
      void figure.decode().then(async () => {
        const printWidth = width * .88
        const printHeight = printWidth * frontWidth / width * figure.naturalHeight / figure.naturalWidth * canvas.height / boxHeight
        const x = (width - printWidth) / 2
        const y = (2200 - printHeight) / 2
        ctx.drawImage(figure, x, y, printWidth, printHeight)
        map.needsUpdate = true
        await mask.decode()
        const layer = document.createElement('canvas')
        layer.width = figure.naturalWidth
        layer.height = figure.naturalHeight
        const ink = layer.getContext('2d')!
        ink.filter = filterFor(print.skinTone)
        ink.drawImage(figure, 0, 0)
        ink.filter = 'none'
        ink.globalCompositeOperation = 'destination-in'
        ink.drawImage(mask, 0, 0)
        ctx.drawImage(layer, x, y, printWidth, printHeight)
        map.needsUpdate = true
      }).catch(() => {})
      return new MeshBasicMaterial({ map, color: shade, side: DoubleSide, toneMapped: false, transparent: true })
    }
    drawHelmet(ctx, map)
    ctx.save()
    ctx.translate(818, 181)
    ctx.rotate(.16)
    ctx.fillStyle = '#193461'
    ctx.beginPath()
    ctx.arc(0, 0, 104, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = '#fff4df'
    ctx.font = '700 55px system-ui, sans-serif'
    ctx.fillText('2026', 0, -4)
    ctx.font = 'italic 800 49px system-ui, sans-serif'
    ctx.fillText('F1', 0, 54)
    ctx.restore()

    const head = new Image()
    head.onload = () => {
      // Convert the original image aspect ratio through the physical panel dimensions.
      const printWidth = width * .68
      const physicalWidth = frontWidth * printWidth / width
      const physicalHeight = physicalWidth * head.naturalHeight / head.naturalWidth
      const printHeight = physicalHeight * canvas.height / height
      ctx.drawImage(head, (width - printWidth) / 2, 928 - printHeight, printWidth, printHeight)
      map.needsUpdate = true
    }
    head.src = `${import.meta.env.BASE_URL}images/box-head.png`
  }
  return new MeshBasicMaterial({ map, color: shade, side: DoubleSide, toneMapped: false, transparent: true })
}

function polygon(vertices: number[][], uv?: number[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices.flat(), 3))
  if (uv) geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(vertices.slice(2).flatMap((_, index) => [0, index + 1, index + 2]))
  geometry.computeVertexNormals()
  return geometry
}

export function BlindBox({ progress, onOpen, print }: { progress: { current: number }, onOpen?: () => void, print?: BoxPrint }) {
  const group = useRef<Group>(null!)
  const flap = useRef<Group>(null!)
  const [hover, setHover] = useState(false)
  const surfaces = useMemo(() => {
    const walls = corners.map(([x, z], i) => {
      const [x2, z2] = corners[(i + 1) % corners.length]
      return polygon([[x, 0, z], [x2, 0, z2], [x2, boxHeight, z2], [x, boxHeight, z]], [0, 0, 1, 0, 1, 1, 0, 1])
    })
    const lid = polygon(corners.map(([x, z]) => [x, 0, z + .69]))
    const materials = [makePaper(true, '#ffffff', print), makePaper(false, '#e5e1d6', print), makePaper(false, '#c3cbdb', print)]
    const lidMaterial = new MeshBasicMaterial({ color: print ? boxColors[print.driver.teamId][0] : '#f3ecdb', side: DoubleSide, toneMapped: false, transparent: true })
    return { walls, lid, materials, lidMaterial }
  }, [print])
  useEffect(() => () => {
    surfaces.walls.forEach(wall => wall.dispose())
    surfaces.lid.dispose()
    surfaces.materials.forEach(material => {
      material.map?.dispose()
      material.dispose()
    })
    surfaces.lidMaterial.dispose()
  }, [surfaces])
  useFrame(({ clock }, dt) => {
    const t = progress.current
    const fade = Math.max(0, Math.min(1, (t - 1.05) / .76))
    const ease = 1 - Math.exp(-10 * dt)
    group.current.position.y += (((hover && !t ? .075 + Math.sin(clock.elapsedTime * 4) * .027 : 0) - fade * 2.5) - group.current.position.y) * ease
    flap.current.rotation.x = -2.13 * Math.max(0, Math.min(1, (t - .43) / .44))
    surfaces.materials.forEach(material => { material.opacity = 1 - fade })
    surfaces.lidMaterial.opacity = 1 - fade
  })

  return <group ref={group} rotation={print ? [0, -.28, 0] : undefined} onPointerOver={onOpen ? () => setHover(true) : undefined} onPointerOut={() => setHover(false)} onClick={onOpen}>
    {surfaces.walls.map((wall, index) => <mesh key={index} geometry={wall} material={surfaces.materials[index === 1 ? 0 : index < 2 ? 1 : 2]} />)}
    <group ref={flap} position={[0, boxHeight, -.69]}>
      <mesh geometry={surfaces.lid} material={surfaces.lidMaterial} />
    </group>
  </group>
}

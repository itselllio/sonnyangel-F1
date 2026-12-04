import { Component, useEffect, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { Vector3 } from 'three'
import { BlindBox, type BoxPrint } from './models/BlindBox'

export type Step = 1 | 2 | 3 | 4 | 5

type StudioProps = {
  step: Step
  opening: boolean
  onOpen: () => void
  onReveal: () => void
  print?: BoxPrint
}

const boxCamera = new Vector3(0, 1.6, 8.5)
const figureCamera = new Vector3(0, 1.56, 5.7)
const boxFocus = new Vector3(0, 1.6, 0)
const figureFocus = new Vector3(0, 1.22, 0)

function Scene({ step, opening, onOpen, onReveal, print }: StudioProps) {
  const time = useRef(0)
  const focus = useRef(boxFocus.clone())
  const camera = useThree(state => state.camera)
  useEffect(() => {
    if (!opening) time.current = 0
  }, [step, opening])

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, .05)
    if (opening) {
      time.current += dt
      if (time.current > 2.05) onReveal()
    }
    const t = time.current
    if (step === 1 || step === 5) {
      const close = t > 1.34
      const lift = step === 1 && t > .74 && t <= 1.34
      const ease = 1 - Math.exp(-5 * dt)
      camera.position.lerp(close ? figureCamera : boxCamera, ease)
      focus.current.lerp(close ? figureFocus : boxFocus, ease)
      camera.lookAt(focus.current.x, focus.current.y + (lift ? .35 * Math.sin(Math.PI * (t - .74) / .60) : 0), 0)
    }
  })

  return <>
    <hemisphereLight intensity={1.9} color="#fff7ef" groundColor="#e7cbbb" />
    <directionalLight intensity={2.13} position={[-3, 5, 5]} color="#fff4eb" />
    <directionalLight intensity={1.25} position={[3, 4, -3]} color="#ffe1f3" />
    <directionalLight intensity={.48} position={[2, 1, 4]} color="#ebe2ff" />
    <ContactShadows position={[0, -.015, 0]} opacity={.29} scale={6} blur={2.7} far={4} color="#705746" resolution={256} />
    {step === 1 && <BlindBox progress={time} onOpen={onOpen} />}
    {step === 5 && print && <BlindBox progress={time} print={print} />}
  </>
}

class StudioBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <p className="webgl-message">The 3D studio requires WebGL.</p> : this.props.children
  }
}

export function Studio(props: StudioProps) {
  return <StudioBoundary><Canvas frameloop={props.step === 1 || props.step === 5 ? "always" : "never"} dpr={[1.5, 2]} camera={{ position: boxCamera, fov: 35 }} fallback={<p className="webgl-message">The 3D studio requires WebGL.</p>}>
    <Scene {...props} />
  </Canvas></StudioBoundary>
}

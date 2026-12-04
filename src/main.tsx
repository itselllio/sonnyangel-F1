import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Studio, type Step } from './Studio'
import { Collectible, OptionalImage, downloadCollectible } from './Collectible'
import { teams, tones, type TeamId } from './data/teams'
import { drivers, type Driver } from './data/drivers'
import type { ReactNode } from 'react'
import './style.css'

function Icon({ kind }: { kind: 'arrow' | 'back' | 'reset' | 'box' | 'drag' | 'spark' }) {
  const paths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    back: 'M20 12H5m6-6-6 6 6 6',
    reset: 'M4 11a8 8 0 1 1 2 6M4 5v6h6',
    box: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9m-4-16 8 4.5',
    drag: 'M4 12h16m-12-4-4 4 4 4m8-8 4 4-4 4',
    spark: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
  }
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]} /></svg>
}

function Carousel({ title, children }: { title: string, children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number, scroll: number, moved: boolean } | null>(null)
  const slide = (direction: number) => list.current?.scrollBy({ left: direction * 320, behavior: 'smooth' })
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !event.buttons) return
    const distance = event.clientX - drag.current.x
    if (Math.abs(distance) > 5 && !drag.current.moved) {
      drag.current.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (drag.current.moved) event.currentTarget.scrollLeft = drag.current.scroll - distance
  }
  return <section className="team-section" aria-label={title}>
    <div className="team-heading"><h2>{title}</h2><div className="flex gap-2">
      <button className="icon-button" aria-label={`Scroll ${title.toLowerCase()} left`} onClick={() => slide(-1)}><Icon kind="back" /></button>
      <button className="icon-button" aria-label={`Scroll ${title.toLowerCase()} right`} onClick={() => slide(1)}><Icon kind="arrow" /></button>
    </div></div>
    <div className="team-list" ref={list} onPointerDown={event => {
      drag.current = event.pointerType === 'mouse' && event.button === 0
        ? { x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false } : null
    }} onPointerMove={move} onPointerCancel={() => { drag.current = null }} onClickCapture={event => {
      if (event.detail && drag.current?.moved) event.stopPropagation()
      drag.current = null
    }}>
      {children}
    </div>
  </section>
}

function App() {
  const [step, setStep] = useState<Step>(1)
  const [opening, setOpening] = useState(false)
  const [skinTone, setSkinTone] = useState(tones[0])
  const [selectedTeam, setSelectedTeam] = useState<TeamId | null>(null)
  const [selectedDriver, setSelectedDriver] = useState<Driver['id'] | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const stage = useRef<HTMLElement>(null)
  const driver = drivers.find(item => item.id === selectedDriver)
  const boxPrint = useMemo(() => driver ? { driver, skinTone } : undefined, [driver, skinTone])
  const activeDriver = step === 4 ? driver : undefined
  const teamDrivers = drivers.filter(item => item.teamId === selectedTeam)
  const swipe = useRef<{ x: number, id: number } | null>(null)
  const team = teams.find(item => item.id === selectedTeam)
  const finalImage = activeDriver?.finalImage
  const faceMask = activeDriver?.faceMask

  function cycle(direction: number) {
    setSkinTone(current => tones[(tones.indexOf(current) + direction + tones.length) % tones.length])
  }
  function pickTeam(id: TeamId) {
    if (id !== selectedTeam) setSelectedDriver(null)
    setSelectedTeam(id)
  }
  async function save() {
    if (!stage.current || saving) return
    setSaving(true)
    setSaveError('')
    try {
      await downloadCollectible(stage.current, skinTone, `sonny-angel-${team?.id ?? 'f1'}${driver ? `-${driver.id}` : ''}.png`)
    } catch {
      setSaveError('The PNG could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }
  function reset() {
    setOpening(false)
    setSkinTone(tones[0])
    setSelectedTeam(null)
    setSelectedDriver(null)
    setSaveError('')
    setStep(1)
  }
  function open() { if (step === 1) setOpening(true) }
  function reveal() { setOpening(false); setStep(2) }

  return <MotionConfig reducedMotion="user"><main className="shell" data-step={step}>
    <nav className="flow-progress" aria-label="Customization progress">
      <ol>{['Unbox', 'Skin tone', 'Pick a team', 'Helmet', 'Your box'].map((label, index) =>
        <li key={label} aria-current={step === index + 1 ? 'step' : undefined}><span>{index + 1}</span> {label}</li>
      )}</ol>
    </nav>
    <div className="workbench" data-step={step}>
      <section ref={stage} className="stage" aria-label={step === 1 ? "Interactive 3D blind box" : step === 5 ? `${driver?.name} collector box` : "Sonny Angel preview"} tabIndex={step === 2 ? 0 : undefined}
        onKeyDown={event => {
          if (step !== 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
          event.preventDefault()
          cycle(event.key === 'ArrowLeft' ? -1 : 1)
        }}
        onPointerDown={event => {
          if (step === 2 && event.button === 0) {
            swipe.current = { x: event.clientX, id: event.pointerId }
            event.currentTarget.setPointerCapture(event.pointerId)
          }
        }}
        onPointerUp={event => {
          if (step !== 2 || swipe.current?.id !== event.pointerId) return
          const distance = event.clientX - swipe.current.x
          swipe.current = null
          if (Math.abs(distance) > 28) cycle(distance < 0 ? 1 : -1)
        }}
        onPointerCancel={() => { swipe.current = null }}>
        <div className="canvas-wrap" hidden={step !== 1 && step !== 5}><Studio step={step} opening={opening} onOpen={open} onReveal={reveal} print={boxPrint} /></div>
        {step >= 2 && step <= 4 && <Collectible skinTone={skinTone} suit={step >= 3 ? team?.suit : undefined} finalImage={finalImage} faceMask={faceMask} />}
      </section>
      <AnimatePresence mode="wait" initial={false}>
        {step === 1 && <motion.button key="open" className="open-label" onClick={open} disabled={opening} exit={{ opacity: 0 }}>
          {opening ? 'opening…' : 'open the box'}
        </motion.button>}
        {step === 2 && <motion.section key="tones" className="tone-panel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1>Skin tone</h1>
          <div className="tone-controls" role="group" aria-label="Skin tone"
            onPointerDown={event => {
              if (event.button === 0) swipe.current = { x: event.clientX, id: event.pointerId }
            }}
            onPointerMove={event => {
              if (swipe.current?.id !== event.pointerId || Math.abs(event.clientX - swipe.current.x) <= 12) return
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerUp={event => {
              if (swipe.current?.id !== event.pointerId) return
              const distance = event.clientX - swipe.current.x
              swipe.current = null
              if (Math.abs(distance) > 28) cycle(distance < 0 ? 1 : -1)
            }}
            onPointerCancel={() => { swipe.current = null }}>
            <button className="tone-arrow" aria-label="Previous skin tone" onClick={() => cycle(-1)}><Icon kind="back" /></button>
            <div className="swatch-bar">
              {tones.map((tone, index) => <button style={{ background: tone }} key={tone} aria-label={`Skin tone ${index + 1}, ${tone}`} aria-pressed={tone === skinTone} onClick={() => setSkinTone(tone)} />)}
            </div>
            <button className="tone-arrow" aria-label="Next skin tone" onClick={() => cycle(1)}><Icon kind="arrow" /></button>
          </div>
          <button className="tone-next" onClick={() => setStep(3)}>Confirm & continue <Icon kind="arrow" /></button>
        </motion.section>}
      </AnimatePresence>
    </div>

    {step === 3 && <>
      <Carousel title="Choose your team">
      {teams.map(team => <button key={team.id} className="team-card" aria-pressed={selectedTeam === team.id} onClick={() => pickTeam(team.id)}>
        <img className="team-logo" src={team.logo} alt="" draggable={false} />
        <img className={team.flipCar ? "team-car faces-left" : "team-car"} src={team.car} alt="" draggable={false} />
        <span>{team.name}</span>
      </button>)}
      </Carousel>
      <nav className="team-navigation" aria-label="Customization controls">
        <button className="secondary" onClick={() => setStep(2)}><Icon kind="back" />Back</button>
        <button className="secondary" onClick={reset}><Icon kind="reset" />Open another box</button>
        {team && <button className="secondary continue" onClick={() => setStep(4)}>Confirm & continue <Icon kind="arrow" /></button>}
      </nav>
    </>}
    {step === 4 && <>
      <Carousel title="Put on your helmet">
        {teamDrivers.map(item => <button key={item.id} className="team-card helmet-card" aria-pressed={selectedDriver === item.id}
          onClick={() => { setSelectedDriver(item.id); setSaveError('') }}>
          <strong>#{item.number}</strong>
          <div className={item.id === 'bottas' ? 'helmet-thumb helmet-thumb-angled' : 'helmet-thumb'}><OptionalImage src={item.thumbnail} alt="" /></div>
          <span>{item.name}</span>
        </button>)}
      </Carousel>
      <nav className="team-navigation" aria-label="Customization controls">
        <button className="secondary" onClick={() => setStep(3)}><Icon kind="back" />Back</button>
        <button className="secondary continue" onClick={save} disabled={saving || !driver}>{saving ? 'Saving…' : 'Save / Download'}</button>
        <button className="secondary continue" onClick={() => setStep(5)} disabled={!driver}>View your box <Icon kind="arrow" /></button>
      </nav>
      {saveError && <p className="save-error" role="alert">{saveError}</p>}
    </>}
    {step === 5 && <nav className="team-navigation" aria-label="Customization controls">
      <button className="secondary" onClick={() => setStep(4)}><Icon kind="back" />Back</button>
      <button className="secondary continue" onClick={reset}><Icon kind="reset" />Open another box</button>
    </nav>}
  </main></MotionConfig>
}

createRoot(document.getElementById('root')!).render(<App />)

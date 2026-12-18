import {useLayoutEffect, useRef} from 'react'
import {gsap} from 'gsap'
import {christmas} from './config/christmas'
import {album,asset} from './assets'
import './finale.css'

const framesByMemory = christmas.memories.flatMap(memory =>
  album(memory.photo).map(photo => ({...memory, photo}))
)

type Props = {
  part: 'memories' | 'dedication'
  reduced: boolean
  onFinish: () => void
}

export function Finale({part, reduced, onFinish}: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const finish = useRef(onFinish)
  finish.current = onFinish
  const photos = part === 'memories'
  const lines = [
    ...christmas.closingLines,
    '메리 크리스마스, ' + christmas.girlfriend + '.',
    ...(christmas.showSurprise ? christmas.surprise : [])
  ]

  useLayoutEffect(() => {
    const root = stage.current!
    const frames = Array.from(root.querySelectorAll<HTMLElement>('.film-frame'))
    const interval = photos ? Math.max(2, Math.min(3, 36 / frames.length)) : 3.4
    const fade = reduced ? .16 : .85
    const film = gsap.timeline({onComplete: () => finish.current()})
    film.fromTo(root, {opacity:0}, {opacity:1, duration:fade}, 0)
    frames.forEach((frame, i) => {
      const start = i * interval + .35
      film.fromTo(frame, {opacity:0}, {opacity:1, duration:fade, ease:'sine.inOut'}, start)
      if (photos && !reduced) {
        const image = frame.querySelector('.film-print')!
        const direction = i % 2 === 0 ? 1 : -1
        film.fromTo(image, {scale:1, xPercent:-direction*1.2}, {
          scale:1.055, xPercent:direction*1.2, duration:interval+fade, ease:'none'
        }, start)
      }
      film.to(frame, {opacity:0, duration:fade, ease:'sine.inOut'}, start + interval - (photos ? 0 : .4))
    })
    film.to(root, {opacity:0, duration:fade}, frames.length * interval + .4)
    const syncPlayback = () => film.paused(document.hidden)
    syncPlayback()
    document.addEventListener('visibilitychange',syncPlayback)
    return () => {
      document.removeEventListener('visibilitychange',syncPlayback)
      film.kill()
    }
  },[photos,reduced])

  return <div ref={stage} className={'film '+part}>
    {photos ? framesByMemory.map((memory,index) =>
      <figure className="film-frame" key={index}>
        <img className="film-print" src={asset(memory.photo)}
          style={{objectPosition:memory.focalPoint}} alt={memory.title}
          onError={e=>{e.currentTarget.src=asset('./art/cabin.webp')}}/>
        <figcaption>{memory.title}</figcaption>
      </figure>
    ) : lines.map((line,i) =>
      <p className="film-frame" key={i}>{line}</p>
    )}
    <button className="skip-film" onClick={onFinish}>{photos?'선물로 건너뛰기':'트리로 돌아가기'}</button>
  </div>
}

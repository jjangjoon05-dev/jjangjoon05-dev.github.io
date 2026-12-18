import {useRef, useState} from 'react'
import {album, asset} from './assets'
import type {christmas} from './config/christmas'

type Props = {
  memory: typeof christmas.memories[number]
  onKeep: () => void
  closing: boolean
}

export function MemoryAlbum({memory, onKeep, closing}:Props) {
  const [index,setIndex] = useState(0)
  const start = useRef<number|null>(null)
  const moved = useRef(false)
  const photos = album(memory.photo)
  const multiple = photos.length > 1
  const last = index === photos.length-1
  function turn(delta:number) {
    if (closing) return
    setIndex(i => Math.max(0, Math.min(photos.length-1, i+delta)))
  }

  return <>
    <button className="polaroid album-photo" autoFocus
      aria-label={multiple ? (last ? '추억 간직하기' : '다음 사진 보기') : '사진을 눌러 추억을 간직해 줘.'}
      onPointerDown={e=>{
        if (!e.isPrimary) return
        moved.current=false
        start.current=e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerCancel={()=>{start.current=null}}
      onPointerUp={e=>{
        if (!e.isPrimary || start.current===null) return
        const distance=e.clientX-start.current
        start.current=null
        if (multiple && Math.abs(distance)>32) {
          moved.current=true
          turn(distance<0 ? 1 : -1)
        }
      }}
      onKeyDown={e=>{
        if (e.key==='ArrowLeft') turn(-1)
        if (e.key==='ArrowRight') turn(1)
      }}
      onClick={e=>{
        if (closing || (moved.current && e.detail>0)) return
        if (last) onKeep()
        else turn(1)
      }}>
      <span className="print">
        <img key={index} src={asset(photos[index])} draggable={false}
          style={{objectFit:memory.fit,objectPosition:memory.focalPoint}}
          alt={memory.title+' '+(index+1)}
          onError={e=>{e.currentTarget.src=asset('./art/cabin.webp')}}/>
      </span>
      <span className="photo-title">{memory.title}</span>
      <span className="handwriting">{memory.message}</span>
    </button>
    {multiple ? <div className="album-actions">
      <button disabled={closing || index===0} onClick={()=>turn(-1)}>이전</button>
      <output aria-live="polite">{index+1} / {photos.length}</output>
      <button disabled={closing || last} onClick={()=>turn(1)}>다음</button>
      <button className="save-memory" onClick={onKeep} disabled={closing}>간직하기</button>
    </div> : <span className="paper-hint">사진을 눌러 추억을 간직해 줘.</span>}
  </>
}

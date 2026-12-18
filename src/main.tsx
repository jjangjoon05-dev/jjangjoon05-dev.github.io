import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {gsap} from 'gsap'
import {christmas as cfg} from './config/christmas'
import {asset,loadArt} from './assets'
import {layout,scene,Motion,Point} from './scene'
import {fresh,persist,restore,Saved,Step} from './progress'
import {sound} from './sound'
import './style.css'
import {Finale} from './Finale'

const late=(step:Step)=>['lighting','montage','gift','envelope','letter','dedication','ending'].includes(step)
const minimize=()=>cfg.animation.gentle || (cfg.animation.respectReducedMotion && matchMedia('(prefers-reduced-motion: reduce)').matches)
function App(){
  const [s,setState]=useState<Saved>(restore), current=useRef(s)
  const [ready,setReady]=useState(false),[failed,setFailed]=useState(false)
  const [busy,setBusy]=useState(false),lock=useRef(false)
  const [pending,setPending]=useState(false),[closing,setClosing]=useState(false)
  const [muted,setMuted]=useState(sound.muted),[instant,setInstant]=useState(false)
  const [toast,setToast]=useState(''),[reset,setReset]=useState(false)
  const [size,setSize]=useState({w:innerWidth,h:innerHeight})
  const root=useRef<HTMLElement>(null),canvas=useRef<HTMLCanvasElement>(null)
  const jobs=useRef(new Set<gsap.core.Animation>()), panel=useRef<HTMLButtonElement>(null)
  const lastPhoto=useRef<Point>({x:.5,y:.5}), activeId=useRef<number|null>(null)
  const memoryReturn=useRef<Step>(s.backTo??'decorate')
  const initialScene=s.step==='memory'?s.backTo??'decorate':s.step
  const m=useRef<Motion>({intro:['intro','ending'].includes(initialScene)?1:0,zoom:1,focus:{x:.5,y:.55},light:late(initialScene)?1:0,
    chest:s.step==='intro'?0:1,opening:['envelope','letter','ending'].includes(initialScene)?1:0,reduced:minimize(),dragged:null,hanging:null})
  const motion=m.current
  function update(v:Saved){current.current=v;setState(v);persist(v)}
  function step(next:Step){update({...current.current,step:next})}
  function hold(v:boolean){lock.current=v;setBusy(v)}
  function run(target:object,vars:gsap.TweenVars){
    const done=vars.onComplete
    const tween=gsap.to(target,{...vars,duration:motion.reduced?Math.min(Number(vars.duration??.3),.06):vars.duration,
      onComplete:()=>{jobs.current.delete(tween);done?.()}})
    jobs.current.add(tween);return tween
  }
  function after(seconds:number,fn:()=>void){const a=gsap.delayedCall(motion.reduced?Math.min(.1,seconds):seconds,()=>{jobs.current.delete(a);fn()});jobs.current.add(a)}
  useEffect(()=>{
    let alive=true;loadArt().then(()=>{if(alive)setReady(true)}).catch(()=>{if(alive)setFailed(true)})
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const change=()=>{motion.reduced=minimize()}
    media.addEventListener?.('change',change)
    const visibility=()=>sound.visibility()
    document.addEventListener('visibilitychange',visibility)
    return ()=>{alive=false;media.removeEventListener?.('change',change);document.removeEventListener('visibilitychange',visibility);jobs.current.forEach(t=>t.kill());sound.stop()}
  },[])
  useLayoutEffect(()=>{
    if(!root.current)return
    const resize=()=>{const r=root.current!.getBoundingClientRect();setSize({w:r.width,h:r.height});motion.dragged=null;activeId.current=null}
    const observer=new ResizeObserver(resize);observer.observe(root.current);resize()
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    if(!ready||!canvas.current)return
    const el=canvas.current,dpr=Math.min(window.devicePixelRatio||1,1.75),{w,h}=size
    el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
    const ctx=el.getContext('2d',{alpha:false});if(!ctx)return
    let frame=0,last=-1000
    function paint(time:number){
      if(document.hidden)return
      const playingFilm=current.current.step==='montage'||current.current.step==='dedication'
      if(time-last>=(playingFilm?65:motion.reduced?50:1000/62)||motion.dragged){
        ctx!.setTransform(dpr,0,0,dpr,0,0);scene(ctx!,w,h,current.current,motion,time);last=time
      }
      frame=requestAnimationFrame(paint)
    }
    const restart=()=>{cancelAnimationFrame(frame);if(!document.hidden)frame=requestAnimationFrame(paint)}
    restart();document.addEventListener('visibilitychange',restart)
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',restart)}
  },[ready,size])
  useEffect(()=>{
    if(s.step==='memory'&&!pending)panel.current?.focus({preventScroll:true})
    if(s.step==='letter'){setInstant(motion.reduced);root.current?.querySelector<HTMLElement>('.letter-scroll')?.focus()}
  },[s.step,pending])
  function audio(){const v=current.current;sound.setFinal(late(v.step==='memory'?v.backTo??'decorate':v.step));sound.start()}
  const {w,h}=size
  const L=layout(w,h,['intro','ending'].includes(s.step)?1:0)
  function pushCamera(focus:Point,z:number,duration:number){
    motion.focus={x:focus.x/w,y:focus.y/h}
    run(motion,{zoom:z,duration,ease:'sine.inOut',overwrite:'auto'})
  }
  function start(){
    if(lock.current||current.current.step!=='intro')return
    audio();hold(true)
    after(.55,()=>{
      sound.effect('wood');step('decorate')
      run(motion,{intro:0,chest:1,duration:1.65,ease:'power2.inOut',onComplete:()=>hold(false)})
    })
  }
  function showMemory(id:number,origin:Point){
    lastPhoto.current={x:origin.x/w,y:origin.y/h}
    setPending(false);setClosing(false);update({...current.current,step:'memory',memory:id,backTo:memoryReturn.current})
    pushCamera(origin,1.055,1.1);sound.effect('paper')
  }
  function attach(id:number,slot:number,from:Point){
    if(lock.current||current.current.step!=='decorate'||current.current.slots[slot]!==null||current.current.slots.includes(id))return
    hold(true);motion.dragged=null;memoryReturn.current='decorate'
    const slots=current.current.slots.slice();slots[slot]=id
    setPending(true);update({...current.current,slots,memory:id,step:'memory'})
    const move={id,from,phase:0};motion.hanging=move;sound.effect('chime',id)
    run(move,{phase:1,duration:.86,ease:'none',onComplete:()=>{
      motion.hanging=null;hold(false);showMemory(id,L.branches[slot])
    }})
  }
  function keep(){
    if(lock.current||s.step!=='memory')return
    hold(true);setClosing(true);sound.effect('paper');run(motion,{zoom:1,duration:.82,ease:'sine.inOut'})
    after(.76,()=>{
      const v=current.current,viewed=[...new Set([...v.viewed,v.memory])]
      const back=memoryReturn.current
      update({...v,viewed,backTo:undefined,step:back==='decorate'?(viewed.length===6?'star':'decorate'):back});setClosing(false);hold(false)
    })
  }
  function placeStar(from?:Point){
    if(lock.current||current.current.step!=='star')return
    hold(true);motion.dragged=null
    const startPoint=from??{x:L.tray.x+L.tray.w/2,y:L.tray.y+L.tray.h*.4}
    const fly={id:6,angle:0,point:startPoint};motion.dragged=fly
    run(startPoint,{...L.top,duration:.7,ease:'power2.inOut',onComplete:()=>{
      motion.dragged=null;step('lighting')
      const sequence=gsap.timeline({onComplete:()=>{jobs.current.delete(sequence);step('montage');hold(false)}})
      jobs.current.add(sequence)
      motion.focus={x:L.top.x/w,y:L.top.y/h}
      sequence.to(motion,{zoom:motion.reduced?1:1.105,duration:1.45,ease:'sine.inOut'},0)
        .call(()=>sound.effect('star'),[],.52)
        .call(()=>sound.setFinal(true),[],2.28)
        .to(motion,{light:1,duration:5.1,ease:'none'},.5)
        .to(motion,{zoom:1,duration:3.18,ease:'sine.inOut'},2.42)
      if(motion.reduced)sequence.timeScale(24)
    }})
  }
  function openGift(){
    if(lock.current||current.current.step!=='gift')return
    hold(true);audio();sound.effect('ribbon');pushCamera(L.gift,1.07,1.8)
    after(.36,()=>{sound.effect('wood');run(motion,{opening:1,duration:1.6,ease:'power2.inOut'})})
    after(2.1,()=>{step('envelope');hold(false)})
  }
  function openEnvelope(){
    if(lock.current||current.current.step!=='envelope')return
    hold(true);setClosing(true);sound.effect('paper')
    after(.95,()=>{setClosing(false);step('letter');hold(false)})
  }
  function finishLetter(){
    if(lock.current)return
    step('dedication')
    run(motion,{intro:1,zoom:1,duration:2.2,ease:'sine.inOut'})
  }
  function replay(){
    setReset(false);jobs.current.forEach(t=>t.kill());jobs.current.clear()
    Object.assign(motion,{intro:1,zoom:1,light:0,opening:0,chest:0,dragged:null,hanging:null})
    hold(false);setClosing(false);setPending(false);setToast('');activeId.current=null;sound.setFinal(false);update(fresh())
  }
  async function exportTree(){
    if(lock.current)return
    hold(true)
    try{
      const a=document.createElement('canvas');a.width=2880;a.height=1920
      const ctx=a.getContext('2d');if(!ctx)throw Error()
      scene(ctx,a.width,a.height,current.current,{...motion,intro:0,zoom:1,light:1,opening:1,dragged:null,hanging:null},3400,true)
      const blob=await new Promise<Blob>((resolve,reject)=>a.toBlob(b=>b?resolve(b):reject(),'image/png'))
      const url=URL.createObjectURL(blob),link=document.createElement('a')
      link.href=url;link.download='우리의 크리스마스트리.png';document.body.append(link);link.click();link.remove()
      window.setTimeout(()=>URL.revokeObjectURL(url),60000);setToast('트리 그림을 저장했어.')
    }catch{setToast('그림을 저장하지 못했어. 한 번 더 눌러줘.')}
    hold(false);after(4,()=>setToast(''))
  }
  function pick(id:number){
    if(lock.current)return
    audio()
    if(id===6){placeStar();return}
    const slot=current.current.slots.indexOf(id)
    if(slot>=0){memoryReturn.current=current.current.step;showMemory(id,L.branches[slot]);return}
    const next=current.current.slots.indexOf(null)
    if(next>=0)attach(id,next,L.items[id])
  }
  const gesture=useRef<{id:number;start:Point;last:Point;drag:boolean}|null>(null)
  function point(e:React.PointerEvent):Point {const r=root.current!.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  function down(e:React.PointerEvent<HTMLButtonElement>,id:number){
    if(lock.current||activeId.current!==null||e.button!==0)return
    audio();activeId.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)
    const pt=point(e);gesture.current={id,start:pt,last:pt,drag:false}
  }
  function move(e:React.PointerEvent){
    const g=gesture.current;if(!g||activeId.current!==e.pointerId||current.current.slots.includes(g.id))return
    const pt=point(e)
    if(!g.drag&&Math.hypot(pt.x-g.start.x,pt.y-g.start.y)<7)return
    g.drag=true
    motion.dragged={id:g.id,point:pt,angle:Math.max(-.21,Math.min(.21,(pt.x-g.last.x)*.009))};g.last=pt
  }
  function up(e:React.PointerEvent,cancel=false){
    const g=gesture.current;if(!g||e.pointerId!==activeId.current)return
    gesture.current=null;activeId.current=null
    if(!g.drag){if(!cancel)pick(g.id);return}
    const pt=point(e),star=g.id===6
    const targets=star?[L.top]:L.branches
    let slot=-1,best=Infinity
    targets.forEach((p,i)=>{if(!star&&current.current.slots[i]!==null)return;const d=Math.hypot(p.x-pt.x,p.y-pt.y);if(d<best){best=d;slot=i}})
    if(!cancel&&best<Math.max(50,L.tree.h*(star?.18:.23))&&slot>=0){
      motion.dragged=null;if(star)placeStar(pt);else attach(g.id,slot,pt);return
    }
    const ghost=motion.dragged
    if(ghost){hold(true);const dest=star?{x:w/2,y:L.tray.y+L.tray.h*.4}:L.items[g.id]
      run(ghost.point,{...dest,duration:.38,ease:'power2.out',onComplete:()=>{motion.dragged=null;hold(false)}})}
  }
  function target(id:number,p:Point,d:number,label:string){
    const enabled=!busy && ['decorate','star','gift','ending'].includes(s.step)&&!reset
    return <button key={id} className="hit" type="button" aria-label={label} disabled={!enabled} style={{left:p.x,top:p.y,width:Math.max(44,d),height:Math.max(44,d)}}
      onPointerDown={e=>down(e,id)} onPointerMove={move} onPointerUp={e=>up(e)} onPointerCancel={e=>up(e,true)}
      onClick={e=>{if(e.detail===0)pick(id)}}/>
  }
  const mem=cfg.memories[s.memory], letter=cfg.letter.replaceAll('{날짜}',cfg.date).replaceAll('{보내는이}',cfg.boyfriend)
  const chapter=s.step==='decorate'&&s.viewed.length===0? '마음에 드는 장식을 트리에 걸어줘.':s.step==='star'?'이제 마지막으로 별을 달아줘!':s.step==='gift'?'어? 트리 아래에 선물이 있네.':''
  const visiblePhoto=s.step==='memory'&&!pending
  return <main ref={root} className={'experience '+(ready?'ready ':'')+'phase-'+s.step+(busy?' busy':'')+(closing?' closing':'')+(motion.reduced?' gentle':'')} onPointerDownCapture={()=>{if(ready&&!busy&&s.step!=='intro'&&s.step!=='memory')audio()}}>
    <canvas ref={canvas} className="scene" aria-hidden="true"/>
    <div className="vignette"/><div className="side-shade"/><div className="frame" aria-hidden><i/><i/><i/><i/></div>
    {!ready && <div className="loading" role="status">{failed?<><p>오두막 그림을 불러오지 못했어.</p><button onClick={()=>location.reload()}>다시 열기</button></>:'오두막에 불을 켜는 중…'}</div>}
    {ready&&<>
      <button className="sound" aria-label={muted?'소리 켜기':'소리 끄기'} aria-pressed={!muted} onClick={()=>setMuted(sound.toggle())}><span className={'waves '+(muted?'quiet':'')} aria-hidden><i/><i/><i/><i/></span><span>소리 {muted?'꺼짐':'켜짐'}</span></button>
      {s.step==='intro'&&<button className="opening-screen" onClick={start} aria-label="화면을 터치해 주세요">
        <span className="intro-copy"><span className="date">{cfg.date.split('.').join('  ·  ')}</span><span className="title"><span>{cfg.title.split(' ')[0]}</span><strong>{cfg.title.split(' ').slice(1).join(' ')}</strong></span>
        <span className="flourish" aria-hidden><i/>✧<i/></span><span className="opening-lines">{cfg.opening.map(line=><span key={line}>{line}</span>)}</span></span>
        <span className="touch-hint"><span className="press-mark" aria-hidden/>화면을 터치해 주세요</span>
      </button>}
      {s.step==='montage'&&<Finale part="memories" reduced={motion.reduced} onFinish={()=>step('gift')}/>}
      {s.step==='dedication'&&<Finale part="dedication" reduced={motion.reduced} onFinish={()=>step('ending')}/>}
      {chapter&&<div className="chapter" role="status" key={s.step}><span className="small-flourish" aria-hidden>✧</span><p>{chapter}</p></div>}
      {['decorate','star','gift','ending'].includes(s.step)&&cfg.memories.map((memory,id)=>{
        const j=s.slots.indexOf(id);if(j<0&&s.step!=='decorate')return null
        const p=j<0?L.items[id]:{x:L.branches[j].x,y:L.branches[j].y+L.hungSize*.48}
        return target(id,p,j<0?L.itemSize:L.hungSize,j<0?memory.label+' 걸기':memory.title+' 다시 보기')
      })}
      {s.step==='star'&&target(6,{x:w/2,y:L.tray.y+L.tray.h*.4},Math.max(54,L.itemSize),'황금별 달기')}
      {s.step==='gift'&&<button className="hit" style={{left:L.gift.x,top:L.gift.y,width:L.giftSize*1.2,height:L.giftSize*1.1}} aria-label="트리 아래 선물 열기" onClick={openGift} disabled={busy}/>}
      {visiblePhoto&&<div className={'paper-stage '+(closing?'depart':'')} style={{'--ox':(lastPhoto.current.x-.5)*w+'px','--oy':(lastPhoto.current.y-.5)*h+'px'} as React.CSSProperties}>
        <button className="polaroid" ref={panel} onClick={keep} aria-label="사진을 눌러 추억을 간직해 줘.">
          <span className="print"><img src={asset(mem.photo)} style={{objectFit:mem.fit,objectPosition:mem.focalPoint}} alt={mem.title} onError={e=>{const img=e.currentTarget;img.onerror=null;img.src=asset('./art/cabin.webp')}}/></span>
          <span className="photo-title">{mem.title}</span><span className="handwriting">{mem.message}</span></button>
        <span className="paper-hint">사진을 눌러 추억을 간직해 줘.</span></div>}
      {s.step==='envelope'&&<div className={'envelope-stage '+(closing?'unseal':'')}><p>너에게 보내는 편지</p><button aria-label="봉투를 열어 편지 읽기" onClick={openEnvelope}><img className="open-flap" src={asset('./art/open-envelope.webp')} alt=""/><span className="insert"/><img className="closed-envelope" src={asset('./art/envelope.webp')} alt="붉은 밀랍으로 봉한 편지"/><img className="seal" src={asset('./art/seal.webp')} alt=""/><span className="address">{cfg.girlfriend}에게</span></button></div>}
      {s.step==='letter'&&<div className="letter-stage"><article className="letter-scroll" tabIndex={0} aria-label="크리스마스 편지" onClick={()=>setInstant(true)}>
        <div className="stationery"><div className="letter-head" aria-hidden><i/>✧<i/></div>
        <div className={'letter-lines '+(instant?'all':'')}>{letter.split('\n').map((line,i)=>line?<div key={i} style={{animationDelay:i*.29+'s'}}>{line}</div>:<br key={i}/>)}</div>
        <button className="letter-done" onClick={e=>{e.stopPropagation();finishLetter()}}>편지를 접어 간직하기 <span aria-hidden>↗</span></button></div></article>
        {!instant&&<button className="paper-hint" onClick={()=>setInstant(true)}>편지 전체 보기</button>}</div>}
      {s.step==='ending'&&<section className="ending"><div className="date">{cfg.date.split('.').join('  ·  ')}</div><p>우리의 크리스마스트리가 완성됐어.</p><h1>메리 크리스마스,<br/>{cfg.girlfriend}.</h1>
        {cfg.showSurprise&&<div className="surprise">{cfg.surprise.map(t=><p key={t}>{t}</p>)}</div>}
        <div className="end-actions"><button onClick={exportTree} disabled={busy}>우리 트리 저장하기</button><button onClick={()=>{step('letter')}}>편지 다시 읽기</button><button onClick={()=>setReset(true)}>처음부터 다시 보기</button></div>
        <span role="status" className="save-status">{toast}</span></section>}
      {reset&&<div className="reset-stage"><div className="reset-note"><p>트리의 장식을 모두 풀고<br/>처음부터 다시 볼까?</p><button onClick={()=>setReset(false)}>그대로 둘래</button><button onClick={replay}>다시 시작할래</button></div></div>}
    </>}
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)


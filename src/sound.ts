import {Howl,Howler} from 'howler'
import {christmas as cfg} from './config/christmas'
import {asset} from './assets'

class Soundscape {
  private tracks:Howl[]=[]
  private current=0
  private activated=false
  muted=false
  constructor(){try{this.muted=localStorage.getItem('christmas.quiet')==='1'}catch{}}
  start(){
    if(this.activated){this.resume();return}
    this.activated=true
    this.tracks=[cfg.music.cabin,cfg.music.finale].map(path=>new Howl({
      src:[asset(path)],loop:true,volume:0,preload:true,
      onplayerror:()=>{const track=this.tracks[this.current];track?.once('unlock',()=>this.resume())}
    }))
    this.resume()
  }
  resume(){
    if(this.muted||document.hidden||!this.activated)return
    void Howler.ctx?.resume().catch(()=>{})
    const h=this.tracks[this.current]
    if(h && !h.playing()){h.volume(0);h.play();h.fade(0,cfg.music.volume,850)}
  }
  setFinal(on:boolean) {
    const next=on?1:0
    if(this.current===next)return
    const old=this.tracks[this.current]
    const position=old?.playing()?Number(old.seek()):0
    this.current=next
    if(old?.playing()) {old.once('fade',()=>{if(old!==this.tracks[this.current])old.pause()});old.fade(old.volume(),0,1100)}
    if(position>0&&this.tracks[next]?.state()==='loaded')this.tracks[next].seek(position)
    this.resume()
  }
  visibility(){if(document.hidden)this.tracks.forEach(h=>h.pause());else this.resume()}
  toggle(){this.muted=!this.muted;try{localStorage.setItem('christmas.quiet',this.muted?'1':'0')}catch{}
    if(this.muted)this.tracks.forEach(h=>h.pause());else this.start()
    return this.muted
  }
  effect(type:'chime'|'wood'|'paper'|'ribbon'|'star',id=0){
    if(this.muted||!this.activated)return
    const ac=Howler.ctx;if(!ac)return
    const now=ac.currentTime
    if(type==='paper'||type==='ribbon'||type==='wood'){
      const len=type==='wood'?.32:.48
      const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),samples=buf.getChannelData(0)
      for(let i=0;i<samples.length;i++){const p=i/samples.length;samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*p)*Math.exp(-3*p)}
      const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),amp=ac.createGain()
      n.buffer=buf;filter.type='bandpass';filter.frequency.value=type==='wood'?370:type==='paper'?2400:1450
      amp.gain.value=.15*cfg.music.effects;n.connect(filter).connect(amp).connect(ac.destination);n.onended=()=>{n.disconnect();filter.disconnect();amp.disconnect()};n.start();return
    }
    const notes=type==='star'?[587.33,739.99,880,1174.66,1479.98,1760,2349.32]:[[523,1047],[587,1174],[784,1568],[659,1318],[440,880],[698,1397]][id%6]
    notes.forEach((freq,k)=>{
      const osc=ac.createOscillator(),amp=ac.createGain(),t=now+k*(type==='star'?.124:.035)
      osc.type='sine';osc.frequency.value=freq;amp.gain.setValueAtTime(.0001,t)
      amp.gain.exponentialRampToValueAtTime(.22*cfg.music.effects/(k+1)+.0001,t+.012)
      amp.gain.exponentialRampToValueAtTime(.0001,t+1.6)
      osc.connect(amp).connect(ac.destination);osc.onended=()=>{osc.disconnect();amp.disconnect()};osc.start(t);osc.stop(t+1.65)
    })
  }
  stop(){this.tracks.forEach(h=>h.unload());this.tracks=[];this.activated=false}
}
export const sound=new Soundscape()


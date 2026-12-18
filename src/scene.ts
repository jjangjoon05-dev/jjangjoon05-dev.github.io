import {backdrop,crown,dress,reflect} from './illumination'
import {christmas as cfg} from './config/christmas'
import {images} from './assets'
import {Saved} from './progress'

export type Point={x:number,y:number}
export type Rect=Point & {w:number,h:number}
export type Motion={
  intro:number; zoom:number; light:number; opening:number; chest:number; focus:Point;
  dragged: {id:number; point:Point; angle:number}|null
  hanging:{id:number;phase:number;from:Point}|null
  reduced:boolean
}
export function layout(w:number,h:number,intro:number) {
  const tall=w/h<.91, small=w<600
  const treeH=Math.min(h*(tall?.63-.15*intro:.67+.055*intro),w*(tall?1.36:1.14))
  const treeW=treeH*1.042*(images.fir?.width??1000)/(images.fir?.height??1524)
  const cx=w*(tall?.50:.50+.16*intro)
  const foot=h*(tall?.795+.045*intro:.81+.028*intro)
  const tree={x:cx-treeW/2,y:foot-treeH,w:treeW,h:treeH}
  const branches=cfg.branches.map(([x,y])=>({x:tree.x+x*treeW,y:tree.y+y*treeH}))
  const top={x:cx,y:tree.y+tree.h*.026}
  const trayW=Math.min(w*(small?.88:.66),h*.94,770), trayH=Math.min(h*.11,trayW*.20)
  const tray={x:(w-trayW)/2,y:h*.877-trayH*.42,w:trayW,h:trayH}
  const items=cfg.memories.map((_,i)=>({x:tray.x+tray.w*(i+.5)/6,y:tray.y+tray.h*.41}))
  const chestSize=Math.min(w*.24,h*.22)
  const chest={x:cx+treeW*(tall?.44:.58),y:foot+.015*h}
  const gift={x:cx+treeW*.20,y:foot+.018*h}
  return {tall,tree,top,branches,tray,items,chest,chestSize,gift,
    giftSize:Math.min(h*.18,w*.25),itemSize:Math.min(trayH*.93,trayW*.114),
    hungSize:Math.min(treeH*.095,treeW*.17), starSize:treeH*.151}
}
type G=CanvasRenderingContext2D
function draw(ctx:G,key:string,x:number,y:number,w:number,h:number,angle=0) {
  const a=images[key];if(!a)return
  const ratio=Math.min(w/a.width,h/a.height),dw=a.width*ratio,dh=a.height*ratio
  ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle)
  ctx.drawImage(a,-dw/2,-dh/2,dw,dh);ctx.restore()
}
function glow(ctx:G,x:number,y:number,r:number,fill:string,stretch=1) {
  if(r<=0)return
  ctx.save();ctx.translate(x,y);ctx.scale(1,stretch)
  const g=ctx.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,fill);g.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
}
const rand=(i:number)=>{const n=Math.sin(i*93.17+17.19)*9528.85;return n-Math.floor(n)}
export function scene(ctx:G,w:number,h:number,state:Saved,m:Motion,ms:number,print=false) {
  const L=layout(w,h,m.intro),t=m.reduced?3:ms*.001
  const stage=state.step==='memory'?(state.backTo??'decorate'):state.step
  const bg=images[L.tall?'cabin-mobile':'cabin'];if(!bg)return
  ctx.save()
  const z=print?1:m.zoom
  ctx.translate(m.focus.x*w*(1-z),m.focus.y*h*(1-z));ctx.scale(z,z)
  // Keep the window and hearth in frame even on very narrow devices.
  const aspect=bg.width/bg.height, bw=Math.max(w,Math.min(h*aspect,w*1.05)), bh=Math.max(h,bw/aspect)
  const bx=(w-bw)/2,by=(h-bh)*.47
  ctx.drawImage(bg,bx,by,bw,bh)
  const fire={x:bx+bw*(L.tall?.032:.137),y:by+bh*(L.tall?.645:.68)}
  const flicker=.5+.24*Math.sin(t*4.17)+.16*Math.sin(t*7.6)+.08*Math.sin(t*13.4)
  ctx.globalCompositeOperation='screen'
  ctx.globalAlpha=.25+.12*flicker
  draw(ctx,'fire',fire.x,fire.y-bh*.016,bw*(L.tall?.072:.09),bh*(.096+.025*flicker),.024*Math.sin(t*2.8))
  ctx.globalAlpha=1
  glow(ctx,fire.x,fire.y,.16*bw,'rgba(255,139,49,'+(.12+flicker*.16)+')')
  for(let i=0;i<5;i++){
    const x=fire.x+(i-2)*bw*.006
    glow(ctx,x,fire.y+bh*.005,bw*.009,'rgba(255,193,76,'+(.15+flicker*.17)+')',1.8+.5*Math.sin(t*3+i))
  }
  for(const [x,y] of L.tall?[[.13,.207],[.17,.247],[.84,.515]]:[[.062,.204],[.088,.28],[.252,.26],[.272,.33]]) {
    glow(ctx,bx+x*bw,by+y*bh,bw*.021,'rgba(255,179,78,'+(.14+.12*flicker)+')')
  }
  ctx.globalCompositeOperation='source-over'
  const win=L.tall?{x:.864,y:.15,w:.13,h:.38}:{x:.72,y:.125,w:.225,h:.48}
  ctx.save();ctx.beginPath();ctx.rect(bx+win.x*bw,by+win.y*bh,win.w*bw,win.h*bh);ctx.clip()
  const snowCount=w<600?23:45
  for(let i=0;i<snowCount*2;i++){
    if(i>=snowCount && m.light===0)break
    ctx.globalAlpha=i<snowCount?1:m.light
    const layer=i%3, f=(rand(i)+t*(.025+.009*layer))%1
    const x=bx+bw*(win.x+win.w*(rand(i+84)+.02*Math.sin(t*.7+i)))
    const y=by+bh*(win.y+win.h*f)
    ctx.fillStyle='rgba(224,241,244,'+(.28+.12*layer)+')';ctx.beginPath();ctx.arc(x,y,(.42+layer*.31)*Math.min(1.7,h/750),0,Math.PI*2);ctx.fill()
  }ctx.restore()
  const tr=L.tree
  backdrop(ctx,w,h,tr,m.light)
  glow(ctx,tr.x+tr.w*.5,tr.y+tr.h*.997,tr.w*.63,'rgba(16,11,6,.7)',.19)
  let branchDip=0
  if(m.hanging)branchDip=Math.sin(m.hanging.phase*Math.PI*3)*Math.exp(-3*m.hanging.phase)*tr.h*.006
  ctx.drawImage(images.fir,tr.x,tr.y+branchDip,tr.w,tr.h-branchDip)
  dress(ctx,tr,m.light,t,m.reduced)
  state.slots.forEach((id,j)=>{
    if(id===null)return
    const base=L.branches[j],s=L.hungSize,active=m.hanging?.id===id?m.hanging:null
    const p=active?.phase??1, attach=Math.min(1,p/.56), ease=1-(1-attach)**3
    const x=active?active.from.x+(base.x-active.from.x)*ease:base.x
    const y=active?active.from.y+(base.y-active.from.y)*ease:base.y
    const a=active?Math.sin(p*14)*Math.exp(-3.5*p)*.34:0
    ctx.save();ctx.translate(x,y);ctx.rotate(a)
    ctx.strokeStyle='rgba(215,183,114,.8)';ctx.lineWidth=Math.max(.7,s*.014);ctx.beginPath();ctx.moveTo(0,-s*.13);ctx.lineTo(0,s*.10);ctx.stroke()
    draw(ctx,cfg.memories[id].art,0,s*.48,s,s);ctx.restore()
    reflect(ctx,x,y+s*.48,s,m.light,cfg.branches[j][1],t)
    if(active && p>.45 && !m.reduced)for(let k=0;k<8;k++){
      const d=(p-.45)*s*1.5, rad=k*.79
      glow(ctx,x+Math.cos(rad)*d,y+Math.sin(rad)*d,s*.047,'rgba(255,211,127,'+(1-p)+')')
    }
  })
  if(m.dragged && !print) {
    const targets=m.dragged.id===6?[L.top]:L.branches.filter((_,i)=>state.slots[i]===null)
    targets.forEach(pt=>{glow(ctx,pt.x,pt.y,L.hungSize*.46,'rgba(255,220,145,.46)');ctx.strokeStyle='rgba(255,225,158,.78)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(pt.x,pt.y,5,0,7);ctx.stroke()})
  }
  if(['lighting','montage','gift','envelope','letter','dedication','ending'].includes(stage)) {
    crown(ctx,L.top,L.starSize,m.light,t,m.reduced)
  }
  const giftVisible=['gift','envelope','letter','dedication','ending'].includes(stage)
  if(giftVisible) {
    const {x,y}=L.gift,s=L.giftSize,g=m.opening
    glow(ctx,x,y+s*.18,s*.72,'rgba(38,19,8,.72)',.22)
    draw(ctx,'gift',x,y,s,s*.67)
    if(g>0)glow(ctx,x,y-s*.2,s*.72,'rgba(255,197,91,'+(.32*g)+')',.7)
    const lift=Math.max(0,(g-.22)/.78)
    const lidX=x+lift*s*.76,lidY=y-s*.30+lift*s*.43-Math.sin(Math.PI*lift)*s*.53
    draw(ctx,'box-lid',lidX,lidY,s*.87,s*.42,-.14*lift)
    ctx.globalAlpha=1-Math.min(1,g*2.5)
    draw(ctx,'gold-bow',x,y-s*.42-g*s*.15,s*.64,s*.48,-g*.18)
    ctx.globalAlpha=Math.min(1,g*2.5)
    draw(ctx,'ribbon',x-g*s*.49,y-s*.32+g*s*.62,s*.64,s*.34,-.19*g)
    ctx.globalAlpha=1
    draw(ctx,'tag',x+s*.17-g*s*.48,y-s*.1+g*s*.39,s*.19,s*.25,-.17)
    ctx.save();ctx.translate(x+s*.17-g*s*.48,y-s*.1+g*s*.39);ctx.rotate(-.7)
    ctx.fillStyle='#684632';ctx.textAlign='center';ctx.font=Math.max(7,s*.055)+'px Pen,serif';ctx.fillText(cfg.nickname+'에게',0,s*.024);ctx.restore()
  }
  if(state.step==='intro'||m.chest<1 && state.step==='decorate'){
    const {x,y}=L.chest,s=L.chestSize
    ctx.globalAlpha=1-m.chest
    glow(ctx,x,y+s*.18,s*.55,'rgba(34,19,10,.68)',.23);draw(ctx,'chest',x,y,s,s*.8)
    if(m.chest>0){ctx.globalAlpha=Math.sin(Math.PI*m.chest)*.88;draw(ctx,'closedTray',x,y-s*.08*m.chest,s,s*(.8+.28*m.chest))}
    ctx.globalAlpha=1
  }
  if(['decorate','star'].includes(stage)&&!print) {
    const r=L.tray,isStar=stage==='star'
    ctx.save();ctx.globalAlpha=m.chest
    ctx.translate(0,(1-m.chest)*h*.08)
    ctx.drawImage(images.tray,r.x,r.y-r.h*.56,r.w,r.h*1.65)
    if(isStar) {
      const p={x:r.x+r.w/2,y:r.y+r.h*.4}
      draw(ctx,'closedTray',p.x,p.y,r.h*1.6,r.h*1.18)
      if(m.dragged?.id!==6){glow(ctx,p.x,p.y,L.itemSize,'rgba(255,187,75,.30)');draw(ctx,'star',p.x,p.y,L.itemSize,L.itemSize)}
    } else L.items.forEach((p,i)=>{
      glow(ctx,p.x,p.y+r.h*.24,L.itemSize*.53,'rgba(22,12,15,.65)',.28)
      if(!state.slots.includes(i)&&m.dragged?.id!==i)draw(ctx,cfg.memories[i].art,p.x,p.y,L.itemSize,L.itemSize)
    })
    ctx.restore()
  }
  if(m.dragged){const d=m.dragged;draw(ctx,d.id===6?'star':cfg.memories[d.id].art,d.point.x,d.point.y,L.itemSize*1.1,L.itemSize*1.1,d.angle)}
  for(let i=0;i<(L.tall?6:12);i++){
    const x=rand(i+88)*w+Math.sin(t*.18+i)*12,y=((rand(i+42)+1-t*.004%1)%1)*h
    glow(ctx,x,y,1.6,'rgba(255,212,142,.34)')
  }
  // A nearer sprig drifts a little farther than the wall during a camera move.
  const span=Math.min(w*.23,h*.33)
  draw(ctx,'bough',w-span*.24+(z-1)*w*.13,-span*.08,span,span*.75,-.25)
  ctx.restore()
}


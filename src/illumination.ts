import {images} from './assets'
import type {Point,Rect} from './scene'

type Context=CanvasRenderingContext2D
const tau=2*Math.PI
function smooth(start:number,end:number,value:number){
  const t=Math.max(0,Math.min(1,(value-start)/(end-start)))
  return t*t*(3-2*t)
}
function random(seed:number){
  const n=Math.sin(seed*19.89+9)*42854.54
  return n-Math.floor(n)
}

// Reuse radial textures for all the tiny lights, including high-resolution exports.
function halo(stops:string[]){
  const tile=document.createElement('canvas')
  tile.width=tile.height=128
  const c=tile.getContext('2d')!
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color))
  c.fillStyle=grad
  c.fillRect(0,0,128,128)
  return tile
}
const amber=halo(['#fff6be','#ffcb59b0','#ff942c5c','#ff761322','#ff780000'])
const candle=halo(['#ffffef','#ffe19f9e','#ffb44e3a','#ff942a11','#ff942a00'])
function bloom(c:Context,x:number,y:number,r:number,alpha:number,aspect=1,tile=amber){
  c.globalAlpha=Math.min(1,Math.max(0,alpha))
  c.drawImage(tile,x-r,y-r*aspect,r*2,r*2*aspect)
}
function glint(c:Context,x:number,y:number,r:number,alpha:number,rotation=0){
  c.save()
  c.translate(x,y)
  c.rotate(rotation)
  c.globalAlpha=Math.min(1,alpha)
  c.fillStyle='#fff8ce'
  c.beginPath()
  c.moveTo(0,-r)
  const edge=r*.085
  c.quadraticCurveTo(edge,-edge,r*.76,0)
  c.quadraticCurveTo(edge,edge,0,r)
  c.quadraticCurveTo(-edge,edge,-r*.76,0)
  c.quadraticCurveTo(-edge,-edge,0,-r)
  c.fill()
  c.restore()
}

export function backdrop(c:Context,w:number,h:number,tr:Rect,p:number){
  if(!p)return
  c.save()
  const dim=smooth(0,.19,p)*(.58-.39*smooth(.5,.94,p))
  c.fillStyle='rgba(8,10,22,'+dim+')'
  c.fillRect(0,0,w,h)
  const x=tr.x+tr.w*.5
  c.globalCompositeOperation='screen'
  const glow=smooth(.32,.9,p)
  bloom(c,x,tr.y+tr.h*.55,tr.w*.91,glow*.39,1.15)
  bloom(c,x,tr.y+tr.h*.98,tr.w*.91,glow*.68,.22)
  bloom(c,x,tr.y+tr.h,tr.w*.68,glow*.54,.075,candle)
  c.restore()
}

// Each string follows a different arc across the boughs.
const rows=[
  [.417,.574,.13,.034,.018,7],[.359,.642,.209,.045,-.032,11],
  [.304,.675,.304,.056,.048,13],[.259,.73,.402,.063,-.043,17],
  [.213,.78,.51,.082,.055,21],[.152,.83,.63,.081,-.052,25],
  [.087,.91,.793,.077,-.027,30]
]
const strands=rows.map(([left,right,base,sag,tilt,n],row)=>
  Array.from({length:n},(_,j)=>{
    const u=j/(n-1),seed=row*71+j
    const x=left+(right-left)*u
    const y=base+sag*Math.sin(Math.PI*u)+tilt*(u-.5)+.008*Math.sin(u*11+row)+.009*(random(seed)-.5)
    const start=.41+.41*(1-y)+.055*(row%2?u:1-u)
    return {x,y,start,phase:random(seed+976)*tau,size:.66+random(seed+82)*.68}
  })
)

// Velvet, ribbed gold, ruby glass, poinsettia, holly and pearl.
const trims=[
  [0,.516,.198,.079],[1,.415,.238,.038],[2,.57,.29,.041],[5,.36,.355,.036],
  [4,.528,.409,.076],[1,.676,.38,.035],[3,.324,.425,.085],[2,.438,.489,.048],
  [1,.225,.542,.039],[0,.614,.546,.101],[5,.73,.526,.044],[1,.515,.534,.032],
  [2,.28,.622,.048],[5,.383,.611,.039],[1,.647,.651,.04],[4,.203,.716,.085],
  [3,.566,.767,.096],[2,.825,.756,.045],[1,.366,.745,.033],[0,.437,.804,.093],
  [5,.156,.785,.046],[1,.65,.804,.046],[2,.54,.838,.039],[4,.742,.79,.076],
]
export function dress(c:Context,tr:Rect,p:number,t:number,reduced:boolean){
  if(!p)return
  const h=tr.h,mid=tr.x+tr.w*.5
  const wave=smooth(.135,.465,p)
  const wavePower=Math.sin(Math.PI*wave)
  c.save()
  if(wavePower>0 && !reduced){
    const y=tr.y+wave*h*.93
    c.globalCompositeOperation='screen'
    bloom(c,mid,y,tr.w*(.22+.49*wave),.88*wavePower,.36)
    for(let i=0;i<44;i++){
      const a=random(i)*tau+wave*4
      const x=mid+Math.cos(a)*tr.w*(.04+.44*wave)*random(i+94)
      glint(c,x,y+(random(i+167)-.5)*h*.13,h*.011*random(i+8),wavePower*.95,a)
    }
    c.globalCompositeOperation='source-over'
  }
  for(const [id,u,v,size] of trims){
    const start=.39+(1-v)*.39
    const visible=smooth(start,start+.106,p)
    if(!visible)continue
    const s=h*size*(.68+.32*visible)
    const x=tr.x+u*tr.w,y=tr.y+v*h
    c.globalAlpha=visible
    c.drawImage(images.trim,(id%3)*192,Math.floor(id/3)*192,192,192,x-s/2,y-s/2,s,s)
  }
  c.lineWidth=Math.max(.6,h*.0017)
  c.strokeStyle='#f1bf66'
  for(const strand of strands){
    const start=strand[0].start
    if(p<start-.07)continue
    c.globalAlpha=.59*smooth(start-.04,start+.065,p)
    c.beginPath()
    for(const bulb of strand)c.lineTo(tr.x+tr.w*bulb.x,tr.y+h*bulb.y)
    c.stroke()
  }
  c.globalCompositeOperation='lighter'
  for(const strand of strands){
    strand.forEach(({x:u,y:v,start,phase,size},j)=>{
      const power=smooth(start,start+.06,p)
      if(!power)return
      const x=tr.x+tr.w*u,y=tr.y+h*v
      const sparkle=Math.pow(.5+.5*Math.cos(t*(1+.14*phase)+phase*9),9)
      const surge=reduced?0:Math.sin(Math.PI*smooth(start,start+.146,p))
      const r=h*.00335*size*(1+.20*sparkle+.25*surge)
      bloom(c,x,y,r*(8+2*surge),power*(.38+.22*sparkle+.15*surge))
      bloom(c,x,y,r*3.9,power*.77,1,candle)
      c.globalAlpha=power
      c.fillStyle=j%3?'#ffe5a0':'#fff8dc'
      c.beginPath();c.arc(x,y,r,0,tau);c.fill()
      if(j%4===1)glint(c,x,y,r*(2.6+3.2*sparkle),power*(.46+.48*sparkle),.11)
    })
  }
  if(!reduced){
    for(let i=0;i<46;i++){
      const age=(t*.091+random(i+500))%1
      const u=random(i+203)*2-1
      const x=mid+u*tr.w*(.6-.31*age)+Math.sin(t*.67+i)*h*.022
      const y=tr.y+h*(.97-age*.99)
      const a=smooth(.46,.84,p)*Math.sin(age*Math.PI)*(.48+.25*Math.sin(t*1.5+i))
      bloom(c,x,y,h*.008,a)
      if(i%5===0)glint(c,x,y,h*.009,a)
    }
  }
  c.restore()
}

export function crown(c:Context,top:Point,s:number,p:number,t:number,reduced:boolean){
  const power=smooth(.01,.16,p)
  const burst=reduced?0:Math.sin(Math.PI*smooth(.055,.33,p))
  const finale=reduced?0:Math.sin(Math.PI*smooth(.82,1,p))
  const x=top.x,y=top.y-s*.04
  c.save()
  c.globalCompositeOperation='screen'
  bloom(c,x,y,s*(1.42+.51*burst),power*(.65+.05*Math.sin(t)+.24*finale))
  c.globalCompositeOperation='source-over'
  const scale=1+.088*burst+.07*finale
  const star=images.star
  const width=s*scale,height=width*star.height/star.width
  c.globalAlpha=1
  c.drawImage(star,x-width/2,y-height/2,width,height)
  c.globalCompositeOperation='lighter'
  bloom(c,x,y,s*.45,power*.48+.32*burst)
  glint(c,x,y,s*(.135+.23*burst+.16*finale),power*.79)
  for(let i=0;i<16;i++){
    const a=tau*i/16+.10
    const ray=s*(.63+.37*random(21+i)+.6*burst+.28*finale)
    c.save()
    c.translate(x,y);c.rotate(a)
    c.globalAlpha=power*(.24+.19*burst+.21*finale)*(.78+.2*Math.sin(t+i))
    c.fillStyle='#ffe3a4'
    c.beginPath();c.moveTo(s*.13,-s*.012);c.lineTo(ray,0);c.lineTo(s*.13,s*.012);c.fill()
    c.restore()
    if(i%3===0)glint(c,x+Math.cos(a)*ray*.89,y+Math.sin(a)*ray*.89,s*.047,power*.78,a)
  }
  c.restore()
}

export function reflect(c:Context,x:number,y:number,s:number,p:number,v:number,t:number){
  const power=smooth(.41+.41*(1-v),.52+.41*(1-v),p)
  if(!power)return
  c.save()
  c.globalCompositeOperation='screen'
  bloom(c,x-s*.17,y-s*.13,s*.45,.27*power)
  glint(c,x-s*.18,y-s*.2,s*.11,power*(.47+.43*Math.sin(t*1.6+v*20)),.3)
  c.restore()
}


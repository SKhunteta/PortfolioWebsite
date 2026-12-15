import {showCat} from './cats.js'
import {season} from './seasons.js'
import {auroraStrength} from './aurora.js'

const {sin,cos,hypot,abs,PI}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const here=u=>Number.isFinite(u.loc?.x)?u.loc:u

export function kit({tri,end,ball}){
 const finish=()=>end(0,0,0,0,false)
 ball(0,0,0,.056,.056,.056,0xfff1bd,1)
 const flash=finish()
 const wings=Array.from({length:7},(_,i)=>{
  const angle=i*.24-.2
  for(const side of [-1,1]){
   const wing=(x,z)=>[cos(angle)*side*x,sin(angle)*x,z]
   tri(wing(0,-.023),wing(.048,-.049),wing(.056,.01),0xe78245,9)
   tri(wing(0,-.023),wing(.056,.01),wing(.083,.069),0xffcd5e,9)
   tri(wing(0,-.023),wing(.083,.069),wing(0,.032),0xffde84,9)
   tri(wing(.078,.054),wing(.092,.071),wing(.038,.052),0x493f3d,9)
  }
  return finish()
 })
 return {flash,wings}
}

// The same meshes that are actually out for a walk. Don't simulate a second
// itinerary, or follow an animal after it has turned a corner or gone home.
export function targets(ctx){
 const {s,d,t,actors,moving,push,pos,units,streetWidth=5}=ctx
 const points=[],kit=actors?.residents
 if(kit&&moving){
  let dog=0,bird=0,raccoon=0,music=0
  const instruments=actors.community?.instruments
  for(let i=0;i<moving.length;i++){
   const mesh=moving[i][0]
   if(mesh===actors.ferry&&mesh){
    const [,x,,z]=moving[i]
    if(hypot(x-pos.x,z-pos.z)<92)points.push({x,z,kind:'ferry',label:'a departing ferry',key:'sailing'})
    continue
   }
   if(instruments&&(mesh===instruments[0]||mesh===instruments[1]||mesh===instruments[2])){
    const [,x,,z]=moving[i]
    points.push({x,z,kind:'musician',label:'a musician',key:'music'+music++})
    continue
   }
   if(mesh!==kit.dogs[0].body&&mesh!==kit.dogs[1].body&&mesh!==kit.crow&&mesh!==kit.raccoon.body)continue
   const [,x,y,z,a]=moving[i]
   if(mesh===kit.crow){
    if(y<2)points.push({x,z,a,kind:'bird',label:'a crow',key:'bird'+bird++})
   }else if(mesh===kit.raccoon.body)points.push({x,z,a,kind:'raccoon',label:'a raccoon',key:'raccoon'+raccoon++})
   else points.push({x,z,a,kind:'dog',label:'a dog',key:'dog'+dog++})
  }
 }
 // The station cat watches a visiting Pip with the same head and tail
 // gestures as a cat perched on an apartment sill.
 if(!d&&actors?.cats&&push&&abs(pos.z-8)<28){
  const spot={kind:'cat',key:'cat',label:'the station cat',x:streetWidth+3.28,z:8}
  if(gap(spot,pos)<28&&!ctx.blocked?.(spot.x,spot.z)){
   let eye=pos,range=Math.min(2.6,gap(spot,pos))
   for(const u of units){
    const loc=here(u),r=gap(spot,loc)
    if(r<range&&loc.y<2){eye=loc;range=r}
   }
   showCat({cat:{perched:true,coat:1,phase:5,y:0,u:0,v:0},y:.065,a:-PI/2-2.55,
    world:()=>[spot.x,spot.z]},actors.cats,t,push,eye)
   points.push(spot)
  }
 }
 const month=season(s).month
 if(actors?.pipWild&&push&&month>=5&&month<=9&&s.minute>=520&&s.minute<1120&&s.weather===2){
  const x=(d>=6?-38:d?6.6:streetWidth+2.1)+.85*sin(t*1.32)
  const z=(d>=6?5:10)+2.15*sin(t*.78)
  if(hypot(pos.x-x,pos.z-z)<22&&!ctx.blocked?.(x,z)){
   const angle=Math.atan2(1.122*cos(t*1.32),1.677*cos(t*.78))
   const h=.93+.23*sin(t*2.3)+.079*sin(t*5)
   push(actors.pipWild.wings[Math.round(3+3*sin(t*36))],x,h,z,angle)
   points.push({x,z,h,kind:'butterfly',label:'a butterfly',key:'butterfly'})
  }
 }
 return points
}

const labels={musician:'Keeping time with a musician',cat:'Settling beside the station cat',dog:'Matching a dog’s stride',
 raccoon:'Watching a raccoon forage',bird:'Echoing a crow',butterfly:'Following a butterfly'}
function choose(ctx,u,w){
 const l=here(u)
 let range=4.4,subject
 for(const q of ctx.targets||[]){
  if(!labels[q.kind])continue
  const r=gap(q,l)
  if(r<range){range=r;subject=q}
 }
 if(subject){
  const dx=l.x-subject.x,dz=l.z-subject.z
  return {kind:subject.kind,key:subject.key,x:subject.x,z:subject.z,angle:Math.atan2(dx,dz)}
 }
 // Follow a sailing from solid ground. Never take its coordinates as a
 // destination, even when the Pip can fly.
 const boat=ctx.targets?.find(q=>q.key==='sailing')
 if(boat&&l.x< -54&&abs(l.z-boat.z)<15)return {kind:'sailing',x:l.x,z:l.z}
 if(w<.55)for(const v of ctx.units){
  const r=gap(l,here(v))
  if(v!==u&&r>1.3&&r<4&&!v.inside&&abs(u.y-v.y)<.4)
   return {kind:'photo',id:v.profile.id,x:l.x,z:l.z}
 }
 const {s}=ctx
 if(auroraStrength(s.day,s.minute,s.weather,season(s).month)>.1)return {kind:'sky',x:l.x,z:l.z}
 if(ctx.wet>.6&&w>.55)return {kind:'rain',x:l.x,z:l.z}
}

// Short scenes are transient, paced per companion independently of frame
// rate. No background timers, global random calls or saved event queue.
function roll(id,n){
 let x=Math.imul(id,0x9e3779b1)^Math.imul(n,0x85ebca6b)
 x=Math.imul(x^(x>>>16),0x7feb352d)
 return ((x^(x>>>15))>>>0)/4294967296
}
export function surprise(ctx,u){
 const {d,t,pos,tone}=ctx,{loc,profile}=u
 if(!loc||u.inside||u.charging||u.y>1||gap(u,pos)>21)return null
 let v=loc.surprises
 if(!v||v.d!==d||t<v.last){
  v=loc.surprises={d,turn:Math.floor(t/16),next:t+.5+roll(profile.id,3)*7}
 }
 v.last=t
 if(t>=v.next){
  const w=roll(profile.id,++v.turn)
  v.scene=choose(ctx,u,w)
  v.next=t+(v.scene?29+w*35:5+w*7)
  v.start=t
 }
 const b=v.scene,elapsed=t-v.start
 if(!b||elapsed>5.3||gap(b,u)>6.5)return null
 const out={kind:'surprise',x:b.x,z:b.z,speed:2.65}
 if(b.kind==='sky'){
  out.label='Watching the northern lights'
  out.lookX=b.x+1.6*sin(elapsed*.86);out.lookZ=b.z-3
  out.height=1.72+.25*sin(elapsed*.72)
 }else if(b.kind==='sailing'){
  const boat=ctx.targets.find(q=>q.key==='sailing')
  if(!boat)return null
  out.label='Seeing the ferry off'
  out.lookX=boat.x;out.lookZ=boat.z
  out.z+=Math.sign(boat.z-b.z)*Math.min(2.2,elapsed*.96)
  out.height=1.42+.25*sin(2.6*elapsed)
 }else if(b.kind==='rain'){
  out.label='Playing with reflections'
  out.x+=.49*sin(elapsed*3);out.z+=.33*sin(elapsed*6)
  out.height=.47+.19*cos(elapsed*6)
 }else if(b.kind==='photo'){
  const friend=ctx.units.find(v=>v.profile.id===b.id)
  if(!friend||gap(b,here(friend))>5)return null
  out.label='Taking a portrait of '+friend.profile.name
  out.lookX=here(friend).x;out.lookZ=here(friend).z
  if(elapsed>=1.25&&!b.shot){
   b.shot=t
   if(gap(pos,loc)<8)tone?.(1300,.009,.045)
  }
  if(b.shot&&t-b.shot<.11&&ctx.actors?.pipWild)
   ctx.push(ctx.actors.pipWild.flash,loc.x+sin(loc.a)*.26,loc.y+(profile.flying?0:.557),loc.z+cos(loc.a)*.26,loc.a)
 }else{
  const q=ctx.targets.find(q=>q.kind===b.kind&&q.key===b.key)
  if(!q||gap(q,b)>3||gap(q,u)>6)return null
  b.x=q.x;b.z=q.z
  out.lookX=q.x;out.lookZ=q.z;out.label=labels[q.kind]
  let radius=.85,angle=b.angle
  if(q.kind==='dog'){
   angle=q.a+(sin(angle-q.a)>0?1:-1)*PI/2
   radius=1+.12*sin(elapsed*5.4);out.height=.6+.09*sin(elapsed*7.14)
  }else if(q.kind==='musician'){
   radius=1.62
   angle+=.28*sin(elapsed*5.02)
   out.height=1.2+.18*cos(elapsed*10.04)
  }else if(q.kind==='cat'){
   angle+=.16*sin(elapsed*1.3)
   out.height=.36+.32*Math.max(0,1-elapsed*.55)
  }else if(q.kind==='bird'){
   radius=1.28
   out.height=.7+.38*Math.max(0,sin(5*elapsed))
   if(elapsed>1.25&&!b.called&&gap(loc,q)<2){
    if(gap(loc,pos)<9){tone?.(624,.012,.11);tone?.(590,.012,.16,.2)}
    b.called=true
   }
  }else if(q.kind==='butterfly')out.height=q.h
  else radius=2.15
  out.x+=sin(angle)*radius;out.z+=cos(angle)*radius
 }
 return out
}

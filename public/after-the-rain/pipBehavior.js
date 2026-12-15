import {motion} from './pipMobility.js'

const {hypot,cos,sin,atan2,min,max,abs}=Math
// Only the visible companion's loc holds this short-lived state. Keep the
// city RNG untouched even when the player changes cameras or frame rates.
function draw(b){
 b.seed=(Math.imul(1664525,b.seed)+1013904223)>>>0
 return b.seed/4294967296
}
function alongside(u,b,returning=false){
 const {x,z,a,profile}=u
 const side=b.side*(profile.flying?.78:.94)
 const dx=cos(a)*side-sin(a)*.42,dz=-sin(a)*side-cos(a)*.42
 return {x:x+dx,z:z+dz,kind:returning?'return':'follow',
  label:returning?'Catching up':'Keeping pace',
  speed:returning?max(4.6,2*b.pace+1):max(2.2,b.pace+1.5)}
}
function pause(ctx,u,b){
 const {curiosity,independence}=u.profile.personality
 b.until=ctx.t+2.6+draw(b)*2.8
 const x=u.loc.x,z=u.loc.z
 if(!u.inside&&draw(b)<.46+.48*curiosity){
  let near,range=3+independence*2
  for(const q of ctx.targets||[]){
   const d=hypot(q.x-x,q.z-z)
   if(d>.1&&d<range){near=q;range=d}
  }
  if(near){
   // Leave a little space in front of the subject.
   const scale=min(.87/range,1)
   return {kind:'investigate',label:'Inspecting '+near.label,
    x:near.x+(x-near.x)*scale,z:near.z+(z-near.z)*scale,
    lookX:near.x,lookZ:near.z}
  }
 }
 if(!u.inside&&draw(b)<.32+.45*independence){
  const a=u.a+b.side*(.55+draw(b)*1.26),r=1.8+2*independence
  return {kind:'explore',label:'Exploring a side path',x:u.x+sin(a)*r,z:u.z+cos(a)*r}
 }
 if(b.pace>.35||draw(b)<.36)return {kind:'wait',label:'Waiting nearby',x,z,lookX:u.x,lookZ:u.z}
 return {kind:'rest',label:'Taking a break',x,z,height:.38}
}
function decide(ctx,u,b,intent){
 const {t}=ctx,dist=hypot(u.x-u.loc.x,u.z-u.loc.z)
 // A chosen encounter (for example a stop at a dock) can interrupt a
 // ramble. Afterwards, rejoin the resident before taking another detour.
 if(intent){
  b.outing=null
  b.returning=true
  return intent
 }
 if(b.outing&&(t>=b.until||dist>4.6+u.profile.personality.independence*2||u.inside!==b.indoors)){
  b.outing=null
  b.returning=true
 }
 if(b.outing){
  if(b.outing.kind==='wait'){b.outing.lookX=u.x;b.outing.lookZ=u.z}
  return b.outing
 }
 if(dist>2.8)b.returning=true
 if(b.returning){
  if(dist>1.4)return alongside(u,b,true)
  b.returning=false
  b.next=t+4+draw(b)*6+u.profile.personality.affection*3
 }
 if(t>=b.next&&b.pace<3.2){
  b.indoors=u.inside
  b.outing=pause(ctx,u,b)
  return b.outing
 }
 return alongside(u,b)
}

export function step(ctx,u,intent){
 const {t,d}=ctx,dt=min(.25,max(0,ctx.dt??.05))
 const loc=u.loc??={}
 let b=loc.behavior
 // A resident may move instantly at a timetable boundary or a time skip.
 // Treat genuine relocations as a new appearance, never a long dash through town.
 if(!b||b.d!==d||hypot(b.x-u.x,b.z-u.z)>9||abs(b.y-u.y)>3){
  b=loc.behavior={d,seed:Math.imul(u.profile.id,2654435761)>>>0,pace:0}
  b.side=draw(b)<.5?-1:1
  b.next=t+1+draw(b)*7
  let q=alongside(u,b)
  if(ctx.blocked?.(q.x,q.z)){
   b.side=-b.side
   q=alongside(u,b)
   if(ctx.blocked(q.x,q.z))q=u
  }
  loc.x=q.x;loc.z=q.z;loc.a=u.a
  loc.y=u.y+(u.profile.flying?1.42:.006)
 }else if(dt)b.pace=min(18,hypot(u.x-b.x,u.z-b.z)/dt)
 b.x=u.x;b.z=u.z;b.y=u.y
 const goal=decide(ctx,u,b,intent)
 const target=motion(ctx,u,goal)
 const dx=target.x-loc.x,dz=target.z-loc.z,range=hypot(dx,dz)
 const amount=range?min(1,dt*target.speed/range):0
 loc.x+=dx*amount;loc.z+=dz*amount
 loc.y+=max(-dt*2,min(dt*2,(target.y-loc.y)*(1-Math.exp(-dt*9))))
 let angle=u.a
 if(range>.16)angle=atan2(dx,dz)
 else if(Number.isFinite(goal.lookX)&&Number.isFinite(goal.lookZ))angle=atan2(goal.lookX-loc.x,goal.lookZ-loc.z)
 else if(goal.kind==='explore'||goal.kind==='rest')angle=loc.a+sin(t*2.4)*dt*.64
 const delta=angle-loc.a
 loc.a+=max(-dt*5,min(dt*5,atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*9))))
 loc.kind=goal.kind
 loc.label=target.note?goal.label+' · '+target.note:goal.label
 return loc
}

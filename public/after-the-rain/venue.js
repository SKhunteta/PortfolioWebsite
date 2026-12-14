// The building kit is scaled to fit regional parcels. Chair spacing, drinks
// and people stay in metres even in a narrow, rotated shop.
import {point} from './workplaces.js'
import {browse} from './bookshop.js'
import {walkBody,walkLegs,wearHood,hoodProgress} from './streetlife.js'
import {working,steps,drinkPose} from './workerScene.js'

const {PI,cos,sin,hypot,abs,min,max,round}=Math
const clamp=x=>min(1,max(0,x))
export const tableX=w=>w*.275
export const tableZ=d=>d/2-2.4
export function venueHours(bar,m){
 if(bar)return m>=960||m<60?(m>=1050&&m<1380?2:1):0
 return m>=480&&m<1320?(m<660||m>=720&&m<840?2:1):0
}

export function drinks({quad,end}){
 const cream=0xffedd1
 const pint=[[-.098,.038,cream],[-.088,.038,0x924619],[.056,.056,0xe89024],[.082,.058,cream],[.095,.059,cream],[.095,0,cream]]
 const mug=[[-.068,.048,0x357178],[-.05,.065,0x548989],[.061,.069,0x75a3a0],[.069,.071,cream],[.069,.059,cream],[.062,.058,0x532f1e],[.062,0,0x532f1e]]
 function vessel(profile,i){
  const angle=drinkPose(i)[3],c=cos(angle),s=sin(angle)
  const tilt=(x,y,z)=>[x,y*c+z*s,z*c-y*s]
  let prev
  for(const [y,r,col] of profile){
   const ring=Array.from({length:12},(_,j)=>tilt(r*cos(j*PI/6),y,r*sin(j*PI/6)))
   if(prev)for(let j=0;j<12;j++){
    const k=(j+1)%12
    quad(prev[j],prev[k],ring[k],ring[j],col,9,0,1,1,j===4?1.18:.86+.12*sin(j*.52))
   }
   prev=ring
  }
  return end(0,0,0,0,false)
 }
 return [mug,pint].map(profile=>Array.from({length:steps+1},(_,i)=>vessel(profile,i)))
}

// The pair shares a conversation clock. One speaks while the other nods,
// then they swap. Independent sip intervals are interrupted by a shared toast.
export function conversation(t,seed,side,bar,solo=false){
 const pace=bar?1:.72,time=t*pace+seed*1.13
 const phase=time%12,speaker=side<0?phase<5.4:phase>=6&&phase<11.4
 const laugh=solo?0:clamp(1-abs(time%24-11.55)*1.45)
 const talk=solo||!speaker?0:clamp(min(phase%6,5.4-phase%6)*2)
 const toast=bar&&!solo?clamp(1.9-abs(time%31-16)*1.85):0
 const sip=clamp(1.65-abs((time+side*3.7+6)%(10+seed%4)-5)*1.7)*clamp(abs(time%31-16)-1.03)
 const lift=round(steps*(sip-toast))
 const gesture=round((bar?8:4)*talk*(.56+.44*sin(time*4.3)))
 const nod=(talk?.007:.011)*sin(time*(talk?4:3.4))
 const bob=nod+(.032+.026*sin(time*17))*laugh
 const turn=(1-sip)*(.13*sin(time*1.3)+.13*talk*sin(time*3.5)+.29*side*max(0,cos(time*.6))**8)
 const speaking=!sip&&(laugh>.2||talk&&sin(time*15)>.07)
 return {lift,gesture,bob,turn,speaking,lean:.047*talk*(1-toast)+.105*toast-.048*laugh}
}

export function patron(actors,push,m,{x,y,z,a},beat,bar=false,seated=true,inside=true){
 const {lift,gesture,bob,turn,lean}=beat
 const c=cos(a),s=sin(a),base=(seated?-.3:0)+bob
 const put=(obj,u,h,v,b=0)=>push(obj,x+c*u+s*v,y+h,z+c*v-s*u,a+b)
 if(seated)put(actors.work.chairLegs,0,0,0)
 else walkLegs(m,true,push,x,y,z,a,0,false)
 const top=(mesh,u,h,v,b)=>put(mesh,u,h,v+lean,b)
 top(m.smock,0,base,0)
 top(m.work.face,0,base,.012,turn)
 if(beat.speaking)top(actors.work.smile,0,base,.012,turn)
 wearHood(m,inside,top,base,turn)
 top(m.work.gestures[gesture],0,base,0)
 top(m.work.sips[lift+steps],0,base,0)
 const [u,h,v]=drinkPose(lift)
 top(actors.drinks[+bar][max(0,lift)],u,h+base,v)
}

export function pair(actors,push,pos,t,seed,seat,bar=false,seated=true,inside=true,smoking=false){
 for(const side of [-1,1]){
  const q=seat(side),m=actors.people[(seed*7+side*4+33)%33]
  if(hypot(q.x-pos.x,q.z-pos.z,q.y+1-pos.y)<.69)continue
  if(side===1&&smoking)working(actors,m,{id:seed},q,'smoke',t,push)
  else patron(actors,push,m,q,conversation(t,seed,side,bar),bar,seated,inside)
 }
}

export function venueActors({room:r,id,bar},minute,day,t,pos,actors,push,staffed,live=false){
 const busy=venueHours(bar,minute)
 if(!busy||hypot(pos.x-r.x,pos.z-r.z,pos.y-1)>32)return
 const {angle,w,d,sx,sz,y}=r,front=d/2,seed=id*17+day%13+1
 const seat=(u,v,a,h=y)=>({...point(r,u,v),a:angle+a,y:h})
 const table=(k)=>side=>seat(k*tableX(w)+side*.75/sx,tableZ(d),-side*PI/2)
 pair(actors,push,pos,t,seed,table(-1),bar)
 if(busy===2||bar)pair(actors,push,pos,t,seed+2,table(1),bar)
 if(!live&&bar&&busy===2&&w*sx>8){
  pair(actors,push,pos,t,seed+4,side=>seat(-w*.17+side*.66/sx,.27/sz,-side*1.93),true,false)
 }
 if(!bar&&busy===1){
  const q=table(1)(1)
  if(hypot(pos.x-q.x,pos.z-q.z)>.75){
   patron(actors,push,actors.people[(seed+7)%33],q,conversation(t,seed,1,false,true))
   push(actors.book,q.x+.53*sin(q.a),y+.735,q.z+.53*cos(q.a),q.a)
  }
 }
 if(!staffed){
  const q=seat(.13*w*sin(t*.31+seed),-1.62-.57/sz,0)
  if(hypot(q.x-pos.x,q.z-pos.z)>.75)working(actors,actors.people[(seed+12)%33],{id:seed},q,'serve',t,push,true)
 }
 // A pair on the pavement leaves the central doorway and the A-board clear.
 if(bar||busy===2){
  const smoke=bar&&(t+seed*5)%53<8
  pair(actors,push,pos,t,seed+6,side=>seat(w*.27+side*.65/sx,front+.67/sz,-side*1.48,y-.02),bar,false,false,smoke)
 }
 if(live)return
 // One visitor crosses the threshold, waits their turn and steps back out.
 const route=[[0,front+1.61/sz,PI,1],[0,1.5/sz,PI,1],[w*.16,.29/sz,PI,bar?8:5],[0,1.5/sz,0,1]]
 const q=browse(route,t+seed,.93,sx,sz),at=seat(q.x,q.z,q.heading)
 if(hypot(at.x-pos.x,at.z-pos.z)<.78)return
 const m=actors.people[(seed+9)%33]
 if(!q.walking&&q.z<1/sz){
  patron(actors,push,m,at,conversation(t,seed+8,1,bar,true),bar,false)
  return
 }
 walkBody(m,true,push,at.x,y+.023*abs(sin(q.phase)),at.z,at.a,hoodProgress((front-q.z)*sz))
 walkLegs(m,true,push,at.x,y,at.z,at.a,q.phase,q.walking)
}

// Short, syncopated phrases pick notes from the current ambient chord.
// Listen at the door or in the room. A side wall cuts off street spill.
const melody=[1,null,3,2,null,1,0,null,2,3,null,1,null,0,null,null]
export function venueMusic(rooms,minute,t,pos,yaw,closed,chord,tone){
 let source,volume=0
 for(const {room:r,id,bar} of rooms){
  if(!venueHours(bar,minute)||closed(id))continue
  const beat=(Math.floor(t/.4875)+id*13)%(bar?48:96)
  if(beat>=melody.length||melody[beat]==null)continue
  const door=point(r,0,r.d/2),dx=door.x-pos.x,dz=door.z-pos.z
  const depth=dx*sin(r.angle)+dz*cos(r.angle)
  const inside=depth>0&&depth<r.d*r.sz&&abs(dx*cos(r.angle)-dz*sin(r.angle))<r.w*r.sx/2
  const dist=hypot(dx,dz,pos.y-1.5)
  const gain=(bar?.028:.013)*(inside?1:depth>0?0:.69*clamp(1-dist/(bar?12:7))**2)
  if(gain<=volume)continue
  volume=gain
  source={beat,pan:inside?0:(dx*cos(yaw)+dz*sin(yaw))/max(2,dist)}
 }
 if(!source)return
 const {beat,pan}=source,hz=chord[melody[beat]]
 tone(hz,volume,1.13,0,pan,'triangle')
 tone(2*hz,volume*.32,.48,.01,pan)
 if(beat%4===0)tone(chord[0]*.5,volume*.65,.86,0,pan)
}

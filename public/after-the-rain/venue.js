import {dateOf} from './calendar.js'
import {service} from './restaurants.js'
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

export function meals({box,pole,end}){
 const finish=()=>end(0,0,0,0,false)
 pole(0,.014,0,.33,.028,0xfff4de,9)
 pole(0,.036,0,.25,.024,0xb75126,9)
 for(let j=-1;j<=1;j++){
  pole(j*.052,.066,.044,.072,.04,0xf1bd54,9)
  pole(j*.051,.06,-.05,.061,.03,0x679e54,9)
 }
 const plate=finish()
 box(0,.009,0,.34,.018,.26,0xb73625,9)
 box(.01,.067,0,.22,.1,.17,0xffd985,9)
 box(.01,.07,0,.06,.104,.176,0xc94825,9)
 const tray=finish()
 box(0,.16,0,.24,.32,.16,0xd8ab69,9)
 box(0,.31,0,.26,.055,.18,0xf3ce88,9)
 box(0,.16,.084,.12,.08,.01,0xa93622,9)
 return {plate,tray,bag:finish()}
}

export function venueActors({room:r,id,bar,cafe,menus,taproom},minute,day,t,pos,actors,push,staffed,live=false,occupied=[]){
 const dining=menus?.reduce((n,q)=>max(n,service(q,minute)),0)||0
 const busy=taproom?dining:max(dining,bar||cafe||!menus?.length?venueHours(bar,minute):0)
 if(bar&&!taproom&&!venueHours(true,minute))bar=false
 if(!busy||hypot(pos.x-r.x,pos.z-r.z,pos.y-1)>32)return
 const {angle,w,d,sx,sz,y}=r,front=d/2,seed=id*17+day%13+1
 const seat=(u,v,a,h=y)=>({...point(r,u,v),a:angle+a,y:h})
 const table=(k)=>side=>seat(k*tableX(w)+side*.75/sx,tableZ(d),-side*PI/2)
 const fast=dining&&menus.some(q=>q.format==='fast'&&service(q,minute))
 if(dining){
  for(const k of [-1,1])for(const side of [-1,1]){
   if(k===1&&busy<2&&!occupied.includes(side<0?2:3))continue
   const q=point(r,k*tableX(w)+side*.25,tableZ(d))
   push(fast?actors.meals.tray:actors.meals.plate,q.x,y+.73,q.z,angle)
  }
  if(fast){
   const q=point(r,-w*.15,-.66)
   push(actors.meals.bag,q.x,y+1.14,q.z,angle)
  }
 }
 // A weekday reader always takes the outside chair by the right window.
 // A named guest has priority, including in mixed café/restaurant spaces.
 if(cafe&&minute>=480&&minute<660&&dateOf(day).getUTCDay()%6&&!occupied.includes(3)){
  occupied=[...occupied,3]
  const q=table(1)(1)
  if(hypot(q.x-pos.x,q.z-pos.z)>.69){
   const reader=actors.people[(id*7+3)%33],beat=conversation(t,id+9,1,false,true)
   patron(actors,push,{...reader,up:null},q,beat)
   push(actors.everyday.glasses,q.x+.012*sin(q.a),q.y-.3+beat.bob,q.z+.012*cos(q.a),q.a+beat.turn)
   if(!dining)push(actors.book,q.x+.53*sin(q.a),y+.735,q.z+.53*cos(q.a),q.a)
  }
 }
 // Named residents already occupy their chairs with meals in hand.
 for(const k of [-1,1]){
  if(k===1&&busy<2&&!bar)continue
  const n=k<0?0:2
  if(!occupied.includes(n)&&!occupied.includes(n+1))pair(actors,push,pos,t,seed+n,table(k),bar)
  else for(const side of [-1,1]){
   if(occupied.includes(n+(side>0?1:0)))continue
   const q=table(k)(side)
   if(hypot(q.x-pos.x,q.z-pos.z)>.69)patron(actors,push,actors.people[(seed+n+7)%33],q,conversation(t,seed+n,side,bar),bar)
  }
 }
 if(!live&&bar&&busy===2&&w*sx>8){
  pair(actors,push,pos,t,seed+4,side=>seat(-w*.17+side*.66/sx,.27/sz,-side*1.93),true,false)
 }
 if(!bar&&!dining&&busy===1&&!occupied.includes(3)){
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
 const route=[[0,front+1.61/sz,PI,1],[0,1.5/sz,PI,1],[w*.16,.29/sz,PI,bar?8:fast?2:5],[0,1.5/sz,0,1]]
 const q=browse(route,t+seed,fast?1.28:.93,sx,sz),at=seat(q.x,q.z,q.heading)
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
 for(const {room:r,id,bar,cafe,menus,taproom} of rooms){
  const open=!taproom&&(bar||cafe||!menus?.length)&&venueHours(bar,minute)
  if(closed(id)||!open&&!menus?.some(q=>service(q,minute)))continue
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

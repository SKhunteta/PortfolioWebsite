import {walkBody,walkLegs} from './streetlife.js'
import {tideOffset} from './tides.js'
import {ports} from './passage.js'
import {boats,report} from './fisheries.js'

const {sin,cos,PI,atan2,hypot,floor,min,max}=Math
const ease=n=>{n=min(1,max(0,n));return n*n*(3-2*n)}
const cream=0xf6e6be,ink=0x213b41,cedar=0xb77740,orange=0xf26428,green=0x25655c
const stalls=[-63.8,-67.5]
export function pierMarket({box,quad,sign,end,block,id,fishery}){
 for(const [i,x] of stalls.entries()){
  if(i&&!fishery?.market)break
  const c=i?0x9d402d:green
  for(const k of [-1,1])box(x+k*1.56,1.29,44.3,.11,2.57,.11,cedar)
  for(let j=0;j<8;j++){
   const a=x-1.8+j*.45,b=a+.45
   quad([a,2.98,43.9],[b,2.98,43.9],[b,2.52,45.96],[a,2.52,45.96],j%2?cream:c)
   box(a+.225,2.43,45.96,.45,.2,.04,j%2?cream:c)
  }
  box(x,.51,45.35,3.15,.9,.62,c)
  box(x,.99,45.35,3.25,.1,.74,cedar)
  box(x,2.41,45.31,2.88,.06,.07,0xffd18a,1)
  sign(x,2.16,45.89,2.9,.43,i?'THE ICE BOX':id===7?'SPRUCE OYSTERS':'BELLHAVEN FISH','#153b3d','#fff1ca',true)
  block(x,45.35,1.58,.32)
  end()
 }
}

export function kit({box,pole,ball,tri,end}){
 const part=()=>end(0,0,0,0,false)
 pole(0,.12,0,.048,.5,cream)
 ball(0,.14,0,.22,.25,.22,orange,1)
 const float=part()
 for(const k of [-1,1]){
  box(0,.18,k*1.55,9,.31,.27,cedar)
  for(let j=-4;j<=4;j+=2)ball(j,0,k*1.55,.8,.78,1.14,ink)
  box(k*4.33,.18,0,.26,.31,3.1,cedar)
  pole(k*4.33,.93,k*1.55,.057,1.7,cream)
  tri([k*4.33,1.76,k*1.55],[k*4.33,1.35,k*1.55],[k*4.33,1.52,k*1.55+.8],orange)
 }
 for(let j=-4;j<4;j++){
  box(j+.5,.25,0,.1,.12,3.3,cream)
  for(let k=-1;k<=1;k++)ball(j+.5,.26,k,.48,.34,.48,k?green:orange)
 }
 const raft=part()
 const cargo=boats.map((_,i)=>{
  box(0,.02,0,.94,.05,.54,ink)
  for(let k of [-1,1]){
   box(0,.11,k*.26,.94,.19,.04,cedar)
   box(k*.45,.11,0,.04,.19,.52,cedar)
  }
  for(let j=-1;j<=1;j++){
   if(i===0){
    ball(0,.19,j*.15,.67,.12,.14,0x8cb9be)
    tri([.27,.2,j*.15],[.42,.29,j*.15],[.42,.11,j*.15],green)
   }else if(i===1){
    ball(j*.28,.19,0,.23,.12,.25,0xbf421b)
    for(let k=-1;k<=1;k++)box(j*.28+k*.071,.18,0,.025,.042,.39,orange)
   }else for(let k=-1;k<=1;k++)ball(j*.27,.19,k*.15,.23,.15,.13,k===j?cream:0x819293)
  }
  return part()
 })
 for(let j=0;j<=6;j++)for(let k of [-1,1]){
  box(j*.16-.48,.24,k*.29,.023,.48,.023,ink)
  box(0,j*.08,k*.29,.99,.024,.024,ink)
  box(k*.48,j*.08,0,.024,.024,.59,ink)
 }
 const pot=part()
 for(let j=0;j<9;j++)for(const k of [-1,1]){
  const x=(j-4)*.12
  box(x,.21,k*.27,.016,.41,.017,green)
  box(0,.045*j,k*.27,.98,.015,.014,green)
  if(j%2===0)ball(x,.42,k*.27,.092,.093,.089,orange)
 }
 const net=part()
 // A deck winch, signal lamps, spare floats and a swinging cargo boom.
 pole(-1.41,2.48,-3.35,.13,2.39,ink)
 pole(1.41,2.48,-3.35,.13,2.39,ink)
 box(0,3.64,-3.35,3.03,.14,.14,cream)
 box(0,3.53,-3.35,1.21,.07,.08,0xffda83,1)
 for(const k of [-1,1]){
  ball(k*1.41,3.78,-3.35,.16,.25,.16,k>0?0x83ffb0:0xff684e,1)
  for(let j=0;j<3;j++)ball(k*1.37,1.49,-.35-j*.37,.31,.34,.31,j===1?cream:orange)
 }
 box(-.92,1.57,-3.67,.62,.5,.79,green)
 pole(-.92,1.91,-3.67,.52,.24,orange)
 const winch=part()
 box(0,0,0,1.99,.09,.11,orange)
 pole(.94,-.08,0,.15,.17,ink)
 const boom=part()
 const lines=Array.from({length:17},(_,i)=>{
  const length=1.32+i*.13
  box(0,-length/2,0,.023,length,.023,cream)
  return part()
 })
 const released=[0x5f8492,0x716546,0xaba584,0x276064].map(col=>{
  ball(0,0,0,.64,.19,.12,col)
  ball(.02,-.04,0,.53,.15,.115,cream)
  for(const k of [-1,1]){
   tri([-.22,0,0],[-.44,k*.13,0],[-.34,0,0],col)
   ball(.22,.02,k*.045,.032,.032,.032,ink)
  }
  return part()
 })
 return {float,raft,cargo,pot,net,winch,boom,lines,released}
}

// Straight outbound lanes south of the terminal, clear of the marine lift,
// village skiffs, whale launch and channel markers. Turn on station.
export const duration=56
export function pose(i,age){
 const u=ease(min(age,52-age)/16)
 return {x:-81-u*[96,109,64][i],z:[37,54,50][i],
  a:PI*(-.5+ease((age-31)/5)+ease((age-52)/4)),moving:u>0&&u<1}
}
const local=(p,u,v)=>[p.x+cos(p.a)*u+sin(p.a)*v,p.z-sin(p.a)*u+cos(p.a)*v]
export function frame(s,town,e,t){
 const age=t-e.start,water=ports[town].water+tideOffset(s,town)
 if(e.cast){
  const bite=age-e.cast.wait
  const dip=bite>=0&&bite<=4&&!e.result
  return {water,dip,phase:e.result|| (bite>4?'Missed · Reel in to reset':dip?'Bite! Reel now':'Wait for the float to dip'),
   x:-71-5*ease(age/.75),z:46+.15*sin(t*1.9),y:water+.06*sin(t*3)+(dip?-.19+.11*sin(t*13):0)}
 }
 const p=pose(e.i,age)
 const phase=age<16?'04:30 · Outbound':age<31?e.haul==null?'On station · '+boats[e.i].gear:'Sorting the catch':age<36?'Turning for home':age<52?'First light · Homeward':'Tying up'
 return {...p,age,phase,water,y:water+.08*sin(t*1.83)}
}

export function view(e){
 const p=e.frame
 if(e.cast)return {x:-70.5,y:1.65,z:46,yaw:-PI/2,pitch:-.38}
 const follow=e.view==='follow'
 const [x,z]=follow?local(p,-9,-15):local(p,-.89,-.39)
 const [tx,tz]=follow?[p.x,p.z]:local(p,1.65,-3.3)
 const y=p.y+(follow?7.6:2.98)
 return {x,y,z,yaw:atan2(tx-x,z-tz),pitch:atan2(p.y+(follow?2:1.35)-y,hypot(tx-x,tz-z))}
}

function hand(actors,push,i,x,y,z,a,t,walking=false){
 const p=actors.people[i]
 walkBody(p,true,push,x,y,z,a)
 walkLegs(p,true,push,x,y,z,a,t*5,walking)
}
function vessel(i,p,y,water,t,actors,push,haul){
 const m=actors.fishing
 push(actors.marine.boats[i],p.x,y,p.z,p.a)
 push(m.winch,p.x,y,p.z,p.a)
 if(p.moving)push(actors.watch.wakes[floor(t*7)%4],p.x,water,p.z,p.a)
 const [x,z]=local(p,.79,-1.44)
 hand(actors,push,15+i,x,y+1.32,z,p.a+2.57,t)
 const [u,v]=local(p,-.74,-2.4)
 hand(actors,push,8+i,u,y+1.32,v,p.a+1.95,t)
 const swivel=haul==null?0:PI*ease((haul-3.5)/2)
 const [bx,bz]=local(p,1.3,-3.35)
 push(m.boom,bx,y+3.81,bz,p.a+swivel)
 if(haul==null)return
 // Lift clear of the gunwale before slewing the loaded gear inboard.
 const lift=ease(haul/3.5),drop=ease((haul-5.5)/1.5)
 const [cx,cz]=local(p,1.3+.94*cos(swivel),-3.35-.94*sin(swivel))
 const h=y-.6+2.68*lift-.75*drop
 push(m.cargo[i],cx,h,cz,p.a)
 push(i?m.pot:m.net,cx,h,cz,p.a)
 if(haul<7){
  const length=y+3.68-h-(i?.45:.2)
  const index=min(16,max(0,Math.round((length-1.32)/.13)))
  push(m.lines[index],cx,y+3.68,cz,p.a)
 }
}

export function draw(s,d,t,pos,actors,push,e){
 if((d!==6&&d!==7)||hypot(pos.x+88,pos.z-46)>155)return
 const r=report(s),m=actors.fishing,water=ports[d].water+tideOffset(s,d)
 if(d===7)for(let j=0;j<(r.mature?3:1);j++)push(m.raft,-145+14*j,water+.04*sin(t+j),57)
 if(d===6&&s.fishery.smoke&&r.smoked&&s.minute>=300&&s.minute<1020){
  for(let j=0;j<3;j++)push(m.cargo[0],-31.2,1.08+j*.52,21.7,PI/2)
  hand(actors,push,24,-32.26,.06,21.7,PI/2,t)
 }
 if(e?.cast&&!e.result)push(m.float,e.frame.x,e.frame.y,e.frame.z)
 if(e?.release!=null&&t-e.release<1.3){
  const u=(t-e.release)/1.3
  push(m.released[e.cast.kind],-74.7,water+1.15*sin(PI*u)-.14,47-2*u,PI/2)
 }
 for(const [i,b] of boats.entries()){
  if(b.town!==d)continue
  if(e?.i===i){
   vessel(i,e.frame,e.frame.y,water,t,actors,push,e.haul==null?null:t-e.haul)
   continue
  }
  const age=r.cases[i]?max(0,min(duration,(s.minute-255-i*8)*.36)):0
  const p=pose(i,age)
  if(age>0&&age<duration)vessel(i,p,water,water,t,actors,push,age<20?null:age-20)
  else{
   const y=water+.06*sin(t+i)
   push(actors.marine.boats[i],p.x,y,p.z,p.a)
   push(m.winch,p.x,y,p.z,p.a)
  }
 }
 if(hypot(pos.x+65,pos.z-46)>60||s.minute<300||s.minute>=1140)return
 const goods=d===7?[2]:[0,1].filter(i=>r.fresh[i])
 if(!goods.length)return
 for(const [j,x] of stalls.entries()){
  if(j&&!s.fishery.market)break
  hand(actors,push,19+j,x,.06,44.59,.16*sin(t),t)
  for(let k=-1;k<=1;k++)push(m.cargo[goods[(k+1+j)%goods.length]],x+k,1.05,45.39)
 }
 const step=t%24,u=min(1,step/10,(24-step)/10)
 const x=-46-20*u
 if(hypot(x-pos.x,46.68-pos.z)>1.85)hand(actors,push,6,x,.06,46.68,step<10?-PI/2:step>14?PI/2:PI,t,u<1)
}

export function rod(ctx,project,w,h,e){
 if(e.result)return
 const p=e.frame,[x,y,z]=project(p.x,p.y+.2,p.z)
 if(z<1)return
 const a=w*.68,b=h*(p.dip?.43:.35)
 ctx.save()
 ctx.beginPath();ctx.moveTo(w*.88,h);ctx.quadraticCurveTo(w*.79,h*.53,a,b)
 ctx.lineWidth=max(3,w*.005);ctx.strokeStyle='#483627';ctx.stroke()
 ctx.lineWidth=1;ctx.strokeStyle='#edd7a6';ctx.stroke()
 ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+x)/2,y+6,x,y);ctx.stroke()
 ctx.restore()
}

export function hud(e,btn){
 const b=boats[e.i],title=e.cast?'Pier · Catch & release':b.name+' · '+b.catch
 const gear=e.cast?btn('fishReel',e.result?'Cast again':'Reel in'):
  (e.haul==null&&e.frame.age>=16&&e.frame.age<24?btn('fishHaul','Haul now'):'')+
  btn('fishView',e.view==='follow'?'On deck':'Follow boat')+btn('camera','Photo')
 return '<div class="journey watching"><div class="watchInfo"><small>'+title+'</small><span>'+e.frame.phase+'</span></div>'+
  gear+btn('leaveOuting','Back to pier')+'</div>'
}

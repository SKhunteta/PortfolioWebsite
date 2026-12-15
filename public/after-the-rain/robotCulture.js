import {drawFriend} from './fleet.js'
import {antennaTilt,correction,replyDelay} from './robotMotion.js'

const {sin,cos,PI,abs,max,min,hypot}=Math
const ink=0x182e39,steel=0x455f68,cream=0xfff0ca,gold=0xf7b539,blue=0x2968a3,red=0xc84935
const ease=x=>{const v=min(1,max(0,x));return v*v*(3-2*v)}

// Painted on the front panel, above the steel skid.
export function shark({box,tri,ball}){
 box(0,.012,.471,.86,.181,.008,red)
 box(0,.012,.477,.79,.14,.008,ink)
 for(let i=-3;i<=3;i++){
  const x=i*.107
  tri([x-.052,.083,.483],[x+.052,.083,.483],[x,-.013,.483],cream)
  if(i<3)tri([x,-.059,.483],[x+.053,.009,.483],[x+.106,-.059,.483],cream)
 }
 for(const k of [-1,1])ball(.425*k,.144,.466,.147,.046,.014,ink,0,k*.33)
}

export function planter({box,pole,ball,sign}){
 // Municipal sweeper 04. The old brush housings still carry the tub.
 const enamel=0x669b91
 for(const k of [-1,1]){
  pole(k*.31,.22,0,.36,.16,ink,0,PI/2)
  pole(k*.395,.22,0,.23,.024,steel,0,PI/2)
 }
 box(0,.34,0,.63,.38,.61,enamel)
 sign(0,.344,.31,.5,.117,'PUBLIC WORKS 04','#294b48','#f9e7bc')
 pole(0,.553,0,.24,.26,steel)
 ball(0,.829,0,1.06,.78,.89,enamel)
 ball(0,.789,.174,.94,.6,.681,ink)
 for(const k of [-1,1]){
  ball(k*.153,.801,.493,.107,.049,.045,0x819896)
  pole(k*.51,.813,0,.245,.11,gold,0,PI/2)
 }
 pole(0,1.062,0,.904,.096,steel)
 pole(0,1.11,0,.834,.042,0x59412c)
 for(let i=0;i<12;i++){
  const a=i*2.4,x=sin(a)*.34,z=cos(a)*.32
  const y=1.17+.28*(i%4)/3
  ball(x,1.119,z,.22,.31,.19,i%2?0x629546:0x356435,0,-1.16*sin(a))
  pole(x,(1.1+y)/2,z,.023,y-1.1,0x42633d)
  ball(x,y,z,.173,.139,.181,[0xf68860,cream,0xe3a7f4][i%3])
  ball(x,y+.027,z+.068,.081,.079,.056,gold)
 }
}

// The postal walker takes the quieter side of the Spruce Narrows pier.
export const post={x:-46.125,y:.063,z:-2.38}
export function mailbox({box,pole}){
 pole(0,.483,0,.11,.84,steel)
 box(0,1.052,0,.55,.417,.39,red)
 box(0,1.292,0,.6,.09,.49,ink)
 box(0,1.11,-.199,.39,.088,.032,ink)
}
export function crewKit({box,ball,pole,end,tri}){
 const part=()=>end(0,0,0,0,false)
 box(0,.79,0,.53,.51,.41,blue)
 box(0,.94,0,.58,.075,.44,cream)
 ball(0,1.205,.043,.62,.484,.52,cream)
 ball(0,1.205,.18,.533,.366,.329,ink)
 for(const k of [-1,1]){
  ball(k*.099,1.205,.334,.057,.096,.036,0x8cfbdf,1)
  pole(k*.291,1.205,.043,.167,.062,steel,0,PI/2)
  box(k*.321,.79,.04,.116,.41,.155,steel)
  box(k*.346,.665,-.064,.223,.421,.52,gold)
  box(k*.346,.839,-.064,.244,.09,.54,0xffd360)
  // A lighthouse, a bear and a fjord. Each island leaves a different decal.
  const x=k*.459
  for(const [z,y,c] of [[-.2,.694,red],[.029,.681,0x23654b],[-.075,.562,blue]]){
   ball(x,y,z,.01,.194,.194,cream)
   ball(x+.006*k,y,z,.01,.166,.166,c)
  }
  box(x+.012*k,.691,-.2,.01,.101,.046,cream)
  box(x+.012*k,.727,-.2,.01,.022,.089,gold)
  for(const s of [-1,1])ball(x+.012*k,.714,.029+s*.035,.011,.05,.05,ink)
  ball(x+.013*k,.674,.029,.013,.09,.092,ink)
  tri([x+.014*k,.532,-.143],[x+.014*k,.61,-.084],[x+.014*k,.532,-.02],cream)
 }
 box(0,1.396,.143,.585,.076,.51,blue)
 box(0,1.436,.027,.5,.076,.34,blue)
 box(0,1.4,.402,.119,.053,.013,gold)
 const walker=part()
 box(0,.302,0,.116,.545,.14,steel)
 box(0,.067,.036,.175,.137,.245,ink)
 const boot=part()
 box(0,0,0,.31,.016,.207,cream)
 box(.102,.011,.055,.057,.012,.044,red)
 const letter=part()
 box(0,0,0,.112,.067,.222,steel)
 box(0,0,.109,.122,.062,.04,blue)
 const arm=part()
 // Reflective work stripes clip to the bottom of each crew shell.
 box(0,-.121,.17,.291,.066,.094,0xea7c30)
 for(const k of [-1,1])box(k*.086,-.121,.221,.046,.064,.01,cream,1)
 return {walker,boot,letter,arm,badge:part()}
}
export function deliver(t,pos,kit,push){
 if(hypot(pos.x-post.x+4,pos.z-post.z)>36)return
 const u=t%16,x=post.x-6.875+6*(ease(u/5)-ease((u-8)/5))
 const {y,z}=post
 const a=PI*(.5+ease((u-7)/1)-ease((u-15)/1))
 const phase=(x-post.x)*PI/.33
 const speed=ease(min(u%8,5-u%8)*3)
 const lift=.024*abs(sin(phase))*speed+correction(t,1.7)
 push(kit.walker,x,y+lift,z,a)
 for(const k of [-1,1]){
  const side=k*.149,forward=k*.165*cos(phase)*speed
  push(kit.boot,x+side*cos(a)+forward*sin(a),y+max(0,k*sin(phase))*.152*speed,z+forward*cos(a)-side*sin(a),a)
 }
 // Centre the envelope, feed it through the letter slot, then retract.
 const extend=ease((u-5)/1.92)-ease((u-6.92)/.94)
 const hand=ease((u-5)/1.35)-ease((u-6.92)/.94)
 const height=y+(.876+lift)*(1-hand)+1.047*hand
 const side=.28*(1-hand)
 for(let j=0;j<(extend>0?4:1);j++){
  const v=.171+j*.119*extend
  push(kit.arm,x+side*cos(a)+v*sin(a),height-.048,z+v*cos(a)-side*sin(a),a)
 }
 if(u<6.92){
  const v=.288+.565*extend
  push(kit.letter,x+side*cos(a)+v*sin(a),height,z+v*cos(a)-side*sin(a),a)
 }
}

// Lunch uses off-shift workshop staff. The public pad and residents’ battery
// reservations stay available. A repeated render or a paused clock is silent.
const heard=new WeakMap(),spacing=replyDelay*1.65
const staff=[[0,.92,.28,1.04],[3,1.68,-.08,0],[2,2.44,.28,-1.04]]
export function lunch(s,t,pad,pos,actors,push,tone){
 if(s.minute<720||s.minute>=780||hypot(pos.x-pad.x-1.68,pos.z-pad.z)>28)return
 const round=Math.floor(t/8),beat=t-round*8
 const present=ease(min(s.minute-720,780-s.minute)/2)
 for(const [i,[k,u,v,facing]] of staff.entries()){
  const age=beat-i*spacing
  const a=facing+.12*sin(t*1.7+i)+(s.minute<750?PI:0)*(1-present)
  const x=pad.x+u,z=pad.z+v+(1-present)*3.6
  const h=k===3?.88+.04*sin(t*2):.054
  const phase=i*.79
  drawFriend(actors.fleet,push,k,x,h,z,a,t,phase,antennaTilt(age))
  push(actors.crew.badge,x,h+(k===3?0:.557)+correction(t,phase),z,a)
 }
 if(!tone||present<1||beat>1.4)return
 const distance=hypot(pos.x-pad.x-1.68,pos.z-pad.z,pos.y-.8)
 if(distance>=9)return
 const key=s.day+'-'+round
 if(heard.get(s)===key)return
 heard.set(s,key)
 for(const [i,hz] of [660,935,784].entries()){
  const delay=i*spacing-beat
  if(delay>-.12)tone(hz,.013*(1-distance/9),.15,max(0,delay),(i-1)*.26)
 }
}

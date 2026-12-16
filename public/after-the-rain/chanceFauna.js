import {blocked,lastChance,chain,grade,deckHeight,creek,insideLot} from './lastChance.js'
const {sin,cos,PI,abs}=Math
export const fauna={
 dog:['Chance Dog','Woolly shoulders, pale socks, a curled tail. Descended from the settlers’ mail teams. Sit with Birch by the livery on three outings.'],
 hen:['Feral chicken','The descendants of the first freight hens sleep above the feed bins. Watch them scratch for grain outside the barn.'],
 cat:['Feral cat','A torn ear surfaces above a sill by the hotel. The colony follows the mice between the warehouse and the general store.'],
 goat:['Mountain goat','Black swept horns and pale guard hairs, high above the workings.'],
 bear:['Black bear','In salmon season a bear checks the old kitchen at the mess.'],
 horse:['Valley horse','Descendants of the pack string graze in a small band near the upper claims.'],
 owl:['Great horned owl','Look up after dark. A pair roosts at the church and the headframe.'],
 beaver:['Beaver','The beavers have woven planks from the old porches into their dam.'],
 salmon:['Salmon','When the creek took the street the fish followed. Look in the hotel shallows.']
}
// Follow the curve through the turnaround instead of flipping at each end.
const facing=a=>Math.atan2(.13*sin(a),cos(a))
export const ground=(m,x)=>grade(m,x)-8*creek(m)
export function moreAnimals(add,cross,p,t,season,night,chance){
 const m=chain(p)
 if(m< -18740||m>655)return
 const pack=chance?.dog!=='home'&&chance?.dog!=='follow'
 if(abs(m+27)<55){
  for(let i=pack?0:1;i<3;i++){
   const phase=t*.45+i*.32
   add('dog',-27+i*2.06-.48*cos(phase),3.95*sin(phase),0,facing(phase),18*sin(phase),abs(cos(phase)),t+i,i)
  }
 }
 if(!pack&&chance?.dog==='follow'){
  // Stop at walls and parapets. The animal batch is already terrain-relative.
  const dx=(chance.walker?.x??p.x+1.6)-p.x,dz=(chance.walker?.z??p.z+1.4)-p.z
  const step=chance.walker?.moving||0
  let f=0
  for(let j=1;j<=12;j++){
   if(blocked(p.x+dx*j/12,p.z+dz*j/12))break
   f=j/12
  }
  if(f>.28){
   const x=p.x+dx*f,z=p.z+dz*f,u=x-lastChance.x,v=lastChance.z-z
   const deck=deckHeight(x,z),floor=insideLot({x,z})
   const y=deck!=null?deck-ground(v,u):floor?grade(floor.m,floor.side*11)+.255-ground(v,u):0
   add('dog',v,u,y,step?Math.atan2(-dz,dx):Math.atan2(dz,-dx),t*12,step,t,0)
  }
 }
 if(abs(m-177)<46)for(let i=0;i<4;i++){
  const a=.73*t+i*2
  if(night){
   // Match the two rows of grain crates at opposite ends of the barn.
   add('hen',177+(i<2?-5.36:5.36),9.74+i%2*1.2,.925,i<2?PI/2:-PI/2,0,0,t+i,i)
  }else add('hen',177+i*1.24-1.7-.3*cos(a),3.69+1.46*sin(a),0,facing(a),9*a,abs(cos(a)),t+i,i)
 }
 for(const at of [-18694,45,68])cross('cat',at,4.28,9,6,4)
 for(let i=0;i<3;i++)cross('horse',329+4*i,4.3,18,12,2+i*7,i)
 if(season===2||season===1){
  // The mess door faces west. Its false front is at +7 and its desk at +13.3.
  const a=t*.29-.62,x=3.12+8.85*sin(a)
  add('bear',161,x,.255*Math.min(1,Math.max(0,x-6.5)),facing(a),sin(a)*34,abs(cos(a)),t)
  for(let i=0;i<4;i++){
   const u=(t*.24+i*.25)%1
   // The ends of the route slip beneath the ripples before cycling.
   const submerge=Math.max(0,1-12*Math.min(u,1-u))
   add('salmon',61.51+(i%2)*.98,4.1-15.9*u,.31+.23*Math.max(0,sin(u*PI*4))-.22*submerge,PI,t*16,1,t,i)
  }
 }
 for(let i=0;i<2;i++){
  const a=t*.51+i*PI
  add('beaver',203.5+i*3+sin(a),6+4*cos(a),.18,Math.atan2(cos(a),-4*sin(a)),a*8,.65,t)
  cross('goat',479+i*6,5.05,13,9,6+i*9)
 }
 if(night){
  add('owl',299,9,9.58,PI,t,0,t)
  add('owl',409,0,16.72,PI,t,0,t)
 }
}
export function pose(a,oval,point){
 const {kind:k,t,variant:i,moving,phase:p,look}=a
 const ink=0x251f20,cream=0xffedcb
 if(k==='salmon'){
  oval(0xb4513c,0,0,0,.39,.125,.086)
  oval(0x52644b,.29,.01,0,.14,.12,.092)
  oval(0x514538,-.39,0,.059*sin(p),.11,.164,.029)
  return
 }
 if(k==='hen'||k==='owl'){
  const hen=k==='hen',c=hen?[0xb16736,0xe2bc7d,cream,0x55372b][i]:0x786449
  const nesting=hen&&a.y>.8
  if(nesting||!hen){
   for(let j=0;j<8;j++){
    const angle=j*PI/4
    oval(j%2?0x875c32:0xab8146,.26*cos(angle),.042,.206*sin(angle),.124,.044,.068,sin(angle)*.1)
   }
  }
  const y=hen?nesting?.341:.41-.264*Math.max(0,sin(5*t)):.51
  oval(c,0,.265,0,.257,.206,.179)
  oval(c,.169,y,look*.069,.14,.155,.151)
  if(hen){
   oval(0xae3422,.16,y+.151,0,.103,.06,.043)
   oval(0x483b32,-.226,.378,0,.176,.051,.113,-.7)
  }
  oval(0xe1a340,.32,y-.04,0,.092,.045,.044)
  for(const s of [-1,1]){
   oval(0xc0954d,s*.056*sin(p)*moving,.11,.063*s,.024,.114,.026)
   oval(hen?0x995a32:0x564939,-.06,.265,.138*s,.197,.132,.061,.35)
   if(!hen){
    point(c,.14,y+.127,s*.103,.056,.166,.052)
    oval(0xf3ce43,.281,y+.035,.08*s,.038,.05,.04)
   }
   oval(ink,.292,y+.036,look*.069+s*.083,.022,nesting?.006:.024,.024)
  }
  return
 }
 const [c,w,h,d,l,r]={
  dog:[[0x9b6340,0x5e524a,0x463332][i],.524,.236,.196,.41,.184],
  cat:[0x453e38,.312,.125,.106,.221,.112],
  goat:[0xe6dac1,.581,.346,.242,.58,.155],
  bear:[0x332929,.99,.534,.422,.491,.293],
  horse:[[0x975638,0x573c2e,0xb38355][i],.98,.458,.35,1.05,.266],
  beaver:[0x674334,.41,.173,.16,.055,.127]
 }[k]
 const grazer=k==='horse'||k==='goat'
 const graze=grazer?(1-moving)*(.5+.5*sin(t*1.7)):0
 const body=l+h*.49+.017*moving*sin(p*2),neck=k==='horse'?.73:k==='goat'?.46:k==='bear'?0:r
 const H=body+neck-graze*(body+neck-1.52*r),X=w+.46*r+graze*.29,Z=look*r
 oval(c,0,body,0,w,h,d)
 if(grazer){
  // Keep the neck and mane anchored to the poll as the muzzle dips toward grass.
  const x0=w*.54,dx=X-x0,dy=H-body,angle=Math.atan2(dy,dx),length=Math.hypot(dx,dy)
  oval(c,x0+dx*.5,body+dy*.5,Z*.5,length*.61,r*1.12,d*.78,angle)
  if(k==='horse')oval(ink,x0+dx*.5-r*sin(angle),body+dy*.5+r*cos(angle),Z*.5,length*.49,.078,.078,angle)
 }else oval(c,w*.78,body+(H-body)*.49,Z*.5,r*1.16,h*.64+abs(H-body)*.5,d*.91,.09)
 oval(c,X,H,Z,r*1.07,r,r*.96)
 oval(k==='dog'?cream:c,X+r*.78,H-.34*r,Z,r*.8,r*.54,r*.71,k==='horse'?-.77:0)
 oval(ink,X+r*(k==='horse'?1.12:1.46),H-(k==='horse'?.82:.34)*r,Z,.28*r,.21*r,.45*r)
 if(k==='dog'){
  oval(cream,X+r*.86,H+.34*r,Z,.151*r,.56*r,.178*r)
  oval(cream,w*.67,body-.011,0,.192,.231,.187)
  for(let j=0;j<6;j++){
   const a=j*.58
   oval(j===5?cream:c,-w-.185*sin(a),body+.152*(1-cos(a)),.06*sin(t*4),.088,.082,.078)
  }
 }else if(k==='beaver')oval(0x372b28,-.458,.034,0,.283,.053,.122)
 else if(k==='cat')oval(c,-w,.416,0,.045,.249,.041,.36+.21*sin(t))
 else if(k==='horse'){
  oval(ink,-w,body-.294,.11*sin(t),.097,.57,.083,-.153)
 }
 for(const s of [-1,1]){
  oval(ink,X+r*.66,H+.18*r,Z+s*r*.68,r*.13,r*.13,r*.13)
  const ear=k==='bear'||k==='beaver'?oval:point
  ear(c,X-r*.23,H+r*.86,Z+s*.58*r,r*.38,r*.91,r*.32,.21)
  if(k==='goat')point(ink,X-.07,H+.24,Z+s*.08,.037,.348,.042,.48)
  for(const q of [-1,1]){
   const step=p+(s===1?PI:0)+(q===1?PI:0),swing=.37*sin(step)*moving
   const hip=q*w*.59,foot=l*.39*swing,leg=d*.59*s
   oval(c,hip+foot*.5,l*.821,leg,d*.37,l*.45,d*.43,swing*.49)
   oval(k==='dog'?cream:ink,hip+foot*1.47,l*.289,leg,d*.252,l*.29,d*.27,swing)
   oval(ink,hip+foot*2,l*.055+Math.max(0,cos(step))*.076*l*moving,leg,d*.33,l*.059,d*.31)
  }
 }
}
// Reuse Birch's markings in the city renderer, which uses +Z as forward.
export function dogKit(ball,end){
 return Array.from({length:5},(_,i)=>{
  const draw=(c,x,y,z,w,h,d)=>ball(z,y,x,d,h,w,c)
  pose({kind:'dog',variant:0,t:i*.17,phase:i*PI/2,moving:i===4?0:1,look:0},draw,draw)
  return end(0,0,0,0,false)
 })
}

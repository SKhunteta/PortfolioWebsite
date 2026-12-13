// Two ways from the foot of the lift to the far corner of Station Green.
// The same passenger counts drive the animated crowd and the ground wear.
const clamp=n=>Math.min(1,Math.max(0,n))
const level=x=>Math.floor(clamp(x)*6+.00001)
function flow(a){
 const {life,rail,stage,estates,minute,wet,transit,project}=a
 const night=minute<340||minute>1320
 const peak=minute>=390&&minute<560||minute>=975&&minute<1160
 const total=night?1:Math.min(7,(rail?3:1)+(peak?1:0)+(stage>=1?1:0)+(stage>=3?1:0)
   +(estates>=2?1:0)+(transit>0&&rail?1:0))
 let arcade=total===1?0:1
 if(wet>.32){
  if(life.dry)arcade=Math.ceil(total*(project===2?.68:.82))
  else if(stage>=1)arcade=Math.ceil(total*.38)
 }
 if(life.direct)arcade=total
 return {total,arcade,short:total-arcade}
}
export function pathTick(a){
 const {life,dt,project}=a
 if(!life||!dt||project===2)return
 const {short}=flow(a)
 // A pedestrian traverses the diagonal in about 25 seconds. Wet ground
 // scuffs more quickly. With traffic diverted, shoots reclaim the track.
 const old=clamp(life.paths||0)
 const rate=short?short*(a.wet>.32?.095:.062)/25:-1/135
 life.paths=clamp(old+rate*dt)
 if(level(old)!==level(life.paths))a.dirty=true
}
export function pathInfo(a){
 const {short,arcade}=flow(a)
 const wear=Math.round(clamp(a.life.paths||0)*100)
 const surface=a.project===2?'Paved shortcut':a.life.direct?(wear?'Grass recovering':'Grass restored'):'Shortcut'
 const label=a.project===2?surface:surface+' · '+wear+'% worn'
 return label+'. '+short+' across the green, '+arcade+' via the '+(a.life.dry?'covered arcade':'market')+'.'
}
export function sheltered(x,z){
 return x>=-36.7&&x<=-12.6&&z>=9.52&&z<=14.18||
        x>=-14.41&&x<=-12.6&&z>=6.75&&z<9.52
}
// A gentle curve misses the lamppost and joins the existing station paving.
function cut(u){
 return [-17.86-17.43*u,13.12+24.37*u+1.82*Math.sin(Math.PI*u)]
}
function route(u){
 const d=u*49.08
 if(d<3.42)return [-13.82,9.7+d]
 if(d<24.72)return [-13.82-(d-3.42),13.12]
 return [-35.12,13.12+d-24.72]
}
export function pathActors(a){
 const {total,short}=flow(a)
 for(let i=0;i<total;i++){
  const direct=i<short,point=direct?cut:route
  const speed=1.16+(i*7%5)*.047
  const phase=(a.t*speed/(direct?30.2:49.08)+.737*i+.17)%2
  const u=phase<1?phase:2-phase
  const [x,z]=point(u),[nx,nz]=point(u+.0005)
  const yaw=Math.atan2(nx-x,nz-z)+(phase<1?0:Math.PI)
  // Opposing pedestrians keep to opposite edges.
  a.walk(11+i,x+.235*Math.cos(yaw),z-.235*Math.sin(yaw),yaw,true,speed/1.19,.057)
 }
}
function arcade(a){
 const {box,flat,quad,white,steel,wood,paving,warm,block}=a
 const cedar=0xc68e56,patina=0x355753
 flat(-30.48,.032,12.43,12.59,3.42,white,5,paving,4,1)
 flat(-35.12,.024,25.58,1.76,23.2,0xcac1a9,5,paving,1,7)
 // Cedar cantilevers face the green. The clerestory pitches to a zinc gutter.
 box(-24.65,3.14,9.61,24.18,.19,.17,patina)
 box(-24.65,2.92,14.12,24.18,.17,.18,patina)
 box(-24.65,2.87,13.97,24.12,.074,.077,steel)
 for(let i=0;i<=6;i++){
  const x=-36.65+i*4
  box(x,1.46,10.9,.17,2.91,.17,cedar,0,wood)
  box(x,.19,10.9,.22,.38,.22,steel)
  block(x,10.9,.085,.085)
  box(x,2.88,12.32,.148,.18,3.72,cedar,0,wood)
  if(i===6)continue
  box(x+2,2.9,11.02,4,.25,2.91,patina)
  box(x+2,2.765,12.018,3.27,.043,.075,warm,1)
  for(let j=0;j<4;j++){
   const u=x+j
   quad([u,3.105,12.47],[u+1,3.105,12.47],[u+1,2.972,14.12],[u,2.972,14.12],0x7795a4,4)
   box(u,3.027,13.29,.043,.145,1.63,steel)
  }
  if(i%2===0){
   box(x+.147,1.43,10.9,.084,2.84,.085,patina)
   flat(x+.32,.063,11.03,.27,.54,steel)
  }
 }
 box(-13.51,3.02,8.15,1.83,.2,2.89,patina)
 box(-13.49,2.904,8.59,.058,.046,3.04,warm,1)
}
export function paths(a){
 const {life,project,quad,box,lamp,paving,concrete,white,flat}=a
 const paved=project===2,wear=level(life.paths||0)/6
 if(life.dry)arcade(a)
 // Quantized wear keeps geometry stable between infrequent rebuilds.
 if(!paved&&!wear){if(life.dry)a.end();return}
 const segments=32
 function edge(i,s,k){
  let u=i/segments,[x,z]=cut(u)
  let w=paved?1.04:.18+wear*.58+.055*Math.sin(i*11+s)+.054*Math.sin(i*2.8)
  let d=s*(w+k)
  return [x+.75*d,paved?.069:.011,z+.66*d]
 }
 for(let i=0;i<segments;i++){
  const u=i+1
  if(!paved&&(wear<.21&&i%4===2||wear<.42&&i%13===1))continue
  quad(edge(i,-1,0),edge(i,1,0),edge(u,1,0),edge(u,-1,0),
       paved?white:wear<.35?0x929251:wear<.7?0x9e7b4c:0xbe9569,
       paved?5:0,paved?paving:concrete,1,.5,1,0,i%2*.5)
  for(let s of [-1,1]){
   let k=paved?.096:.09+wear*.085
   quad(edge(i,s,0),edge(i,s,k),edge(u,s,k),edge(u,s,0),
        paved?0x948e7d:0x827a43,0,concrete)
  }
 }
 if(paved)for(let i=1;i<6;i++){
  let [x,z]=cut(i/6)
  lamp(x+1.31,z+1.24,3.34)
 }
 if(life.direct&&!paved)for(let u of [.18,.96]){
  let [x,z]=cut(u)
  for(let s of [-1,1])box(x+s*.62,.31,z+s*.56,.064,.65,.064,0xb8824c)
  for(let j=0;j<10;j++)flat(x+.72*Math.sin(j*4),.024,z+.52*Math.cos(j*4),.15,.11,0x717e39)
 }
 a.end()
}

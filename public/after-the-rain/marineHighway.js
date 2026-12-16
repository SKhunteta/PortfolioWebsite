import {correction} from './robotMotion.js'
// M/V Fireweed. The camera and ferry share one frame. The rolling shore,
// wake and wildlife translate aft so the player can walk during a crossing.
import {passageWatch,passageActors} from './sprucePassage.js'
import {walkBody,walkLegs} from './streetlife.js'

const {abs,cos,sin,PI,max,min,round,floor,hypot}=Math
const water=-5,ink=0x172f3d,green=0x125754,cream=0xf2e7ce,oak=0xb97944,
 light=0xffcf88,red=0xcd4d36,brass=0xe3ad58,white=0xf4f3ea
export const shipPlaces={
 'Observation deck':[0,-23,-.48],
 'Glacier Lounge':[0,-8,0],
 'Fireweed Café':[-1.7,-.8,-1.57],
 'Covered promenade':[7.9,9,0],
 'Overnight cabin':[2.18,11.19,1.01],
 'Vehicle deck':[0,30.5,PI]
}
// The central stair is the only connection between levels. Its landing
// spans the full beam of the ferry at both ends.
export function shipFloor(x,z){
 return -2.8*max(0,min(1,(z-22)/6))
}
export function shipBounds(x,z){
 return abs(x)>8.66||z< -25.64||z>44.62||z>21.72&&z<28.3&&abs(x)>1.42
}
export const shipCovered=(x,z)=>abs(x)<8.9&&z>=-18.8&&z<=19

const vehicles=[[-6,32,6],[-2.7,32,2],[2.7,32,7],[6,32,4],[-6,39,8],[-2.7,39,7],[6,39,6]]
const recliners=[-15,-12,-9]
export function drawShip(a,spruce=false){
 const {box,flat,pole,ball,facade,sign,table,block,end,wood,quad}=a
 const solid=(x,z,w,d)=>block(x,z,w/2,d/2)
 const plaque=(x,y,z,w,h,text,angle=0,bg='#123f43')=>facade(x,z,angle,()=>{
  box(0,y,-.04,w+.07,h+.07,.069,ink)
  sign(0,y,0,w,h,text,bg,'#ffedbb')
 })
 flat(0,water,0,4400,4400,0x2c5660,7)
 end().base=true
 // Hull, two working levels, deckhouse, sun shades and the wheelhouse.
 box(0,-4.45,9.5,18,3.1,71,green)
 box(0,-1.56,-2,18,2.94,48,cream)
 box(0,-.06,-2,18,.12,48,0x476768)
 box(0,-2.87,33.5,18,.14,23,0x454c50)
 // The software mirror is fixed at zero, so omit the underwater
 // hull from both reflection passes to keep sight lines open.
 end().base=true
 box(0,3.12,.1,18.25,.22,38,cream)
 box(0,3.28,.1,18.35,.12,38.1,green)
 box(0,4.47,-14,12,2.3,5,cream)
 box(0,4.83,-14,12.08,1.22,5.05,ink)
 box(0,5.7,-14,12.95,.26,5.7,green)
 for(let i=-5;i<=5;i++)box(i,4.83,-16.55,.069,1.29,.083,cream)
 box(0,8.04,-14,.17,4.54,.17,cream)
 box(0,9,-14,2.7,.09,.16,white)
 box(0,10.37,-14,.18,.19,.18,light,1)
 for(const k of [-1,1]){
  box(3.2*k,5,10,1.7,3.5,3,red)
  box(3.2*k,6.7,10,1.8,.65,3.08,ink)
  box(3.2*k,5.96,10,1.76,.23,3.02,cream)
  box(8.93*k,3.3,-18.88,.19,.19,.15,k===1?0x55ffbc:0xff5337,1)
  for(let z=-18;z<=18;z+=3){
   box(8.92*k,1.51,z,.09,3.03,.09,cream)
   box(k*7.72,2.96,z,.21,.08,.83,light,1)
  }
 }
 end()
 if(spruce){
  // Flared stem, bow stripe and side scuttles on the island boat.
  for(const side of [-1,1]){
   const stem=[side*9,0,-26],b=[0,0,-32],c=[0,-5.4,-29],d=[side*9,-5.4,-26]
   a.tri(stem,b,[0,0,-26],0x35565c)
   quad(stem,b,c,d,cream)
   quad([side*9,-3,-26.02],[0,-3,-30.39],c,d,green)
   box(side*9.02,-.46,-2,.08,.27,48,red)
   for(let i=-7;i<=7;i++){
    box(side*9.05,-1.56,i*2.86-2,.13,.81,1.39,ink)
    box(side*9.12,-1.56,i*2.86-2,.04,.58,1.14,i%4?0x477884:light,i%4?0:1)
   }
   for(let i=0;i<8;i++){
    const k=i/8
    box(side*9*(1-k),.46,-26-6*k,.05,.91,.05,cream)
   }
  }
  box(0,1,-32,.081,2,.081,cream)
  box(0,2.04,-32,.13,.12,.13,light,1)
  end()
 }
 // Teak-topped guardrails, running lights and lifebuoys.
 function rail(x,z,w,d,y=0){
  for(const h of [.33,.63,1.03])box(x,y+h,z,w,.062,d,h>1?oak:cream)
  const n=Math.ceil(max(w,d)/2)
  for(let i=0;i<=n;i++)box(x+w*(i/n-.5),y+.5,z+d*(i/n-.5),.061,1,.061,cream)
 }
 rail(0,-25.97,18,.07)
 rail(0,44.97,18,.07,-2.8)
 for(const k of [-1,1]){
  rail(k*8.96,-2,.06,48)
  rail(k*8.96,33.5,.06,23,-2.8)
  rail(5.32*k,21.97,7.26,.06)
  for(const z of [-21,-6,14]){
   // Four white bands around the rescue ring.
   for(let i=0;i<20;i++){
    const point=(j,r)=>[8.85*k,1.04+r*sin(j*PI/10),z+r*cos(j*PI/10)]
    quad(point(i,.24),point(i,.41),point(i+1,.41),point(i+1,.24),i%5===0?cream:0xf45e24,9)
   }
  }
  for(const z of [-24,20])box(k*8.95,1.16,z,.097,.23,.097,light,1)
 }
 end()
 // Through passage between lounge, café and staterooms. Keep window
 // openings clear on both long faces and the bow.
 flat(0,.012,-5,13,26,0x845838,9,wood,4,9)
 flat(0,.016,0,2.52,36,0x143f49,9)
 for(const k of [-1,1]){
  flat(1.19*k,.02,0,.046,36,brass,9)
  for(const [z,d] of [[-6,24],[13,10]]){
   box(6.5*k,.38,z,.13,.76,d,green)
   box(6.5*k,.8,z,.19,.085,d,oak)
   box(6.5*k,2.73,z,.12,.56,d,cream)
   for(let i=-d/2;i<=d/2;i+=2)box(6.5*k,1.6,z+i,.11,1.89,.089,cream)
   solid(6.5*k,z,.13,d)
  }
  box(4*k,.37,-18,5,.74,.12,green)
  box(4*k,.78,-18,5.14,.095,.21,oak)
  box(4*k,2.75,-18,5,.5,.14,cream)
  for(let i=0;i<=3;i++)box(k*(1.5+i*5/3),1.63,-18,.085,1.9,.11,cream)
  solid(4*k,-18,5,.13)
  for(let z=-16;z<18;z+=4)box(k*2,2.96,z,.11,.05,2.42,0xffe5bd,1)
  for(let z=-16;z<6;z+=4)box(k*5.16,2.91,z,.49,.13,.49,light,1)
 }
 plaque(0,2.58,-18.11,5.1,.56,(spruce?'M/V   KITTIWAKE':'M/V   FIREWEED')+'    •    GLACIER LOUNGE',PI)
 plaque(0,2.63,-17.77,4.76,.51,'BOW    •    OBSERVATION DECK')
 plaque(0,2.58,-6.7,4.41,.57,spruce?'KITTIWAKE CAFÉ    •    CABINS    ↑':'FIREWEED CAFÉ    •    CABINS    ↑',PI)
 plaque(0,2.57,-6.54,4.2,.54,'GLACIER LOUNGE    ↑')
 plaque(0,2.58,7.8,4.57,.53,'CABINS   1 – 4    •    CAR DECK    ↑',PI)
 plaque(0,2.56,18.07,5.1,.52,spruce?'KITTIWAKE    •    PASSENGER DECK':'FIREWEED    •    PASSENGER DECK')
 for(const z of [-6.62,7.81,18.05])for(const k of [-1,1])box(k*1.4,2.88,z,.04,.27,.038,ink)
 end()
 // Recliners face the sea. A wide middle aisle connects to the open bow.
 for(const k of [-1,1])for(const [i,z] of recliners.entries()){
  for(const x of [2.45,3.51,5.28]){
   const u=x*k
   box(u,.22,z,.66,.44,.58,ink)
   box(u,.458,z,.89,.17,.85,0x206569)
   box(u,.88,z+.34,.86,.93,.21,0x19575b)
   box(u,1.3,z+.205,.58,.22,.11,cream)
   for(const j of [-1,1])box(u+.455*j,.7,z,.087,.12,.8,oak)
   solid(u,z,1,.91)
   if(x===5.28&&i===1||x===3.51&&i===2&&k===1){
    // Rolled coat, pillow and patched travel blanket on a raised leg rest.
    box(u,.41,z-.69,.79,.14,.63,ink)
    ball(u,1.14,z-.03,.24,.31,.26,0xbc8562)
    ball(u,1.24,z+.028,.26,.17,.31,0x483535)
    box(u,1.16,z-.147,.23,.06,.035,ink)
    box(u,.728,z-.073,.58,.41,.46,0x764336)
    for(let j=0;j<6;j++)box(u,.644+j*.048,z-.95+j*.17,.71,.218,.183,[0x9c512b,0xd8a146,0x8d2c24][j%3],9)
    solid(u,z-.73,.79,.66)
   }
  }
 }
 end()
 // Food counter with a lit service window, soup pots, cups and a coffee urn.
 box(-3.36,.48,0,.93,.96,8.8,green)
 box(-3.36,1,0,1.06,.094,8.98,oak)
 solid(-3.36,0,1.06,8.98)
 box(-6,.71,0,.84,1.42,8,ink)
 solid(-6,0,.84,8)
 for(const z of [-2.9,-1.9,-.9]){
  pole(-3.25,1.17,z,.54,.25,0xabb2b4)
  pole(-3.25,1.31,z,.49,.02,z===-2.9?0xe5b05b:0xa64c25,9)
 }
 pole(-3.5,1.51,3,.57,.93,ink)
 pole(-3.5,1.91,3,.62,.09,brass)
 box(-3.19,1.38,3,.21,.07,.07,cream)
 for(let i=0;i<7;i++)pole(-3.2,1.17,.34+i*.25,.14,.25,cream,9)
 for(const [z,text] of [[-2.6,'BREAKFAST   •   OATS & BERRIES'],[0,'SOUP • LONGWATER SOURDOUGH'],[2.6,'SOUND COFFEE COMPANY • TEA']])
  plaque(-5.66,2.12,z,2.43,.59,text,PI/2)
 for(const z of [-4,-1,2,5]){
  table(4,z);solid(4,z,2.01,.98)
  pole(3.81,.84,z,.252,.112,cream)
  pole(3.81,.9,z,.227,.013,0xc67332,9)
 }
 end()
 // Four open cabins with bunk ladders, berth lights and a window over the sea.
 for(const k of [-1,1]){
  for(const z of [8,13,18]){
   box(4*k,1.51,z,5,3,.139,oak,0,wood)
   solid(4*k,z,5,.139)
  }
  for(const [i,z] of [10.5,15.5].entries()){
   for(const j of [-1,1]){
    box(1.5*k,1.51,z+j*1.62,.13,3,1.77,oak,0,wood)
    solid(1.5*k,z+j*1.62,.13,1.77)
   }
   plaque(1.415*k,1.74,z-1.41,.64,.32,'0'+(2*i+(k>0?2:1)),-k*PI/2)
   for(const h of [.42,1.73]){
    box(k*4.5,h,z-1.74,2.58,.16,1.28,ink)
    box(k*4.5,h+.17,z-1.74,2.5,.19,1.24,cream)
    box(k*4.19,h+.27,z-1.74,1.87,.098,1.26,k===1?0x965340:0x225260,9)
    box(k*5.42,h+.3,z-1.74,.51,.16,.81,white)
    box(k*5.84,h+.54,z-2.36,.27,.091,.072,light,1)
   }
   for(const x of [3.31,3.87])box(x*k,1.08,z-1.04,.06,2.16,.058,brass)
   for(let j=1;j<=5;j++)box(k*3.59,.34*j,z-1.04,.56,.053,.058,brass)
   solid(4.5*k,z-1.69,2.65,1.56)
   box(5.9*k,.72,z+1.4,1,.09,1.92,oak)
   box(5.9*k,.35,z+1.4,.083,.72,.097,ink)
   pole(5.82*k,.85,z+1.43,.14,.17,cream)
   solid(5.9*k,z+1.4,1,1.92)
  }
  end()
 }
 // Stairs are rendered with treads and traversed as a smooth gradient.
 for(let i=0;i<18;i++){
  const z=22+(i+.5)/3,y=shipFloor(0,z)
  box(0,y-.12,z,3.4,.24,.334,cream)
  box(0,y+.007,z+.138,3.4,.024,.052,brass)
  for(const k of [-1,1]){
   if(i%2===0)box(1.65*k,y+.49,z,.052,1,.052,cream)
   box(1.65*k,y+1,z,.077,.13,.37,oak)
  }
 }
 for(const k of [-1,1])for(const z of [29,36,43]){
  box(8.93*k,-.87,z,.13,3.86,.13,cream)
  box(8.58*k,1,z,.86,.13,.17,ink)
  box(8.36*k,.88,z,.42,.13,.17,light,1)
 }
 for(const x of [-7.7,-4.35,-1.05,1.05,4.35,7.7])flat(x,-2.78,36,.09,15,brass)
 for(const [x,z] of vehicles)solid(x,z,2.16,5.25)
 for(const z of [38,40.3]){
  box(2.72,-1.89,z,2.03,1.83,2.17,oak,0,wood)
  for(const x of [2.01,3.43])box(x,-1.88,z,.087,1.884,2.19,ink)
  plaque(2.72,-1.59,z-1.14,1.18,.38,'COLD FREIGHT',PI)
  solid(2.72,z,2.09,2.2)
 }
 end()
}

// Each side scrolls at the same speed. Mismatched gaps in the archipelago
// create passing headlands, open sounds and occasional narrow channels.
export function shipKit({tri,quad,box,end}){
 const finish=()=>end(0,0,0,0,false)
 const hills=[]
 for(let i=0;i<4;i++){
  const peak=[73,137,59,98][i],ice=i===1
  const point=(j,h)=>{
   const u=j/32,f=sin(PI*u),rough=sin(j*1.38+i)*.07+cos(j*.71)*.11
   return [h*(64+rough*23)-f*(18+rough*16),-2+h*(peak*f*(.86+rough)+7),u*267-134]
  }
  for(let j=0;j<32;j++){
   for(const [lo,hi,c] of [[0,.11,0x48525a],[.11,.53,ice?0x76a5bc:0x244842],[.53,.78,ice?0xb5e0e6:0x435861],[.78,1,0xdce8ef]]){
    quad(point(j,lo),point(j+1,lo),point(j+1,hi),point(j,hi),c,0,0,1,1,.81+.17*cos(j*1.36))
   }
   if(ice&&j>=6&&j<26){
    const [x,,z]=point(j,0)
    const h=15+6*sin(j*9)
    const toe=[x-5,-.2,z-4.38],near=[x-3,h,z-4.3],top=[x-2,h+3,z+4.3]
    quad(toe.slice(),near.slice(),top.slice(),[x-3,-.2,z+4.3],j%3===0?0x83c4d3:0xbde8f4)
    quad(near.slice(),[x+14,h+9,z-4.3],[x+14,h+14,z+4.3],top.slice(),0xeefcfe)
    tri(toe,near,[x+9,3,z-5],0x549abc)
    continue
   }
   for(let n=0;n<4;n++){
    const [x,,z]=point(j+n*.25,0),h=10+4*sin(j*51+n)
    tri([x-1,-2,z-h*.22],[x-1,h,z],[x-1,-2,z+h*.22],n%2?0x164032:0x2b4537)
    const [u,y]=point(j+n*.25,.22)
    tri([u-2,y-5,z-h*.23],[u-3,y+h,z],[u-2,y-5,z+h*.23],n%2?0x1c4636:0x285141)
   }
  }
  // A sloping back and two end caps prevent the islands turning
  // into sheets when seen from a rail as we round a headland.
  for(let j=0;j<32;j++){
   const a=point(j,1),b=point(j+1,1)
   quad(a,b,[126,-1,b[2]+17],[126,-1,a[2]-17],0x305249)
  }
  for(const j of [0,32]){
   for(const [lo,hi] of [[0,.53],[.53,1]])tri(point(j,lo),point(j,hi),[126,-2,j?150:-150],0x305249)
  }
  if(i===0){
   // Sentinel light on a distant reef.
   box(-32,0,17,8,4,9,0x40565a)
   box(-32,9,17,3,14,3,cream)
   box(-32,14,17,3.07,2.2,3.07,red)
   box(-32,17,17,2.4,2,2.4,light,1)
   box(-32,18,17,4,.4,4,ink)
  }else if(i===2){
   // Abandoned cannery and rotting pilings.
   for(let j=-4;j<5;j++)box(-29,1.09,j*4,.46,4,.44,oak)
   box(-29,3,0,13,.41,34,0x584731)
   box(-27,6,0,8,6,24,0x833b30)
   for(let j=-3;j<=3;j++)box(-31.05,6,j*3, .16,2.2,1.8,ink)
   box(-27,9,0,9,.6,25,0x424749)
   box(-27,12,10,1.63,13,1.45,0x73382f)
  }
  hills.push(finish())
 }
 for(let i=0;i<88;i++){
  const z=i*.45-20,x=.87*sin(i*77),w=.45+.39*cos(i*21)
  tri([x,0,z],[x+w,.11,z+1.9],[x+.19,.21,z+1],0xb7d7d9)
 }
 return {hills,foam:finish()}
}

function coast({actors,push,t}){
 const {hills,foam}=actors.longwaterShip
 for(const side of [-1,1]){
  for(let j=-3;j<=3;j++){
   const distance=t*6+side*76,i=floor(distance/273)+j
   const n=((side*i%4)+4)%4
   push(hills[n],side*(119+33*cos(i*4)),water,distance-273*i,side<0?PI:0)
  }
  for(let j=0;j<5;j++){
   const z=(t*8+j*40)%200
   push(foam,side*(9.47+z*.063),water+.06,z-7,.051*side)
  }
 }
 // A humpback rises off the port bow before the ferry overtakes it.
 const u=t%36,breach=floor(t/36)%3===1
 if(u>=8)return
 const a=2.56,phase=breach?(u-1.8)/3.6:u/8
 if(phase<0||phase>1)return
 const s=max(0,min(1,(u-5.1)/2.9))
 const y=breach?1.8-4.905*((u-3.6)*.79)**2:-.46-3*max(0,1-u/1.6)**2-7*s*s
 const x=-32+u,z=-64+u*4.4
 push((breach?actors.watch.breach:actors.watch.dive)[round(40*phase)],x,water+y,z,a)
 const splash=u-(breach?4.26:6.62)
 if(splash>0&&splash<1.95)push(actors.ocean.foam[floor(splash*8)],x-splash,water+.05,z+1.6*splash,a)
}

export function shipActors(a,s){
 const {actors,push,t,pos}=a
 const view=s&&passageWatch(s)
 if(view)passageActors(a,view)
 else coast(a)
 for(const [x,z,i] of vehicles)push(actors.cars[i],x,-2.8,z,PI)
 const person=(i,x,z,angle,walk=false)=>{
  const d=hypot(pos.x-x,pos.z-z)
  if(d<.5||d>47)return
  const p=actors.people[i],y=shipFloor(x,z)
  walkBody(p,d<18,push,x,y,z,angle,shipCovered(x,z)?1:0)
  walkLegs(p,d<18,push,x,y,z,angle,t*5.6+i,walk)
 }
 person(6,-4.8,-.4,PI/2)
 person(24,-2.25,2.67,-PI/2)
 person(3,-5.1,-24.9,PI+.17*sin(t))
 person(8,6.6,-23.7,2.38)
 person(11,7.66,6,PI/2)
 person(19,-7.28,40,PI)
 for(const [x,z] of [[-3.51,-15],[5.28,-15],[-2.45,-12],[2.45,-9]])
  push(actors.seated,x,.56,z,PI)
 for(const [x,z] of [[3.25,-4],[4.75,-4],[4.75,2],[3.25,5]])
  push(actors.seated,x,.53,z,x<4?PI/2:-PI/2)
 // An owner and dog stop at the covered starboard rail.
 const dog=actors.residents.dogs[0]
 push(dog.body,7.73,0,5.16,PI/2)
 push(dog.head,8.027,0,5.16,PI/2+.43*sin(t*1.52))
 push(dog.tail,7.437,0,5.16,PI/2+.4*sin(t*7))
 for(const x of [-1,1])for(const z of [-1,1])
  push(dog.limbs[3],7.73+x*.225,0,5.16+z*.093,PI/2)
 // Walk the outside lane, pausing to turn before each return.
 const u=t%71,b=min(1,max(0,(u-34)/1.5)),c=min(1,max(0,(u-69.5)/1.5))
 person(14,-7.57,-17+min(34,u)-min(34,max(0,u-35.5)),PI*(b+c),u<34||u>35.5&&u<69.5)
 const p=[.51*sin(t*.32),1.45+correction(t)+.085*sin(t*2),-3+17.6*sin(t*.097),.71*sin(.91*t)+PI*(1-Math.tanh(8*cos(t*.097)))/2]
 push(actors.pip,...p)
 push(actors.eyes[t%4<.13?'blink':'curious'],...p)
}

import {garage} from './garages.js'
import {deckSpaces,extraBays} from './parking.js'
import {modelOf} from './ownership.js'

// Bay numbers match the register, including the separate visitor range.
// North Basin is Alderton's existing off-map public parking inventory.
export function garageLevels(p,basin=false){
 const levels=[]
 function add(label,first,count,visitor=false){levels.push({label,first,count,visitor})}
 if(basin||deckSpaces(p)){
  const rows=basin?4:3,width=basin?7:6
  for(let i=0;i<rows;i++)add('Deck '+(i+1),1+i*width,width)
  add(basin?'Visitors':'Visitor roof',1+rows*width,6,true)
 }else if(p?.style<4){
  const base=garage(p).spaces
  for(let i=0;i<base;i+=4)add(p.garage===1?'Ground':'B'+(1+i/4),1+i,Math.min(4,base-i))
  for(let i=0;i<extraBays(p);i+=4)add('Annex '+(1+i/4),base+i+1,Math.min(4,p.extraBays-i))
 }
 return levels
}

// While touring, the game clock is paused. A reservation is not evidence
// the car is home. Place only parked vehicles at their present destination.
export function parkedBays(flow,index){
 const parked=new Map()
 if(flow)for(const car of flow.parked){
  const place=flow.visitors.get(car.id)??car
  if(place.site===index)parked.set(place.bay,car)
 }
 return parked
}

export function garageRoom(level,number,parked,site){
 const {first,count,visitor,label}=level
 const {x=0,z=0,a=0}=site??{},c=Math.cos(a),s=Math.sin(a)
 const y=site?.base!=null?site.base+3.05*number:.15
 const roof=visitor&&!!site,columns=site?6:Math.max(count,4)
 const pitch=site?16/6:2.85,X=columns*pitch/2+.22
 const world=(u,v)=>[x+c*u+s*v,z+c*v-s*u]
 const center=i=>(i-(columns-1)/2)*pitch
 const cars=[],blocks=[]
 for(let i=0;i<count;i++){
  const bay=first+i,car=parked.get(bay)
  if(!car)continue
  const u=center(i),[cx,cz]=world(u,-3),{width,length}=modelOf(car)
  cars.push({car,bay,x:cx,z:cz})
  blocks.push([u,-3,width/2,length/2])
 }
 // Keep the walking aisle continuous even on a full floor.
 for(let i=0;i<=columns;i+=2)blocks.push([center(i)-pitch/2,.07,.14,.14])
 function step(pos,dx,dz){
  let u=c*(pos.x-x)-s*(pos.z-z),v=s*(pos.x-x)+c*(pos.z-z)
  const clear=(u,v)=>Math.abs(u)<X-.39&&v> -5.48&&v<5.35&&
   !blocks.some(([l,t,w,d])=>Math.abs(l-u)<w+.22&&Math.abs(t-v)<d+.22)
  const U=u+c*dx-s*dz,V=v+s*dx+c*dz
  if(clear(U,v))u=U
  if(clear(u,V))v=V
  ;[pos.x,pos.z]=world(u,v)
 }
 function draw({facade,box,flat,sign,concrete,end}){
  const trim=visitor?0x276980:[0x29665f,0x355e80,0x984c38,0x61567b][number%4]
  const cream=0xf6e5bf,amber=0xffba4c,steel=0x344349
  const B=(u,h,v,w,H,d,color,m=9,t=0)=>box(u,y+h,v,w,H,d,color,m,t)
  const stripe=(u,v,w,d,color)=>flat(u,y+.012,v,w,d,color,9)
  facade(x,z,a,()=>{
   B(0,-.09,0,X*2,.18,12,0x899196,9,concrete)
   if(!roof){
    B(0,3.03,0,X*2,.18,12,0xc9c9c3,9,concrete)
    for(const v of [-4.4,.12,4.95]){
     B(0,2.83,v,X*2,.24,.32,0xa4aaa6)
     for(let i=0;i<columns;i+=2){
      const u=center(i)+pitch/2
      B(u,2.67,v,2.38,.1,.24,steel)
      B(u,2.6,v,2.18,.045,.18,0xffefc7,1)
     }
    }
    for(let i=0;i<3;i++)B(0,2.75,2.12+i*.16,X*2,.08,.08,i?steel:0xbb5038)
   }
   for(const k of [-1,1]){
    const height=site?1.05:3
    B(k*X,height/2,0,.18,height,12,0xbec1ba,9,concrete)
    B(k*X,height-.2,0,.21,.22,12,trim)
    B(0,height/2,k*5.95,2*X,height,.16,0xbec1ba,9,concrete)
    B(0,.72,k*5.95,2*X,.23,.2,trim)
    stripe(k*(X-.21),2.88,.09,5.6,amber)
   }
   // A marked pedestrian strip leads to the lift opposite the parked cars.
   flat(0,y+.006,4.84,X*2-.58,1.27,trim,9)
   for(let i=-3;i<=3;i++)stripe(i*.39,4.84,.19,1.2,cream)
   for(let i=0;i<columns;i++)stripe(center(i),2.28,1.18,.075,cream)
   for(let i=0;i<=columns;i++){
    const u=center(i)-pitch/2
    stripe(u,-2.97,.083,5.65,cream)
    if(i%2===0){
     B(u,roof?.55:1.39,.07,.28,roof?1.1:2.78,.28,trim)
     for(let k=0;k<3;k++)B(u,.35+k*.26,.07,.295,.12,.295,amber)
    }
    if(i>=count)continue
    const l=center(i),bay=first+i
    B(l,.085,-5.65,1.59,.17,.16,amber)
    if(site&&!roof)B(l,2.73,-5.82,.065,.45,.065,steel)
    B(l,roof?.78:2.29,-5.82,2.19,.5,.12,trim)
    sign(l,y+(roof?.78:2.29),-5.74,2.1,.43,(visitor?'VISITOR  ':'BAY  ')+String(bay).padStart(2,'0'),'#203d43')
    if(parked.has(bay))flat(l,y+.006,-3,2.18,5.18,0x394144,9)
   }
  })
  facade(x,z,a+Math.PI,()=>{
   B(0,1.47,-5.99,3.5,2.94,.42,steel)
   for(const k of [-1,1])B(.65*k,1.14,-5.73,1.26,2.28,.12,0x879799)
   B(1.53,1.2,-5.72,.16,.32,.12,amber,1)
   sign(0,y+2.58,-5.73,3.24,.53,label.toUpperCase()+'   /   LIFT','#1b4a50')
  })
  return end()
 }
 return {world,step,draw,cars,y,a,X,roof,enclosed:!site}
}

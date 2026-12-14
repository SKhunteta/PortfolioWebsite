import {walkGrid} from './residentPaths.js'

const {hypot,atan2,sin,cos,PI,min,max}=Math
const distance=(a,b)=>hypot(b.x-a.x,b.z-a.z)
const station=[[-7,13],[-14,13],[-35,13],[-35,38],[-7,38]]
// Ordered street addresses, in district metres. Keep the meandering stretches
// of sidewalk even when the shortest path between landmarks crosses a road.
export const circuits={
 0:[
  ['Salt Market & the waterfront',[[-7,14],[-7,-6],[-16,-6],[-16,-15],[-16,-44],[-60,-44],[-60,-16],[-60,17],[-60,44],[-7,44]]],
  ['Bookshops & the Exchange',[[8,16],[8,-33],[8,-44],[8,-94],[46,-94],[46,-65],[46,-6],[46,15],[46,44],[8,44]]],
  ['North Basin alleys',[[-16,-25],[-36,-25],[-36,-144],[32,-144],[32,-108],[29,-100],[29,-25],[8,-25]]],
  ['Eastbank & the south gardens',[[155,25],[196,25],[196,77],[165,77],[165,93],[119,93],[119,50],[129,50],[129,25]]]
 ],
 2:[
  ['Station Green & the bakery',station],
  ['Mill Lane & the berry fields',[[7,12],[10,9],[26,0],[26,-15],[65,-15],[65,-28],[75,-28],[75,23],[29,23],[7,23]]]
 ],
 3:[
  ['Creamery & Station Green',[...station,[7,38],[10,9],[7,13]]],
  ['Wild Pear & Willow Lane',[[7,14],[17,34],[24,50],[24,83],[7,83],[-7,83],[-7,38],[-7,14]]]
 ],
 4:[
  ['Red Bridge & Sluice Mill',[[7,12],[30,12],[51,12],[60,12],[51,12],[51,51],[30,51],[30,12],[18,-2],[7,-2]]],
  ['Glacier lodge & river walk',[[30,12],[30,-61],[30,-74],[7,-74],[7,-15],[18,-2],[30,-2]]]
 ],
 5:[
  ['Salt Gardens & the greenhouses',[[7,14],[13,14],[48,14],[48,32],[7,32],[-7,32],[-7,13]]],
  ['Ferry & Grain Exchange',[[-7,13],[-35,13],[-66,13],[-66,-21],[-96,-21],[-66,-21],[-66,-35],[-50,-35],[-21,-35],[-7,-35]]]
 ],
 6:[
  ['Cannery & fishing pier',[[-41,0],[-41,15],[-41,46],[-64,46],[-41,46],[-34,46],[-34,33],[-36,15],[-36,0]]],
  ['Drift Coffee & Cannery Light',[[-36,0],[-36,-14],[-36,-44],[-41,-63],[-41,-44],[-58,-44],[-41,-44],[-41,0]]]
 ],
 7:[
  ['Spruce Books & Lantern Walk',[[-41,0],[-41,-14],[-36,-14],[-36,-44],[8,-44],[8,0],[-36,0]]],
  ['Narrows Supply & the light',[[-36,0],[-36,15],[-36,46],[-41,63],[-41,46],[-64,46],[-41,46],[-41,0]]]
 ]
}

export function walkingLoop(stops,blocked,edits,walls){
 const grid=walkGrid(blocked,edits,walls)
 const path=[]
 let length=0
 for(let i=0;i<stops.length;i++){
  const [x,z]=stops[i],[u,v]=stops[(i+1)%stops.length]
  const leg=grid.route({x,z},{x:u,z:v})
  // A disconnected leg returns only its origin. Never skip across a gap.
  if(!leg.length)return null
  if(leg.length===1){
   const end=grid({x:u,z:v})
   if(!end||distance(leg[0],end))return null
  }
  for(const point of leg){
   const step=path.length?distance(path.at(-1),point):0
   if(path.length&&!step)continue
   length+=step
   path.push({x:point.x,z:point.z,at:length})
  }
 }
 if(length<5||distance(path[0],path.at(-1)))return null
 function at(metres){
  const d=metres%length
  const i=path.findIndex(p=>p.at>d),a=path[i-1],b=path[i]
  const u=(d-a.at)/(b.at-a.at)
  return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u}
 }
 function heading(metres){
  const a=at(metres),b=at(metres+2.6)
  return atan2(b.x-a.x,a.z-b.z)
 }
 return {at,heading,length}
}

// Find a clear line of sight along a pavement or across a square. Prefer
// the direction of the local field walk, but allow for new construction.
function streetAngle(target,blocked){
 const {x,z,yaw=0}=target
 for(const offset of [0,.38,-.38,PI/2,-PI/2,PI]){
  const a=yaw+offset
  let d=0
  while(d<=15&&!blocked(x-d*sin(a),z+d*cos(a)))d+=.25
  if(d>15)return a
 }
}

// Alternate street details and skyline passes. The caller refreshes the
// candidate list on every cut so a newly completed building can appear.
export function reel(random=Math.random){
 let previous=[],shot=0
 return function next(streets,sites){
  const close=shot%2===0
  const builds=sites.filter(p=>p.built)
  const pool=close?streets:shot%4===1&&builds.length?builds:sites.length?sites:streets
  const fresh=p=>previous.every(q=>distance(p,q)>13)
  let list=pool.filter(fresh)
  if(!list.length&&!close)list=sites.filter(fresh)
  if(!list.length)list=streets.filter(fresh)
  if(!list.length)list=pool
  const spot=list[Math.floor(random()*list.length)]
  previous=[spot,...previous.slice(0,3)]
  const outward=shot%4===1||shot%4===2
  shot++
  const angle=(spot.yaw??random()*2*PI)+(random()-.5)*.65
  return {spot,close,angle,outward,sites}
 }
}

// Pick the lowest clear approach once per shot. Check the whole arc with a
// margin between samples, so the camera won't bob as it passes a tower.
function aerialPlan(shot,portrait){
 const h=shot.spot.height||6
 const near=max(15,h*.64)*portrait,far=48*portrait
 const base=h*.56+20*portrait,rise=59*portrait
 let best
 for(const turn of [0,PI/2,-PI/2,PI]){
  const angle=shot.angle+turn
  let lift=0
  for(let i=0;i<=80;i++){
   const progress=i/80
   const u=ease(shot.outward?progress:1-progress)
   const yaw=angle+.56*(progress-.5)
   const d=near+u*far
   const x=shot.spot.x-d*sin(yaw),z=shot.spot.z+d*cos(yaw)
   for(const site of shot.sites){
    if(Math.abs(x-site.x)<site.halfX+4&&Math.abs(z-site.z)<site.halfZ+4)
     lift=max(lift,site.height+5-(base+u*rise))
   }
  }
  if(!best||lift<best.lift)best={angle,lift,portrait,near,far,base,rise,h}
  if(!lift)break
 }
 return best
}
const ease=t=>t*t*(3-2*t)
export function frameShot(shot,progress,portrait,blocked){
 const {spot,close,outward}=shot
 const u=ease(outward?progress:1-progress)
 if(close&&shot.street===undefined)shot.street=streetAngle(spot,blocked)??null
 if(shot.street!=null){
  const d=5+10*u,y=2.1+3.9*u
  return {x:spot.x-d*sin(shot.street),z:spot.z+d*cos(shot.street),y,
   yaw:shot.street,pitch:atan2(1.4-y,d)}
 }
 if(shot.plan?.portrait!==portrait)shot.plan=aerialPlan(shot,portrait)
 const {angle,lift,near,far,base,rise,h}=shot.plan
 const yaw=angle+.56*(progress-.5)
 const d=near+u*far,y=base+u*rise+lift
 return {x:spot.x-d*sin(yaw),z:spot.z+d*cos(yaw),y,yaw,pitch:atan2(h*.39-y,d)}
}

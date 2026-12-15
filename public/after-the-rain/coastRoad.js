// Route 1 runs south from Alderton. Blocks are numbered from the Quay
// regardless of the traveller's direction. Each has four addresses per side.
export const length=3072,span=96,first=192,blocks=28
export const connects=(a,b)=>a===0&&b===5||a===5&&b===0
const {abs,min,max,floor,sin,cos}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
export const center=s=>ease((s-192)/280)*ease((length-192-s)/280)*(21*sin(s/181)+6*cos(s/87))
export const frame=(town,x,s)=>town?[-x,12+length-s]:[x,12+s]
export const laneBlend=s=>ease((s-144)/48)*ease((length-144-s)/48)
export const blockAt=s=>clamp(floor((s-first)/span),0,blocks-1)
export const district=s=>s<first?'Alderton Quay':s>=length-first?'Port Ellis':
 ['South Reach','Heron Bluffs','Saltgrass Bay','Ellis Fields'][floor(blockAt(s)/7)]
export function sections(s){
 const result=[]
 for(let i=max(0,floor(s/span)-6);i<=min(length/span-1,floor(s/span)+6);i++){
  const d=abs(s-(i+.5)*span)-span/2
  for(const [layer,range] of [560,285,117].entries())
   if(d<=range)result.push({key:i*3+layer,i,layer})
 }
 return result
}

// Civic dollars in thousands. As with station quarters, residents belong
// to background cohorts in the nearest town, not the editable lease book.
export const plans=[
 {name:'Restore meadow',cost:4,people:0,jobs:0},
 {name:'Porch houses',cost:12,people:6,jobs:0},
 {name:'Row houses',cost:21,people:16,jobs:0},
 {name:'Roadside shops',cost:23,people:0,jobs:14},
 {name:'Flats above shops',cost:46,people:42,jobs:9},
 {name:'Apartment tower',cost:96,people:120,jobs:4},
 {name:'Office tower',cost:88,people:0,jobs:94}
]
export const restoreCoast=a=>Array.from({length:blocks*8},(_,i)=>
 Array.isArray(a)&&Number.isInteger(a[i])&&plans[a[i]]?a[i]:0)
export function frontage(r,d){
 let sites=0,people=0,jobs=0,gaps=0
 if(d!==undefined&&d!==0&&d!==5)return {sites,people,jobs,gaps}
 const lots=r?.coast
 for(let i=d===5?blocks*4:0;i<(d===0?blocks*4:blocks*8);i++){
  if(i%2===0&&!lots?.[i]&&!lots?.[i+1])gaps++
  const p=plans[lots?.[i]]
  if(!p||!lots[i])continue
  sites++;people+=p.people;jobs+=p.jobs
 }
 return {sites,people,jobs,gaps}
}
export function proposal(r,{block,side,lot,scope,kind}){
 if(![block,side,lot,scope,kind].every(Number.isInteger)||block<0||block>=blocks||
    side<0||side>2||lot<0||lot>3||scope<0||scope>3||!plans[kind])return
 const ids=[],start=scope===3?0:block*8,end=scope===3?blocks*8:min(blocks*8,start+(scope===2?32:8))
 let cost=0,people=0,jobs=0
 for(let i=start;i<end;i++){
  if(side!==2&&side!==i%2||!scope&&floor(i%8/2)!==lot)continue
  const old=r.coast[i]
  // Bulk work only fills vacant sites. Redevelopment is address by address.
  if(old===kind||scope&&(old||!kind))continue
  ids.push(i);cost+=plans[kind].cost+(old&&kind?4:0)
  people+=plans[kind].people-plans[old].people
  jobs+=plans[kind].jobs-plans[old].jobs
 }
 return {ids,cost,people,jobs}
}
export function develop(state,selection){
 const q=proposal(state.region,selection)
 if(!q?.ids.length||!(state.cash>=q.cost))return
 state.cash-=q.cost
 for(const i of q.ids)state.region.coast[i]=selection.kind
 return q
}

// Control the car in road coordinates. The road provides steering assist
// through curves. The driver controls speed, braking and lateral placement.
export function drive(j,dt,throttle,steer){
 const dir=j.to?1:-1,wide=j.road?.open?laneBlend(j.s):0
 const limit=16/((j.road?.factor??1)*j.delay)
 if(abs(throttle)>.08)j.auto=false
 const target=j.auto?limit:clamp(throttle)*limit
 const brake=throttle<-.08?10:j.auto?4:2.8
 j.speed=clamp(j.speed+clamp(target-j.speed,-brake*dt,4*dt),0,limit)
 j.s=clamp(j.s+dir*j.speed*dt,0,length)
 const reach=3.72+1.15*wide
 j.offset=-dir*clamp(-dir*j.offset+steer*dt*min(j.speed*.55,3.8),1.42,reach)
}

// Pause the lane behind a pedestrian, keeping the spacing between cars.
// A separate clock per lane lets the other lanes continue past them.
export function trafficPosition(j,i,dir,outer,time){
 const lanes=j.lanes??=new Map()
 const key=outer?dir*2:dir
 let lane=lanes.get(key)
 if(!lane){
  lane={time,travel:time*(outer?16:12)}
  lanes.set(key,lane)
 }
 if(lane.time!==time){
  const speed=outer?16:12
  let step=(time-lane.time)*speed
  const x=outer?4.57:j.road?.open?2.52-.82*laneBlend(j.s):2.52
  if(j.walk&&abs(j.offset+dir*x)<1.65){
   const spacing=length/9
   const distance=((j.s*dir-lane.travel-(dir>0?spacing/2:0))%spacing+spacing)%spacing
   step=min(step,max(0,distance-6))
  }
  lane.travel+=step
  lane.time=time
 }
 return ((i*length/18+dir*lane.travel)%length+length)%length
}

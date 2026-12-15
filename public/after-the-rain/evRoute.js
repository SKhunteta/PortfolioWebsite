// Regional EVs stay on Main Street or the West Fork bridge. Work in road
// coordinates: distance along +Z (westbound: -X), offset into our lane.
import {modelOf} from './ownership.js'
import {pipCar} from './vehicles.js'
const car=modelOf(pipCar),half=car.width/2+.12,nose=car.length/2+.18
const {min,max,abs}=Math
const pickupDistance=22
export const stationSeam=town=>town?132:72

// A district's walking walls cover buildings but omit many street trees,
// posts and planters. Check the actual ground-level triangles as well, once
// per leg, including cached meshes and rotated or player-built scenery.
export function roadside({world,walls,mem},west,dir,river){
 const obstacles=[]
 function add(x0,z0,x1,z1){
  const l=west?57-z1:-x1,r=west?57-z0:-x0
  const low=dir>0?l:-r,high=dir>0?r:-l
  if(high<0||low>5)return
  obstacles.push([west?-x1:z0,west?-x0:z1,low,high])
 }
 for(const [x,z,w,d] of walls)add(x-w,z-d,x+w,z+d)
 for(const o of world){
  if((river&&o.approach)||abs(west?o.cz-57:o.cx)>o.rad+5)continue
  const a=new Float32Array(mem,o.p,o.n*20)
  for(let i=0;i<a.length;i+=20){
   if(max(a[i+1],a[i+6],a[i+11])<.18||min(a[i+1],a[i+6],a[i+11])>car.height+.35)continue
   const x=a[i],u=a[i+5],v=a[i+10],z=a[i+2],b=a[i+7],c=a[i+12]
   add(min(x,u,v),min(z,b,c),max(x,u,v),max(z,b,c))
  }
 }
 return obstacles
}
function ease(t){
 t=max(0,min(1,t))
 return t*t*(3-2*t)
}
function laneAt(route,s){
 const {lane,pull,stop,wide,river}=route
 if(river&&s>42)return lane+(2.6-lane)*ease((s-42)/24)
 if(wide&&s>150)return lane+(1.65-lane)*ease((s-150)/32)
 return lane+pull*ease(1-abs(s-stop)/14)
}
// Expand each obstacle by the bumpers, then check the whole range of lane
// offsets swept across it. The only interior extremum is the curb stop.
// Allow for the slight yaw as the car pulls in and merges back out.
function clear(route,obstacles){
 const {start,end,stop}=route
 for(const [a,b,l,r] of obstacles){
  const lo=max(start,a-nose),hi=min(end,b+nose)
  if(lo>hi)continue
  const u=laneAt(route,lo),v=laneAt(route,hi)
  const outer=max(u,v,lo<=stop&&stop<=hi?laneAt(route,stop):0)
  const turning=route.pull&&lo<stop+15&&hi>stop-15||
   route.wide&&lo<183&&hi>149||route.river&&lo<67&&hi>41
  const margin=half+(turning?.19:0)
  if(l<=outer+margin&&r>=min(u,v)-margin)return false
 }
 return true
}
function* stops(stop,dir,fixed){
 if(fixed){yield stop;return}
 // Try the nearest Quay curb on either side of the request. Leave the
 // bumper beyond the crosswalk and room to merge before the portal.
 for(let d=0;d<=36;d++){
  for(const at of d?[stop+dir*d,stop-dir*d]:[stop]){
   if(at< -88||at>(dir>0?18:41))continue
   if(abs(at-50*Math.round(at/50))>=11)yield at
  }
 }
}
export function planEV({town,dir,west=false,river=false,wide=false,stop,exit,arrival=false,width=5},obstacles){
 // Town cars pull away for another 38.4 m after dropping the player off.
 const reach=arrival?(town&&!west?39:0):pickupDistance
 const fixed=town||river||west||arrival
 for(const at of stops(stop,dir,fixed)){
  for(const distance of !arrival&&fixed?[reach,12,6]:[reach]){
   const approach=at-dir*distance
   const route={stop:at,dir,west,wide:wide&&!west,river,approach,start:min(approach,exit),end:max(approach,exit)}
   for(const lane of west?[2.75,2.4,2,1.65]:[2.6,2.3,2,1.65]){
    route.lane=lane
    const pull=west||arrival?0:max(0,min(.7,width-half-.25-lane))
    for(const offset of pull?[pull,0]:[0]){
     route.pull=offset
     if(clear(route,obstacles))return route
    }
   }
  }
 }
 return null
}
export function evPose(route,s){
 const {west,dir}=route,offset=laneAt(route,s)
 const turn=Math.atan2(laneAt(route,s-.5)-laneAt(route,s+.5),1)
 return west?{x:-s,z:57-dir*offset,a:-dir*Math.PI/2+turn}:
  {x:-dir*offset,z:s,a:(dir>0?0:Math.PI)+turn}
}

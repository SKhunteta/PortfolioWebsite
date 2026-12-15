import {localToWorld,worldToLocal} from './atlasGeo.js'
import {cityLimits} from './quay.js'

// Same focal length as the street renderer, expressed in CSS pixels so that
// a resolution change or adaptive quality setting never moves the boundary.
export const planHeight=220
export const transitionScale=(h,w=0)=>Math.max(h*.785,w*.428)/planHeight

// Use the plan camera's actual limits. Outside them, enter the forest or
// kayak at the selected coordinates instead of snapping to the nearest city.
export function closestTown(places,x,z){
 let best=null,d=Infinity
 for(const p of places){
  const i=p.town
  if(!Number.isInteger(i)||i<0||i>10||p.kind!=='town')continue
  const a=worldToLocal(i,x,z)
  const inside=i<=1?a.x>=-101&&a.x<=cityLimits.east&&a.z>=cityLimits.north&&a.z<=cityLimits.south:
   a.x>=(i===4?-224:-120)&&a.x<=196&&a.z>=(i===4?-220:i===5?-267:i>=8?-154:-112)&&a.z<=112
  const distance=Math.hypot(p.x-x,p.z-z)
  if(inside&&distance<d){d=distance;best=i}
 }
 return best
}

export function cameraToAtlas(town,target,height,width,radius){
 const {x,z}=localToWorld(town,target.x,target.z)
 // A small margin at the seam prevents trackpad jitter from bouncing back.
 const scale=transitionScale(height,width)*Math.min(.92,planHeight/radius)
 return {x,z,scale,fromCamera:true}
}

// Ease toward true north and a vertical camera as the atlas comes into view.
// Retracing the zoom restores the original heading and viewing angle.
export function aerialAngles(heading,pitch,radius){
 const t=Math.max(0,Math.min(1,(radius-110)/(planHeight-110)))
 const a=t*t*(3-2*t)
 const wrapped=Math.atan2(Math.sin(heading),Math.cos(heading))
 return {azimuth:wrapped*(1-a),tilt:pitch+(Math.PI/2-pitch)*a}
}

export function wheelFactor(event,height){
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?height:1)
 return Math.exp(Math.max(-.7,Math.min(.7,delta*.0013)))
}

export function revealCamera(canvas){
 if(!canvas.animate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 canvas.animate([{opacity:.25,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],
  {duration:270,easing:'ease-out'})
}

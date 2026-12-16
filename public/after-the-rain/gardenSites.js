import {siteX} from './quay.js'
import {overlap,footprint} from './plots.js'

// Use the same local axes as site(). Keep roots out of paths, benches,
// frontage planters, lights and the Eastbank marker.
export function gardenSites(state,coords){
 const sites=[]
 state.lots.forEach((lot,i)=>{
  if(coords[i]?.frontage)return
  const park=lot.style===4
  if(!park&&!(i>=24&&lot.style===6&&!lot.newWork))return
  if(state.jobs.some(job=>job.i===i))return
  const c=coords[i],x=siteX(c,lot),z=c.z,side=Math.sin(c.angle)
  const obstacles=[]
  if(park){
   obstacles.push([x,z,1.2,9],[x,z,8,1.23],[x-side*1.4,z,.45,5])
   for(let j=0;j<lot.trees;j++){
    const u=(j%2?1:-1)*(7.18-Math.floor(j/2)*2.68)
    obstacles.push([x+side*(j%2?4:-4),z-side*u,.8,.8])
   }
   if(lot.light)for(const k of [-1,1])obstacles.push([x+side*7.26,z+k*7.69,.3,.3])
  }else obstacles.push([x+side*5,z,.2,1.8])
  sites.push({x,z,i,obstacles})
 })
 return sites
}
export const gardenAt=(p,sites)=>sites.find(s=>Math.abs(p.x-s.x)<=7&&Math.abs(p.z-s.z)<=7.5)
export function gardenConflict(p,sites,beds,index=-1){
 const s=gardenAt(p,sites)
 if(!s)return 'Use a park or vacant Eastbank lot'
 const bed=footprint(p)
 if(s.obstacles.some(a=>overlap(a,bed)))return 'Park path or fixture'
 if(beds.some((q,i)=>i!==index&&overlap(footprint(q),bed)))return 'Another planting'
 return ''
}
export function gardenSpace(p,sites,beds,index=-1){
 let best=null,distance=Infinity
 for(const s of sites)for(let x=-7;x<=7;x+=2)for(let z=-7;z<=7;z+=2){
  const q={...p,x:s.x+x,z:s.z+z},d=Math.hypot(q.x-p.x,q.z-p.z)
  if(d<distance&&!gardenConflict(q,[s],beds,index)){best=q;distance=d}
 }
 return best
}

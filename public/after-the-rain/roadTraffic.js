// Local services run on a separate clock from the EV, including at 3×.
// Reserve the whole approach for the leg so a bus never vanishes mid-pass.
// Stops, timetables and services on unrelated streets remain active.
export const driving=trip=>!!trip&&!trip.train&&!trip.marine&&!trip.walk
export function crossesDrive(trip,path){
 if(!driving(trip))return false
 const {west,river,origin,dest}=trip
 const start=river?12:Math.min(origin,dest),end=river?Infinity:Math.max(origin,dest)
 const axis=west?0:1,centre=west?57:0
 // Allow for the 22 m pickup approach and a vehicle length at either end.
 const pickup=trip.leg||trip.coast?start:west?-86:river?-10:origin-trip.dir*22
 const lo=Math.min(start,pickup)-8,hi=Math.max(end,pickup)+8
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  if(Math.min(a[axis],b[axis])>hi||Math.max(a[axis],b[axis])<lo)continue
  if(Math.min(a[1-axis],b[1-axis])<=centre+10&&Math.max(a[1-axis],b[1-axis])>=centre-10)return true
 }
 return false
}

// Distances are measured along the booked car's route, including when it
// slows near a stop or the player speeds up a trip. Never pass in its lane.
export function roadTraffic(trip,time,car){
 const wide=trip.road?.open,heading=trip.dir||trip.direction
 const dir=-heading
 if(!trip.west&&!trip.boarding){
  const z=trip.z+heading*(34+4*Math.sin(time*.45))
  if(z>12&&z<534)car(0,(wide&&z>156?-1.75:-2.45)*heading,z,heading>0?0:Math.PI)
 }
 const cycle=n=>((n%618)+618)%618-75
 for(let i=0;i<6;i++){
  const z=cycle(dir*16*time+i*103)
  car(i+1,(wide&&z>156?-1.75:-2.45)*dir,z,dir>0?0:Math.PI)
  if(wide){
   const sign=i%2?1:-1,outer=cycle(sign*20*time+i*103)
   if(outer>182)car(i+7,-4.76*sign,outer,sign>0?0:Math.PI)
  }
 }
}

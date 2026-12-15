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

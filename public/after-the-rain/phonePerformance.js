// Automatic resolution in pixels. Keep the software renderer's moving view
// cheaper than WebGL. Still frames and photographs use the normal detail.
export const phoneProfiles={
 saver:{fps:24,gpu:{min:210000,start:410000,max:510000},software:{min:96000,start:130000,max:165000}},
 balanced:{fps:30,gpu:{min:275000,start:710000,max:900000},software:{min:108000,start:165000,max:215000}},
 high:{fps:60,gpu:{min:410000,start:1010000,max:1430000},software:{min:145000,start:220000,max:285000}}
}

// Carry fractional intervals across refreshes (e.g. 24 fps on a 60 Hz
// display alternates two and three refreshes). Drop missed deadlines after
// stalls. The simulation still gets real elapsed time on each accepted frame.
export function framePacer(fps){
 const interval=1000/fps
 let due
 return now=>{
  if(due!==undefined&&now+.5<due)return false
  if(due===undefined||now-due>=interval)due=now
  due+=interval
  return true
 }
}

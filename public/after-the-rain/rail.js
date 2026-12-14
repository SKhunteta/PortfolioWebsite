// Elapsed simulation seconds. Null means no active contract, including open lines.
// The first two stops are the original Sound Line. Islands have no railway.
export const railMinutes=[0,0,12,20,16,10]
export const railPhases=['Survey & permits','Foundations & piers','Track & station','Safety testing']
export const railColor='#ffb657'

export function restoreRail(r,elapsed){
 return railMinutes.map((minutes,i)=>{
  const value=elapsed?.[i]
  return !r.rail[i]&&Number.isFinite(value)&&value>=0&&value<minutes*60?value:null
 })
}

export function railPhase(r,i){
 const elapsed=r.railWork?.[i]
 if(elapsed==null)return -1
 const fraction=elapsed/(60*railMinutes[i])
 return fraction<.15?0:fraction<.55?1:fraction<.9?2:3
}

// Main Street alongside the station. Survey and final testing leave the road clear.
export const workZone={north:-12,south:36}
export const streetWorks=phase=>phase===1||phase===2
export function disruption(r,i){
 const phase=railPhase(r,i)
 if(!streetWorks(phase))return 0
 return r.life[i].filtered?2:4
}

export function railProgress(r,i){
 const phase=railPhase(r,i)
 if(phase<0)return null
 const elapsed=r.railWork[i],duration=60*railMinutes[i],left=Math.ceil(duration-elapsed)
 const time=Math.floor(left/60)+'m '+String(left%60).padStart(2,'0')+'s'
 return {label:railPhases[phase],percent:Math.floor(elapsed/duration*100),time}
}

// Return only the part of this tick available for development around an open station.
export function advanceRail(r,i,dt,notify){
 if(r.rail[i])return dt
 const phase=railPhase(r,i)
 if(phase<0||dt<=0)return 0
 const duration=60*railMinutes[i]
 const elapsed=r.railWork[i]+dt
 if(elapsed>=duration){
  r.railWork[i]=null
  r.rail[i]=true
  notify(i,0)
  return elapsed-duration
 }
 r.railWork[i]=elapsed
 if(railPhase(r,i)!==phase)notify(i,-1)
 return 0
}

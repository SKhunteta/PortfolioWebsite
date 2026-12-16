import {minutesPerSecond} from './calendar.js'
// Rail construction runs on the civic calendar. railWork holds elapsed days, or
// null for no active contract, including open lines. The first two stops are
// the original Sound Line. Islands have no railway.
export const railDays=[0,0,120,200,160,100]
// Thousands of dollars drawn at each midnight while a line is being built.
export const railDraw=[0,0,9,14,12,10]
// Keeping Main Street open takes longer and costs more, but avoids traffic delays.
export const keepOpen={time:1.35,draw:1.25}
// Retained to migrate saves made when construction was timed in seconds.
export const railMinutes=[0,0,12,20,16,10]
export const railPhases=['Survey & permits','Foundations & piers','Track & station','Safety testing']
export const railColor='#ffb657'
export const dayFraction=seconds=>seconds*minutesPerSecond/1440

export const workDays=(i,mode=0)=>Math.round(railDays[i]*(mode?keepOpen.time:1))
export const railDuration=(r,i)=>workDays(i,r.railMode?.[i])
export const drawFor=(i,mode=0)=>Math.round(railDraw[i]*(mode?keepOpen.draw:1))
export const dailyDraw=(r,i)=>drawFor(i,r.railMode?.[i])
// The full daily draws for a line, before the deposit, matching what midnight charges.
export const railTotal=(i,mode=0)=>drawFor(i,mode)*workDays(i,mode)

// Older saves stored elapsed simulation seconds. Keep the same share complete.
export function restoreRail(r,elapsed,days=true){
 return railDays.map((length,i)=>{
  const value=elapsed?.[i]
  if(r.rail[i]||!length||!Number.isFinite(value)||value<0)return null
  const done=days?value:value/(railMinutes[i]*60)*length
  return done<railDuration(r,i)?done:null
 })
}

export function railPhase(r,i){
 const elapsed=r.railWork?.[i]
 if(elapsed==null)return -1
 const fraction=elapsed/railDuration(r,i)
 return fraction<.15?0:fraction<.55?1:fraction<.9?2:3
}
// Main Street alongside the station. Survey and final testing leave the road clear.
export const workZone={north:-12,south:36}
export const streetWorks=phase=>phase===1||phase===2
// Both methods affect shops and satisfaction. Only shoulder works slow traffic.
export const trafficRestricted=(r,i)=>streetWorks(railPhase(r,i))&&!r.railMode?.[i]
export function disruption(r,i){
 const phase=railPhase(r,i)
 if(!streetWorks(phase))return 0
 const full=r.life[i].filtered?2:4
 return r.railMode?.[i]?full/2:full
}
// Percentage of receipts lost near the station during foundations and track.
export function worksLoss(r,i,served){
 if(!streetWorks(railPhase(r,i)))return 0
 return r.railMode?.[i]?(served?5:15):(served?15:40)
}

export function railProgress(r,i){
 const phase=railPhase(r,i)
 if(phase<0)return null
 const elapsed=r.railWork[i],duration=railDuration(r,i),left=Math.max(1,Math.ceil(duration-elapsed))
 return {label:railPhases[phase],percent:Math.floor(elapsed/duration*100),days:left,time:left+(left===1?' day':' days'),
  held:!!r.railHold?.[i],draw:dailyDraw(r,i),open:!!r.railMode?.[i]}
}

// Preview the same line priority and affordability decisions without advancing work.
export function railForecast(region,cash,income){
 if(cash===Infinity){
  const paid=region.railWork.reduce((n,work,i)=>n+(i>=2&&work!=null?dailyDraw(region,i):0),0)
  return {net:income-paid,paid,held:region.railHold.map(()=>false)}
 }
 const forecast={cash:cash+income,region:{...region,railHold:region.railHold.slice()}}
 payRailWorks(forecast)
 return {net:forecast.cash-cash,paid:cash+income-forecast.cash,held:forecast.region.railHold}
}

// Pay each line's daily draw at midnight. A line that cannot be paid stops
// where it is until a later midnight finds the money. Returns changed lines.
export function payRailWorks(state){
 const r=state.region,changed=[]
 for(let i=2;i<railDays.length;i++){
  if(r.railWork[i]==null)continue
  const cost=dailyDraw(r,i),held=state.cash<cost
  if(!held)state.cash-=cost
  if(held!==!!r.railHold[i])changed.push({i,held,cost})
  r.railHold[i]=held
 }
 return changed
}

// Advance one line by a number of civic days. Return the days left over
// after opening, which count toward the station neighborhood.
export function advanceRail(r,i,days,notify){
 if(r.rail[i])return days
 const phase=railPhase(r,i)
 if(phase<0||days<=0||r.railHold?.[i])return 0
 const duration=railDuration(r,i)
 const elapsed=r.railWork[i]+days
 if(elapsed>=duration){
  r.railWork[i]=null
  r.railHold[i]=false
  r.rail[i]=true
  notify(i,0)
  return elapsed-duration
 }
 r.railWork[i]=elapsed
 if(railPhase(r,i)!==phase)notify(i,-1)
 return 0
}

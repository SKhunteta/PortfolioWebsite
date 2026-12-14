// Use UTC throughout, including on the day the player's local clocks change.
export const dateOf=day=>new Date(Date.UTC(2042,10,13+day))
export const civicDate=day=>dateOf(day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
export function skipLength(day,choice){
 if(choice==='day')return 1
 if(choice==='week')return 7
 const d=dateOf(day),year=d.getUTCFullYear(),month=d.getUTCMonth()
 let end
 if(choice==='year'){
  const last=new Date(Date.UTC(year+1,month+1,0)).getUTCDate()
  end=Date.UTC(year+1,month,Math.min(d.getUTCDate(),last))
 }else if(choice==='season'){
  // Meteorological seasons begin in March, June, September and December.
  end=Date.UTC(year,month+3-(month+1)%3,1)
 }else throw new RangeError('Unknown calendar interval')
 return (end-d)/86400000
}

export const minutesPerSecond=.39
// Each slice ends no later than midnight. Use exact target minutes to avoid
// floating-point drift, particularly when a paused game starts at 00:00.
export function advanceCalendar(state,days,step){
 if(!Number.isSafeInteger(days)||days<1)throw new RangeError('Expected whole days')
 const start=state.minute
 function until(limit){
  while(state.minute<limit){
   // Let active projects finish before the next day's accounts and history.
   const job=Math.min(...state.jobs.map(j=>j.left))
   const seconds=Math.min(120,Math.max(.001,job))
   const target=Math.min(limit,state.minute+seconds*minutesPerSecond)
   step((target-state.minute)/minutesPerSecond,target)
   if(target===1440)break
  }
 }
 for(let day=0;day<days;day++)until(1440)
 until(start)
}

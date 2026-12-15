// Both directions use the Port Ellis clock. The paired departures leave room
// for a turnaround at each outstation and share Gate 2 back on the Sound.
export const outsidePorts=[
 {id:11,code:'RHV',name:'Rainhaven',minutes:125,departures:[390,780,1120],turn:50},
 {id:12,code:'GLN',name:'Glass Narrows',minutes:95,departures:[480,960],turn:55},
 {id:13,code:'ICR',name:'Inlet Crown',minutes:155,departures:[550],turn:50}
]

const outward=[],inward=[]
for(const port of outsidePorts){
 const {id,minutes,departures,turn}=port
 departures.forEach((time,i)=>{
  const flight=101+(id-11)*2+10*i
  const leg=(number,from,to,gate)=>({id:number,number:'EA '+number,operator:'Ellis Air',from,to,gate,minutes})
  outward.push({time,port,r:leg(flight,5,id,2)})
  inward.push({time:time+minutes+turn,port,r:leg(flight+1,id,5,1)})
 })
}

// Compare inbound flights by touchdown so that aircraft already aloft still
// appear on the arrivals board. Tickets instead need the next *departure*.
function upcoming(timetable,now,arrivals=false){
 return timetable.map(({time,port,r})=>{
  const day=Math.ceil((now-time-(arrivals?r.minutes:0))/1440)
  const depart=day*1440+time
  return {port,r,depart,arrive:depart+r.minutes}
 }).sort((a,b)=>arrivals?a.arrive-b.arrive:a.depart-b.depart)
}
export function outsideBoard(now){
 return {departures:upcoming(outward,now),arrivals:upcoming(inward,now,true)}
}
export function nextOutside(id,now,returning=false){
 return upcoming(returning?inward:outward,now).find(f=>f.port.id===id)
}

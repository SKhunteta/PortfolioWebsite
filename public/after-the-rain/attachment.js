import {socialReach} from './sprawl.js'
import {roster,friends} from './people.js'
import {active} from './premises.js'

// A share of voluntary departures averted. Even the strongest ties leave
// room for a move. Current lease tenure resets on a move within the Sound,
// while the family's arrival date survives a move or an inherited lease.
const years=(days,limit)=>Number.isFinite(days)?Math.min(1,Math.max(0,days)/(365.2425*limit)):0
export function attachment(s,h,d){
 const roots=.3*years(h.tenure,12)+.14*years(s.day-h.arrivalDay,20)
 const residents=roster(s)
 if(!residents)return roots

 // Lease ids identify four family slots. Keep counting descendants after a
 // parent dies, but never count an archived resident as a living relative.
 const first=h.id*4,members=[]
 let family=0,community=0
 for(let part=0;part<4;part++){
  const p=residents.get(first+part)
  if(!p?.h||p.d!==d)continue
  members.push(p.id)
  family+=[0,.04,.11,.12][part]
  const ties=friends(s,p.id)
  const reach=ties.length?socialReach(s,p):1
  for(const {person,count} of ties){
   if(person.status!=='housed'||person.h?.id===h.id||!count)continue
   // Match the three shared days required for a friendship in the journal.
   community+=(count>=3 ? .08 : .02)*(person.d===d ? 1 : .5)*reach
  }
 }

 // A household can have several earners. Count its strongest local work
 // tie once, even when an owner also appears on the payroll.
 let work=0
 for(const site of (d?s.region.plots[d]:s.lots)){
  if(!site.tenants)continue
  for(const firm of site.tenants){
   if(!active(firm))continue
   if(members.includes(firm.owner))work=.1
   else if(!work&&firm.staff?.some(id=>members.includes(id)))work=.05
  }
 }
 return roots+family+Math.min(.16,community)+work
}

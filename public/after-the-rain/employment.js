import {hire} from './machinePolicy.js'
import {frontage} from './coastRoad.js'
import {active,sectors} from './premises.js'
import {foodType,formats} from './groceries.js'
import {edges} from './passage.js'

// Sector skills are space-separated, with three compound trade names.
const trades=sectors.map(f=>f.skills.match(/^(Marine engineer|Bar manager|Sound technician|\S+)/)[0])

// Jobs in the standing town, outside managed premises. These estimates include
// the schools, Port Ellis airport and working harbours already in the scenery.
// North Basin shares Alderton's labour market.
const standing=[
 [1050,'City services','Planner'],null,
 [830,'Packing and distribution','Courier'],
 [1790,'Agriculture','Grower'],
 [1410,'Forestry','Carpenter'],
 [3340,'Aviation and freight','Mechanic'],
 [210,'Fishing','Deckhand'],
 [78,'Conservation','Ranger']
]

// A new large employer can fill a recruitment wave. Losses have the same
// scale and sign reversed. Compare to a prior job count, never to population.
export function jobPull(current,baseline){
 if(!Number.isFinite(current)||!Number.isFinite(baseline))return 0
 return Math.max(-1,Math.min(1,(current-baseline)/80))
}

export function employment(s,d){
 if(!standing[d])return {jobs:0,sector:'',occupation:''}
 const r=s.region||{},industry=r.industry||{}
 let [jobs,sector,occupation]=standing[d]
 // Report a representative hiring trade. A few service shifts alone
 // shouldn't displace a town's established specialty.
 let largest=8
 function add(n,type,trade){
  if(!Number.isSafeInteger(n)||n<=0)return
  jobs+=n
  if(n>largest){largest=n;sector=type;occupation=trade}
 }
 // Read actual payroll, including layoffs and smaller-project agreements.
 // Proposals, vacant floors and 'opening soon' tenants have no jobs yet.
 for(const p of (d?r.plots?.[d]:s.lots)||[]){
  const food=foodType(p,d)
  if(food)add(food.warehouse?26:food===formats[1]?14:6,'Groceries','Grocer')
  for(const b of p?.tenants||[]){
   if(!active(b))continue
   const f=sectors[b.k]
   if(f)add(b.jobs,f.type,trades[b.k])
  }
 }
 add(frontage(r,d).jobs,'Coast Road businesses','Clerk')
 if(d===4&&industry.plant)add(36+(industry.second?12:0)+(industry.storage?4:0),'Hydropower','Electrician')
 if(d===6&&industry.yard)add(48+(industry.shop?24:0),'Shipbuilding','Marine engineer')
 if(r.works?.[d]===1)add(5,'Orchards','Grower')
 if(d===0)add(5*s.transit,'Sound Line','Conductor')
 else if(r.rail?.[d])add(8+(r.life?.[d]?.entry?2:0),'Sound Line','Conductor')
 for(const line of r.lines||[])if(line.id===d)add(3,'Local buses','Bus driver')
 for(const i of edges(d))add(2*r.sea?.levels?.[i],'Ferries','Deckhand')
 add(...hire(s,d))
 return {jobs,sector,occupation}
}

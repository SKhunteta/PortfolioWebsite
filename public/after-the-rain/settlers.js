import {calls,dailyCall} from './seasons.js'
import {edges,other} from './passage.js'

// Keep the same trip when the player reloads or skips through the calendar.
function draw(day,key){
 let x=Math.imul(day+1,0x9e3779b1)^Math.imul(key+1,0x85ebca6b)
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 return ((x^(x>>>16))>>>0)/2**32
}

const memories=[
 'First visited the covered waterfront market.',null,
 'Came for berry pie at the porch café.',
 'First walked Apple Lane on a cider trip.',
 'First saw the glacier from Red Bridge.',
 'Came for a flight over the salt pans.',
 'First toured the cannery on the pier.',
 'Came for the reading nights at Spruce Books.'
]
const visitors=[8,0,2,7,10,12,4,7]
const visits=calls.reduce((n,c)=>n+c[3],0)

// A liner carries the same passengers through several harbors. Sample one
// possible destination per sailing, weighted by shore visits. Spruce Narrows
// only gets independent visitors, including floatplane and ferry passengers.
function trip(s,d){
 const day=s.day-1,r=s.region
 if(dailyCall({day,region:r,sound:s.sound},d)?.visitors){
  let ticket=draw(day,0)*visits
  for(const [town,,,count] of calls){
   if((ticket-=count)<0){
    if(town===d)return {route:'Shore excursion',chance:.24}
    break
   }
  }
 }
 // Independent visitor exposure follows the local markets' daily traffic.
 const lines=edges(d).filter(i=>r.sea?.levels?.[i]>0)
 const ferry=lines.reduce((n,i)=>n+r.sea.levels[i],0)
 const connected=d<6||lines.some(i=>other(i,d)<6)
 const rail=r.rail?.[d],flow=visitors[d]+(rail?4:0)+Math.min(6,ferry)
 const route=ferry&&draw(day,d+10)<.6?'Ferry':d>=6?'Floatplane':d===5?'Flight':rail?'Train':'Coach'
 return {route,chance:flow*(connected?1:.4)/2200}
}

// This is an application only. Rehousing, rent checks and capacity still
// determine whether anyone joins the census.
export function visitorInterest(s,d,profile={}){
 if(!visitors[d]||s.day<1)return 0
 const {score=50,pull=.5,factors={}}=profile
 const appeal=((factors.Nature??score)+(factors.Culture??score)+(factors.Walkability??score))/300
 const chance=trip(s,d).chance*(.1+appeal+score/250+.4*pull)
 return Number(draw(s.day-1,d+20)<chance)
}
export function settleVisitor(s,h,d){
 return Object.assign(h,{visitor:true,route:trip(s,d).route,background:memories[d]})
}

import {edges,headways} from './passage.js'

// Last leg of a journey from the unnamed coast. The Sound Line and public
// ferries are local transfers. Neither island needs a cruise landing.
function routes(s,d){
 const r=s.region,ways=[]
 if(d>=6)ways.push(['Floatplane',12])
 else{
  ways.push(['Coach',d===0?35:26])
  if(d===5)ways.push(['Flight',38])
  if(r.rail[d])ways.push(['Train',26+5*(s.transit||0)])
 }
 let boats=0
 for(const i of edges(d)){
  const interval=headways[r.sea?.levels[i]]
  if(interval)boats+=1200/interval
 }
 if(boats)ways.push(['Ferry',boats])
 return ways
}
const weight=ways=>ways.reduce((n,[,w])=>n+w,0)
// Relative access for recruitment, with diminishing returns from extra trips.
export function access(s,d){
 const n=weight(routes(s,d))
 return n/(n+38)
}

const trades=[
 ['Designer','Bookseller','Nurse'],null,
 ['Mechanic','Baker','Courier'],['Teacher','Grower','Cook'],
 ['Electrician','Carpenter','Photographer'],['Mechanic','Accountant','Translator'],
 ['Marine engineer','Cook','Deckhand'],['Librarian','Ranger','Teacher']
]
const stories=[
 'Spent six winters saving for the move from the coast.',
 'Grew up inland and had never seen a tide table.',
 'Followed a sibling who moved here last spring.',
 'Packed two suitcases and a box of records for the crossing.',
 'Left a city where the last bus home ran before the end of the shift.',
 'Used to trace the Sound on a map at the kitchen table.'
]
// Draw independent traits from the lease serial, including unsuccessful
// applications. Reloading a city never rerolls its next household.
function draw(id,salt){
 let n=id^Math.imul(salt,0x9e3779b1)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/2**32
}
export function immigrant(s,d,h,profile){
 const ways=routes(s,d)
 let ticket=draw(h.id,1)*weight(ways)
 for(const [route,w] of ways){
  ticket-=w
  if(ticket<0){h.route=route;break}
 }
 const local=trades[d]||trades[0]
 h.occupation=profile.occupation&&draw(h.id,2)<.4+.35*(profile.jobGrowth||0)
  ?profile.occupation:local[Math.floor(draw(h.id,3)*local.length)]
 h.background=stories[Math.floor(draw(h.id,4)*stories.length)]
 // A well-connected neighborhood lets some households put their travel
 // savings into rent. Even those applicants keep the normal market ceiling.
 const budget=draw(h.id,5)
 if(budget<.24){
  h.preference='Low rent'
  h.budgetShare=.28
 }else if(budget<.58){
  h.preference='Transit access'
  h.budgetShare=(profile.factors?.Transit??0)>=50 ? .355 : .30
 }else{
  h.preference='Flexible rent'
  h.budgetShare=.355
 }
 return h
}

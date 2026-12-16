import {fitsBay} from './ownership.js'
import {garage} from './garages.js'
// Monthly resident permits and hourly visitor rates are nominal dollars.
// Municipal construction and budget values are in thousands.
const mainland=[0,2,3,4,5]
const curbLabels=['Keep street','Replace cycle space','Replace trees','Narrow sidewalk']
const rates=[0,1,2,4,8],permits=[0,25,50,100,200],ratios=[...new Set([0,.25,.5,1,...Array.from({length:20},(_,i)=>(i+1)/20)])]
const choices={curb:[0,1,2,3],hourly:rates,permit:permits,minimum:ratios}
const fallback=Object.freeze({curb:0,hourly:0,permit:0,minimum:0})
export function restoreParking(saved){
 return Array.from({length:6},(_,d)=>{
  const p={...fallback}
  if(mainland.includes(d))for(const key in choices){
   const value=saved?.[d]?.[key]
   if(choices[key].includes(value))p[key]=value
  }
  return p
 })
}
export const parkingPolicy=(r,d)=>r.parking?.[d===1?0:d]??fallback
export const overnightCurb=(r,d)=>parkingPolicy(r,d).curb?6:0
export const deckSpaces=p=>p?.style===6&&p.deck===true&&!p.stack&&!p.fuel&&!Number.isInteger(p.exitIndex)?18:0
export const extraBays=p=>p?.style<4&&Number.isInteger(p.extraBays)&&p.extraBays>0&&p.extraBays<=240?p.extraBays:0
export const deckPrice=360
const deckUpkeep=4
const effects=[
 {walk:0,bike:0,nature:0},{walk:0,bike:5,nature:0},
 {walk:-1,bike:0,nature:-6},{walk:-6,bike:0,nature:0}
]
export const parkingEffects=(r,d)=>effects[parkingPolicy(r,d).curb]??effects[0]
export function permitFee(s,c){
 const publicBay=c.site===-1||c.site===-3||(c.d?s.region.plots[c.d]:s.lots)[c.site]?.style===6
 return publicBay?parkingPolicy(s.region,c.d).permit:0
}

// Review the submitted design, never the live lot. The rule applies only to
// new homes, with credit for existing bays and voluntary garages. Built spaces
// survive policy changes. Repeated quotes start from the original stock.
export function parkingMinimum(s,d,p,old,capacity){
 if(!p||p===old)return {cost:0,notice:'',bays:extraBays(p),needed:0}
 delete p.extraBays
 delete p.requiredParking
 if(p.style>=4||!mainland.includes(d))return {cost:0,notice:'',bays:0,needed:0}
 const ratio=parkingPolicy(s.region,d).minimum
 const n=capacity(p,d),prior=old?.style<4?capacity(old,d):0
 const base=garage(p).spaces,built=extraBays(old)
 const added=Math.max(0,n-prior)
 // Enforce a permit's requirement even if its optional garage is later
 // removed. A lower ratio can release the obligation on the next edit.
 const priorRule=Number.isInteger(old?.requiredParking)?old.requiredParking:0
 const needed=Math.min(Math.ceil(n*ratio),Math.max(0,priorRule)+Math.ceil(added*ratio))
 if(needed)p.requiredParking=needed
 const extra=Math.max(0,needed-base-built)
 if(built+extra)p.extraBays=built+extra
 const cost=extra*30
 const notice=extra?extra+' required underground bays · $'+cost+'k included.':
  needed?needed+' required bays covered on site.':
  built?built+' existing underground bays retained.':''
 return {cost,notice,bays:base+built+extra,needed}
}

export function changeParking(s,d,id,n,slider=false){
 if(!mainland.includes(d)||typeof id!=='string'||!id.startsWith('park-'))return 'Choose a mainland district.'
 const key=id.slice(5)
 if(key==='minimum'&&slider)n=ratios.indexOf(n/20)
 if(!Object.hasOwn(choices,key)||!Number.isInteger(n)||n<0||n>=choices[key].length)return 'Select an available policy.'
 const value=choices[key][n],current=parkingPolicy(s.region,d)[key]
 if(value===current)return ''
 const charge=key==='curb'?(n?36:12):0
 if(s.cash<charge)return 'This street change costs $'+charge+'k.'
 s.cash-=charge
 s.region.parking=restoreParking(s.region.parking)
 s.region.parking[d][key]=value
 return ''
}

// One permanent row of six reserved stalls and another for short stays.
// Keep parallel spaces between lamps and clear of crosswalks. The geometry
// and cars share exactly the same coordinates, including street-width edits.
const townRows=[-87,-81,-63,-57,33,39],quayRows=[-84,-78,-34,-28,16,22]
function curbOffset(s,d,kind){
 const lane=d?3.55:(s.street??5)-1.05
 return kind===1?5.22:Math.max(lane+1.7,kind===2?6.06:5.64)
}
export function curbPoint(s,d,bay){
 const k=(bay-1)%6,side=bay<=6?1:-1
 const z=(d?townRows:quayRows)[k]
 const x=side*curbOffset(s,d,parkingPolicy(s.region,d).curb)
 return {x,z,a:side>0?Math.PI:0,y:.104}
}
function clearance(d,z){
 const bays=d?townRows:quayRows
 return Math.min(Math.abs(z-bays[0]-3),Math.abs(z-bays[2]-3),Math.abs(z-bays[4]-3))-6
}
// The cycle route remains connected. Paint stops at the converted section,
// and riders taper into the traffic lane and back out after the parked cars.
export function curbConflict(s,d,x,z,pad=0){
 return parkingPolicy(s.region,d).curb===1&&Math.abs(x)<6&&clearance(d,z)<pad
}
export function curbRider(s,d,p){
 if(!curbConflict(s,d,p.x,p.z,6)||Math.abs(Math.sin(p.angle))>.5)return
 const offset=Math.abs(p.x)
 p.x+=Math.sign(p.x)*(3.78-offset)*Math.min(1,1-clearance(d,p.z)/6)
}
export function curbWalker(s,d,x,z){
 const kind=parkingPolicy(s.region,d).curb
 if(!kind)return x
 const gap=clearance(d,z)
 if(gap>=3)return x
 const mid=curbOffset(s,d,kind),dx=Math.abs(x)-mid
 if(Math.abs(dx)>=1.5)return x
 return x+Math.sign(x)*(1.5-dx)*Math.min(1,1-gap/3)
}
export function curbScene(s,d,{flat,box,sign,facade}){
 if(!mainland.includes(d)||!overnightCurb(s.region,d))return false
 for(let i=1;i<=12;i++){
  const {x,z,a}=curbPoint(s,d,i)
  flat(x,.086,z,2.27,6.02,0x4f5659)
  for(const k of [-1,1]){
   flat(x,.094,z+k*2.94,2.24,.08,0xf2ead4)
   flat(x+k*1.1,.094,z,.064,5.96,i<=6?0xe1af6a:0x86d2be)
  }
  if(i%2===1)facade(x+Math.sign(x)*1.19,z-2.7,a,()=>{
   box(0,1.2,0,.075,2.27,.075,0x48545c)
   sign(0,2.26,.052,1.26,.54,i<=6?'PERMIT':'VISITOR',i<=6?'#714928':'#165a54')
  })
 }
 return true
}

// Visitor spaces are distinct from a resident's reserved bay at every hour.
// Public visitor bays use the top deck or the opposite curb. Existing public
// short-stay stalls at the station remain available in older cities.
function destinations(s,d,coords){
 const places=[]
 const town=!!d,sites=town?s.region.plots[d]:s.lots
 for(let i=1;i<=(town?3:6);i++)
  places.push({site:-1,bay:(town?8:28)+i,x:town?-8:-11,z:12,a:0,y:0})
 if(overnightCurb(s.region,d))for(let bay=7;bay<=12;bay++)
  places.push({site:-3,bay,...curbPoint(s,d,bay)})
 sites.forEach((p,site)=>{
  if(!deckSpaces(p))return
  const c=town?p:coords[site],a=town?p.r*Math.PI/2:c.angle
  const x=town?c.x:c.x-Math.sin(a)*(p.set??0)
  for(let i=0;i<6;i++){
   const u=(i-2.5)*16/6*(town?p.w/18:1),v=-3*(town?p.d/17:1)
   places.push({site,bay:19+i,x:x+u*Math.cos(a)+v*Math.sin(a),
    z:c.z+v*Math.cos(a)-u*Math.sin(a),a,y:9.23+(town?.074:0)})
  }
 })
 return places
}
const overlaps=(a,b)=>a.start<b.end&&b.start<a.end
export function destinationParking(s,d,coords){
 const places=mainland.includes(d)?destinations(s,d,coords):[]
 const hourly=parkingPolicy(s.region,d).hourly
 const reservations=[],quotes=new WeakMap()
 let demand=0,rejected=0,search=0,revenue=0
 function quote(x,z,start,end,car){
  const id=typeof car==='number'?car:car?.id
  if(![x,z,start,end].every(Number.isFinite)||end<=start||!Number.isSafeInteger(id))return null
  demand++
  const busy=new Set()
  for(const q of reservations)if(overlaps(q,{start,end})){
   if(q.car===id){rejected++;return null}
   busy.add(quotes.get(q))
  }
  let best=null,dist=Infinity,eligible=0,taken=0
  for(const p of places){
   if(p.site===-3&&!canUseCurb(car,s))continue
   eligible++
   if(busy.has(p)){taken++;continue}
   const gap=Math.hypot(x-p.x,z-p.z)
   if(gap<dist){dist=gap;best=p}
  }
  if(!best){rejected++;return null}
  const pressure=taken/eligible
  const q={...best,car:id,start,end,walk:Math.ceil(dist/68),
   search:1+Math.round(13*pressure**2),fee:Math.round(hourly*(end-start)/60*100)/100}
  quotes.set(q,best)
  return q
 }
 function reserve(q){
  const place=quotes.get(q)
  if(!place||reservations.some(r=>(r.car===q.car||quotes.get(r)===place)&&overlaps(q,r)))return false
  reservations.push(q)
  search+=q.search
  revenue+=q.fee
  return true
 }
 const parked=(minute=s.minute)=>reservations.filter(r=>r.start<=minute&&minute<r.end)
 function summary(minute=s.minute){
  return {capacity:places.length,occupied:parked(minute).length,search,
   revenue:Math.round(revenue*100)/100,visits:reservations.length,demand,rejected}
 }
 return {quote,reserve,parked,summary}
}
function canUseCurb(car,s){
 return fitsBay(typeof car==='number'?s.vehicles?.cars.find(c=>c.id===car):car,'curb')
}

// City receipts are booked daily, in thousands. Collect the permit by the
// day from the current registration roll so a move never double-bills a car.
function localBudget(s,d,sites,book){
 const permitRevenue=(s.vehicles?.cars||[]).reduce((sum,c)=>sum+
  (c.d===d&&c.owner!==null?permitFee(s,c):0),0)/30
 const visitorRevenue=book?.summary().revenue??0
 const upkeep=sites.reduce((n,p)=>n+(deckSpaces(p)?deckUpkeep:0)+extraBays(p)*.25,overnightCurb(s.region,d)?.5:0)
 return {permitRevenue,visitorRevenue,upkeep}
}
export function parkingBudget(s,lots=s.lots,books=[]){
 let fees=0,upkeep=0
 for(const d of mainland){
  const f=localBudget(s,d,d?s.region.plots[d]:lots,books?.[d])
  fees+=(f.permitRevenue+f.visitorRevenue)/1000
  upkeep+=f.upkeep
 }
 return {fees:Math.round(fees*1e5)/1e5,upkeep}
}
export function minimumExample(n){
 const bays=Math.ceil(20*n)
 return 'For 20 new homes without optional parking · '+bays+' underground bays · $'+bays*30+'k construction · $'+(bays*250).toLocaleString('en-US')+'/day upkeep.'
}
export function parkingPanel(s,d,book,{btn,row,field,choose}){
 if(!mainland.includes(d))return '<p>Car parking is available in mainland towns.</p>'
 const p=parkingPolicy(s.region,d),q=book?.summary(s.minute),b=localBudget(s,d,d?s.region.plots[d]:s.lots,book)
 const choice=(key,label,options)=>field(label,choose('park-'+key,options,choices[key].indexOf(p[key])))
 const consequence=['No curb parking.','Cycling access falls by 5 points.','Nature falls by 6 points and walkability by 1.','Walkability falls by 6 points.'][p.curb]
 const dollars=n=>'$'+Math.round(n).toLocaleString('en-US')
 return '<small>Curb allocation</small>'+choice('curb','Street use',curbLabels)+
  '<p>'+consequence+' Six permit spaces and six visitor bays cost $36k to stripe or change and $500/day to maintain. Restoring the street costs $12k.</p>'+
  '<hr><small>Public parking</small>'+
  choice('hourly','Visitors per hour',rates.map(x=>x?'$'+x:'Free'))+
  choice('permit','Monthly permit',permits.map(x=>x?'$'+x:'Free'))+
  '<p>Visitors pay for time parked. Resident permits cover public lots and curbs. Home garages and driveways are exempt.</p>'+
  (q?row('Visitor bays in use','<span id="visitorBays">'+q.occupied+' / '+q.capacity+'</span>')+row('Visits planned today',q.visits)+
   row('Average search',q.visits?(q.search/q.visits).toFixed(1)+' min':'—')+
   row('No space found',q.rejected+' / '+q.demand):'')+
  row('Daily meters · permits',dollars(b.visitorRevenue)+' · '+dollars(b.permitRevenue))+
  row('Daily upkeep',dollars(1000*b.upkeep))+
  '<hr><small>Apartment requirements</small>'+field('Bays / home','<input type="range" aria-label="Minimum bays per home" id="park-minimum" min="0" max="20" value="'+Math.round(p.minimum*20)+'"><output>'+p.minimum.toFixed(2)+'</output>')+
  '<p id="permitExample" aria-live="polite">'+minimumExample(p.minimum)+'</p>'+
  '<p>Existing homes keep their parking. Extra underground bays add $30k each and $250/day in upkeep. Larger requirements can make private projects unaffordable.</p>'+
  '<hr><small>Parking structures</small><p>Choose a parking lot, then select Multistory garage under Lot use. Three floors reserve 18 spaces. Six visitor bays occupy the top floor. Switch the design to apartments to reclaim the site.</p>'+
  btn('buildMenu','Build or convert a lot','action')+btn('cars','Cars & parking · See inside garages','action')
}

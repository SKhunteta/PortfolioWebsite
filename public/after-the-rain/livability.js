import {roadStress} from './roadEnvironment.js'
import {parkingEffects} from './parking.js'
import {station} from './fuel.js'
import {roadImpact} from './highways.js'
import {publicBenefits} from './communitySites.js'
import {coverage} from './bus.js'
import {edges} from './passage.js'
import {active,sectorFor} from './premises.js'

// Scenario baselines for amenities outside editable sites. North Basin (1)
// shares Alderton's services. Island access depends heavily on the ferries.
//                       school, care, walking, nature, culture, transport
const amenities=[
 [62,60,63,38,54,42],null,[48,39,39,57,35,23],[62,41,49,64,48,19],
 [51,43,45,75,36,20],[52,56,47,42,45,36],[39,31,55,68,41,13],[33,24,59,83,50,10]
]
const arts=new Set([1,3,24,26,35]) // books, galleries, records and live music
const points=n=>Math.round(Math.max(0,Math.min(100,n)))

// Scores describe access and perceived safety, not exam results, clinical
// outcomes or recorded crimes. Rent and jobs are separate migration inputs.
export function livability(s,d,metrics={}){
 if(!amenities[d])d=0
 const r=s.region||{},life=r.life?.[d]||{},works=r.works?.[d]
 const [school,care,walk,green,culture,travel]=amenities[d]
 const plots=(d?r.plots?.[d]:s.lots)||[]
 let clinics=0,venues=0,art=0,lights=0,vacant=0,paths=0,trees=0,parking=0,gas=0
 for(let i=0;i<plots.length;i++){
  const p=plots[i]
  if(!p)continue
  // Unbuilt expansion pads in Alderton are placeholders, not parking lots.
  if(!d&&i>=24&&p.style===6&&!p.newWork)continue
  if(p.style===4)trees+=5
  if(p.style===10)trees+=(p.health??100)/50
  trees+=p.trees||0
  if(p.light||p.style===11)lights++
  if(p.style===6)parking++
  if(station(p)===2)gas++
  if(p.art||p.style===13||p.style===5)art++
  if(p.cover||p.style===9||p.style===12)paths++
  if(p.vacancy)vacant++
  if(p.business&&arts.has(sectorFor(p.business-1)))venues++
  for(const b of p.tenants||[])if(active(b)){
   if(b.k===16)clinics++
   if(arts.has(b.k))venues++
  }
 }
 if(!d)for(const p of s.gardens||[])trees+=(p.health??100)/50
 const ferry=edges(d).reduce((n,i)=>n+(r.sea?.levels?.[i]||0),0)
 const bus=coverage((r.lines||[]).filter(l=>l?.id===d&&l.path?.length>=2&&l.stops?.length),d)
 const rail=r.rail?.[d]?20+(life.entry?5:0)+(life.early?4:0)+(s.transit||0)*4:0
 const transit=points(travel+rail+bus*1.6+Math.min(42,ferry*(d>=6?11:4)))
 const bike=(r.bikes?.lanes||[]).filter(l=>l.id===d).length
 const crossing=life.crossing?1:0
 const training=s.economy?.policy?.[d]?.[2]
 // Empty storefronts and poor lighting reduce the sense of safety on foot.
 // Route changes and traffic filters also affect pedestrian exposure.
 // Use the land-use drivers of Willow Lane traffic. Its live vehicle count
 // only updates when the player visits and would bias migration decisions.
 const valleyTraffic=d<6&&!life.filtered?5+(r.estates?.[d]||0)*2-(rail?3:0):0
 const traffic=d?valleyTraffic:Math.min(14,(metrics.jam||0)/2)
 const [education,access,music]=publicBenefits(s,d)
 const {open,works:closures,lifts}=roadImpact(r,d,plots)
 const curb=parkingEffects(r,d),stress=roadStress(s,d)
 const air=Math.round((stress.exhaust+stress.tires)/11)
 const noise=Math.round(stress.noise/10)
 const reclaimed=r.reclaimed?.[d]||0
 const factors={
  Education:points(school+education-noise+crossing*9+(life.rack?7:0)+(training?16:0)+bus*.4),
  Healthcare:points(care-air+Math.min(42,clinics*25)+transit*.22),
  'Street safety':points(57+Math.min(15,lights*3)-Math.min(20,vacant*5)-traffic-open*3-closures*2-lifts+crossing*9+(life.filtered?10:0)),
  Walkability:points(access+(d?walk+curb.walk:metrics.walk??walk)+reclaimed-curb.bike+crossing*10+(life.dry?8:0)+(works===2?5:0)+Math.min(14,paths*3+bike*2)-Math.min(18,parking*3)-traffic*.5-(d?open*3+lifts:0)),
  Nature:points(green+curb.nature-open*4-gas*3+Math.min(32,trees*1.2)+(works===1?10:works===2?-5:0)-(r.estates?.[d]||0)*4),
  Culture:points(music+(d?culture:metrics.culture??culture)+Math.min(35,venues*8+art*4)+(life.tables?6:0)),
  Transit:transit
 }
 const scores=Object.values(factors)
 return {score:points(scores.reduce((a,b)=>a+b,0)/scores.length),factors}
}

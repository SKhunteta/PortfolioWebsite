import {column,requests} from './sound.js'
import {localRoll} from './locals.js'
import {trafficRestricted} from './rail.js'
import {roster,pid} from './people.js'
import {postcards} from './postcards.js'
import {foodReport} from './groceries.js'
import {tenantFirm,trade} from './commerce.js'
import {serviceAt} from './housing.js'

const topics=['pipLives','nature','field','design','submit','housing','commerce','groceries','buses','board','metro','walkFlat','journal','neighbors','camera','ride','passage','airport','orca','yard','hydro','mail','east','town','scenic','westWalk','protect','station']
export function restoreGuide(s){
 const old=s.guide||{}
 const safe=n=>Number.isFinite(n)&&n>=0?n:0
 const hits=Object.fromEntries(topics.map(key=>[key,safe(old.hits?.[key])]))
 s.guide={elapsed:safe(old.elapsed),hits,muted:Array.isArray(old.muted)?old.muted.filter(k=>typeof k==='string').slice(-100):[],
  later:typeof old.later==='string'?old.later:'',resume:safe(old.resume)}
}
export function record(s,key){
 if(topics.includes(key))s.guide.hits[key]++
}
// Milestones let returning players move through the introductory suggestions
// quickly. There are no corresponding locks on controls.
export function recommend(s,id,recent=[]){
 const {hits:h,elapsed,muted,later,resume}=s.guide
 const built=s.taste.built.length||s.lots.some(p=>p.newWork)
 const familiar=built||s.awards.length||elapsed>=900
 const options=[]
 function add(key,go,pip,weight){
  if(muted.includes(key)||key===later&&resume>elapsed||recent.includes(key))return
  options.push({id:key,go,pip,weight:weight+(key===later?1000:0)})
 }
 if(!id&&!built&&!s.jobs.length){
  if(elapsed<300&&!h.design&&!h.mail&&!h.station)add('walk','station','Let’s start on foot. From the station we can see where the evening crowd goes.',94)
  if(!h.design)add('start','firstSite','That parking lot opposite the station is Terminal Yard. We can try a design there without spending anything.',90)
  else add('brief','mail','The minister wants people to stay awhile. Trees, art or shelter near the station could earn our first grant.',62)
 }
 if(!id&&(h.design||s.taste.built.some(p=>p.style<4))&&!s.found.includes('flat')&&!h.walkFlat)
  add('interior','insideHome','We can check the view from an apartment before we commission it.',67+Math.min(25,h.design*6))
 if(id===4&&!s.found.includes('westfork'))add('west','westWalk','The trail across the West Fork starts just beyond the mill. I can show you the crossing.',97)
 if(id&&!h.town)add('local','town','I found a few places worth a closer look here. Let’s take a walk.',85)
 if(!h.pipLives&&elapsed>=65)add('pipLives','pipLives','Tap a little robot on the street to learn its name. I can show you who’s nearby.',86)
 if(!h.nature&&elapsed>=100)add('watchWildlife','nature',id?'Try Crouch by a wet rock. When something moves, tap Inspect for a closer look.':'The seals sometimes know about a whale before we do. Watch the water with me.',83)
 if(!h.field&&(h.neighbors||elapsed>=360))add('streetNotes','field',id?'Someone here keeps a record of the rain. Shall we look?':'The hotel kept a photograph of the ice. I found the passenger book at the pier.',55)
 if(!h.neighbors&&(familiar||id))add('voices','neighbors','A few neighbors left notes for us. We could start with the people who live here.',78)
 if(s.people&&h.neighbors&&elapsed>=900&&!Object.values(s.people.pages).some(p=>p.star))
  add('favorites','ps-all','We could follow a neighbor through their day. Star someone to keep their journal handy.',60)
 if(!h.commerce&&(built||h.neighbors||elapsed>1400))add('trade','commerce','A bookseller is looking for a storefront. We can compare addresses without moving anyone upstairs.',58)
 if(id<6&&!s.region.lines.some(l=>l.id===id)&&(!h.buses||s.housing.areas[id].sites.some(r=>r.signers))&&(h.board||h.ride||elapsed>=1800||s.housing.areas[id].sites.some(r=>r.signers))){
  add('routes','buses','I mapped the homes beyond a bus stop’s reach. Want to try a route and see who it serves?',76+Math.min(20,h.board*5))
 }
 if(!h.housing&&(h.neighbors||elapsed>=1800))add('leases','housing','We can look at rents and see how many households have affordable homes.',54)
 if(!h.metro&&(elapsed>=3600||h.buses))add('region','metro','There are towns beyond the Quay. We can follow the railway on the map.',64)
 if(!h.hydro&&(elapsed>=7200||id===4))add('river','hydro','Rain changes the output at Stillwater. Want to see what the river could power?',62)
 if(!h.yard&&(elapsed>=7200||id===6))add('dock','yard','Bellhaven has room for a repair yard beside the fishing pier.',66)
 if(elapsed>=14400&&!h.journal)add('legacy','journal','The Journal has been following our decisions. Let’s see what changed.',72)
 for(const p of postcards){
  if(!p.here(id)||s.found.includes(p.id)||p.id==='hockey')continue
  const travel=['airport','crossing','island','car','metro'].includes(p.id)
  if(travel&&!id&&elapsed<3600&&!h.ride&&!h.metro)continue
  if(['bus','grocery','flat'].includes(p.id)&&!familiar)continue
  if(p.id==='spillway'&&id!==4)continue
  if(p.id==='night'&&elapsed<1800)continue
  if(p.id==='flat')continue
  if(p.id==='bus'&&h.buses)continue
  const photo=['orca','harbor','glacier','night'].includes(p.id)&&(h.camera>0||Object.keys(s.taste.photos).length>0)
  add('card-'+p.id,p.go,p.pip,photo?59:travel?32:18)
 }
 return options.sort((a,b)=>b.weight-a.weight)[0]
}

const given=['Noor','Tomás','Priya','Emi','Leah','Jonas','Bea','Ravi','Lin','Alma','Kofi','Sam','Jo','Ana','Nell','Will']
const owners=['Patel','Chen','Campos','Vega','James','Kim','Hansen','Fischer','Nakamura','Quinn','Williams','Singh','Cruz','Holm','Nguyen','Wells','Rivera','Martin','Ito','Davies','Tran','Greene','Scott','Park','Ng','Sato','Lopez','Brown','Okafor']
const byline=n=>given[n%given.length]+' '+owners[n%owners.length]

export const residentName=(s,h)=>roster(s)?.get(pid(h))?.name||byline(h.id)
// Use the lease ID so the voice at an address changes on turnover. Cottage
// households have fixed positions and no simulated tenancy record.
export function voices(s,coords,id,address,person){
 const area=s.housing.areas[id],stock=id?s.region.plots[id]:s.lots
 const report=foodReport(s,coords,id)
 const homes=area.sites.flatMap((r,i)=>{
  const h=person?(person.i===i?person.h:null):
   r.leases.find(h=>s.people?.pages?.[pid(h)]?.star)||r.leases[0]
  if(!h)return []
  const {x,z}=id?stock[i]:coords[i]
  return [{i,x,z,n:h.id,person:person?.id||roster(s)?.get(pid(h))?.id,who:person?.name||residentName(s,h),place:address(id,i),stress:h.stress,petition:r.signers}]
 })
 const list=homes.length?homes:report.points.map(({x,z},i)=>({x,z,n:id*103+i,who:byline(id*103+i),place:'Cottage '+(i+1)}))
 const notes=list.map(p=>{
  const {x,z,i}=p
  const served=serviceAt(s,id,x,z)
  const food=report.points.find(v=>v.x===x&&v.z===z)?.covered
  const firm=stock.find((q,j)=>tenantFirm(q,id)&&Math.hypot(x-(id?q:coords[j]).x,z-(id?q:coords[j]).z)<45)
  const answers=[]
  if(p.petition&&!served)answers.push(['We’ve signed for a stop close to home. Could you put one within 32 metres?', 'hBus'+i,'Plan their stop'])
  if(p.stress)answers.push(['My rent went up again. How many of the new flats will be affordable?', 'housing','Check rents'])
  const workplace=stock.flatMap(q=>q.tenants||[]).find(b=>b?.staff.includes(p.person))
  if(workplace&&workplace.owner===p.person)answers.push([workplace.bad>=2?'My business is struggling to make rent. Can the town help?':'I opened '+workplace.name+' here. Come by when you have time.','commerce','Review local businesses'])
  if(s.economy?.pressure[id]>=5)answers.push([workplace?'My new job is close to home. Can we keep it that way?':'New employers are coming in. I’m worried about the next rent increase.','housing','Review housing'])
  const topics=[]
  if(!food)topics.push(['I’d love to be able to walk home with groceries before the ice cream melts.','groceries','Find a site for a grocer'])
  if(!served&&id<6)topics.push(['A bus from this end of town would save us the walk to the station.',i==null?'buses':'hBus'+i,'Try a bus route'])
  if(!id&&i!=null&&!stock[i].protected&&!s.jobs.some(j=>j.i===i))topics.push(['I still give directions by this building. Can we keep it as the street changes?','hSite'+i,'Review preservation'])
  if(firm)topics.push(['I saw the new sign at '+tenantFirm(firm,id).name+'. Are they hiring?','commerce','See local jobs'])
  else topics.push(['I’d love another place to browse on rainy afternoons. Could we invite a bookseller?','commerce','Meet the businesses'])
  if(served)topics.push(['With transit here, I’m thinking about a trip to the airport.','airport','Visit the airport'])
  const [text,go,label]=answers[0]||topics[p.n%topics.length]
  return {...p,text,go,label}
 }).sort((a,b)=>(b.petition||0)-(a.petition||0)||Number(!!s.people?.pages?.[b.person]?.star)-Number(!!s.people?.pages?.[a.person]?.star))
 if(!person&&s.people){
  const candidates=id?localRoll[id].map(q=>roster(s).get(q.id)):[roster(s).get(s.people.cast[14])]
  const who=candidates.filter(q=>q?.status==='housed')[0]
  if(who){
   let [text,go,label]=requests[id]
   if(id===6&&s.region.industry.shop||id===4&&s.region.industry.storage||!id&&s.lots[2]?.newWork)
    [text,go,label]=['Come down when you have a minute. The street looks different now.','field','Take a walk']
   const at=notes.findIndex(n=>!n.petition)
   notes.splice(at<0?notes.length:at,0,{text,go,label,person:who.id,who:who.name,place:who.home})
  }
 }
 return notes
}
export function newspaper(s,coords,id,place,date,btn){
 const food=foodReport(s,coords,id),stock=id?s.region.plots[id]:s.lots
 const local=trade(stock,coords,id,food.points,s.region)
 const lines=s.region.lines.filter(l=>l.id===id).length
 const works=s.region.industry,area=s.housing.areas[id]
 const signed=area.sites.reduce((n,p)=>n+p.signers,0)
 let h='<div class="mast"><small>'+date+' &nbsp; / &nbsp; '+place+'</small><h2>The Alderton Journal</h2></div>'
 const story=(section,title,body,go,link)=>{h+='<article class="report"><small>'+section+'</small><h3>'+title+'</h3><p>'+body+'</p>'+btn(go,link+'  →','storyLink')+'</article>'}
 const [headline,copy]=column(s,id)
 story('From the street',headline,copy,'field','Take a field walk')
 if(trafficRestricted(s.region,id))story('Construction','Rail crews slow Main Street','Buses passing the station are running slower. '+(s.region.life[id].filtered?'Willow Lane remains closed to through traffic.':'Drivers are cutting through Willow Lane.')+' Normal speeds return when testing begins.','buses','Check bus routes')
 if(signed)story('Transport','Tenants call for a stop',signed+' signatures have been collected in '+place+'. Route planners are reviewing walking distances.','neighbors','Hear from tenants')
 else if(id<6)story('Transport',lines?'Local bus network reaches '+lines+(lines===1?' line':' lines'):'Transit planners seek a first route',area.wins?area.wins+' local transit campaigns have won service.':'Planners are comparing the homes served by different routes.','buses','Open route map')
 if(s.housing.news.some(item=>item.id===id))story('Housing','From the tenants’ desk',s.housing.news.find(item=>item.id===id).msg,'housing','Read the housing report')
 const report=s.economy?.news.find(n=>n.d===id)
 if(report)story('Business desk','From the high street',report.text,'commerce','Open local economy')
 if(local.branches.length)story('Trade','Local firms support '+local.jobs+' jobs',local.branches.map(b=>b.f.name).join(', ')+' contributed a projected $'+local.income+'k this budget period.','commerce','See local firms')
 else story('Trade','Independent shops seek premises','Local operators are considering street-level spaces in '+place+'.','commerce','Review proposals')
 if(food.homes)story('Daily life',food.homes===food.served?'Every mapped home has grocery access':(food.homes-food.served)+' homes beyond a grocer’s reach',food.served+' of '+food.homes+' households live within a store’s catchment.','groceries','See coverage')
 story('Stillwater',works.plant?'Turbines online at Stillwater':'Council weighs a new hydro plant',works.plant?(works.second?'Two units are':'One unit is')+' operating on the river.':'Engineers propose an 11 MW installation on the west bank.','hydro','Review hydropower')
 story('Bellhaven',works.yard?'Shipyard reports '+works.done+' completed contracts':'Shipwrights seek investment',works.yard?'The fishing pier is home to a working vessel lift.':'The proposed yard would refit vessels at the fishing pier.','yard','Visit the project')
 if(!id)story('Wildlife','From the waterfront','The promenade offers a view of the feeding grounds in the Sound.','orca','Go orca watching')
 if(s.weather===4)story('Weather','Snow settles over the valley','The glacier overlook is a short walk from Stillwater.','card-glacier','Head for the overlook')
 if(s.log.length)h+='<hr><small>From the city record</small>'+s.log.slice(0,4).map(l=>'<p>'+l.s+'<br><small>'+l.when+'</small></p>').join('')+btn('mail','Read letters','action')
 return h
}

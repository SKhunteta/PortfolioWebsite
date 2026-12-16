import {siteFront,siteZ} from './quay.js'
import {roster,encounter,record} from './people.js'
import {facilities,facility,mobility,improvements,worksDone} from './communitySites.js'
import {dateOf} from './calendar.js'
import {bookRoom} from './bookshop.js'
import {venueType,point} from './workplaces.js'
import {locate,stopsOf} from './bus.js'

const names=['Stay Loud','','The Picking Crew','Orchard Static','Blue Moraine','The Standbys','Second Shift','Lantern Walk']
const titles=['Borrowed Light','Seven Minutes Late','Cedar Under Glass','Soundings','Summer Freight','Outside the Breakwater','High Windows','Over the Pass']
const districtIds=[0,2,3,4,5,6,7]
const number=n=>Number.isSafeInteger(n)&&n>=0?n:0
const cache=new WeakMap()
export function restoreCommunity(s){
 const old=s.community?.v===1?s.community.towns:null
 s.community={v:1,towns:Array.from({length:8},(_,d)=>{
  if(d===1)return null
  const q=old?.[d]||{}
  const a={access:number(q.access)&31,festival:q.festival===true,band:names[d],members:[],history:[]}
  for(const key of ['shows','practice','fans','albums','apart','formed','festivalYear','reunions'])a[key]=number(q[key])
  if(Array.isArray(q.members))a.members=[...new Set(q.members.filter(n=>number(n)))].slice(0,3)
  if(Array.isArray(q.history))a.history=q.history.filter(v=>typeof v==='string'&&v.length<=120&&!/[<>]/.test(v)).slice(0,12)
  return a
 })}
 invalidate(s)
 for(const d of districtIds)lineup(s,d)
}
export const invalidate=s=>cache.delete(s)
function news(s,a,text){
 a.history.unshift('Day '+(s.day+1)+' · '+text)
 a.history.length=Math.min(12,a.history.length)
}
function lineup(s,d){
 const a=s.community.towns[d],all=roster(s)
 const eligible=p=>p?.status==='housed'&&p.d===d&&p.age>=18&&p.age<76&&p.role!==13&&
  (p.role<0||p.role>2)&&!p.post
 a.members=a.members.filter(id=>eligible(all.get(id)))
 const was=a.members.length
 if(a.members.length===3)return
 const pool=[...all.values()].filter(p=>eligible(p)&&!a.members.includes(p.id))
 pool.sort((p,q)=>Number(q.role===7)-Number(p.role===7)||Number(mobility(p)>=0)-Number(mobility(q)>=0)||p.id-q.id)
 for(const p of pool.slice(0,3-a.members.length))a.members.push(p.id)
 if(a.members.length>=2&&a.members.length>was){
  if(was<2){a.formed=s.day;a.apart=0}
  news(s,a,was<2?'First practice together':'New lineup')
 }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function homePoint(s,p,c){
 if(p.i<0)return p.id===1?{x:-24,z:-53}:p.d>=6?{x:8,z:-36+p.house*15}:{x:6.5,z:64+p.house%6*7}
 return p.d?s.region.plots[p.d][p.i]:c[p.i]
}
// Access estimates use the trip's actual endpoints and transit stops.
// Distances are in map metres, with longer trips on the valley slopes.
export function accessTrip(s,p,from,to){
 const d=p.d,aid=mobility(p)
 if(aid<0)return []
 const dist=distance(from,to)
 const needed=[]
 if((from.x*to.x<0||from.z*to.z<0&&from.x>0)&&aid!==2)needed.push(0)
 if(dist>48&&aid!==3&&Math.min(from.z,to.z)<-20)needed.push(1)
 if(dist>65&&([3,4,7].includes(d)||Math.max(from.x,to.x)>85))needed.push(2)
 if(to.steps||to.upper)needed.push(3)
 if(dist>[85,45,65,130][aid]||to.transit)needed.push(4)
 return needed.filter(i=>!worksDone(s,d,i)&&!(i===0&&to.crossing&&s.region.life[d]?.crossing))
}
export function accessibleBus(s,d,from,to){
 return worksDone(s,d,4)&&s.region.lines.some(l=>{
  if(l.id!==d)return false
  const stops=stopsOf(l).map(k=>locate(l.path,k))
  return stops.some(a=>distance(a,from)<=32&&stops.some(b=>b!==a&&distance(b,to)<=32))
 })
}
export function barriers(s,p,from,to){
 const gaps=accessTrip(s,p,from,to)
 if(gaps.length&&accessibleBus(s,p.d,from,to))return gaps.filter(i=>i===3)
 return gaps
}
const labelAt=(d,x,z,label)=>({d,x,z,label})
const level=p=>p.age<5?0:p.age<12?1:2
const sum=a=>a.reduce((n,v)=>n+v,0)
export function localDay(s,d,c){
 const people=roster(s)
 let memo=cache.get(s)
 if(!memo||memo.people!==people||memo.day!==s.day||memo.revision!==s.economy?.revision){
  memo={people,day:s.day,revision:s.economy?.revision,byTown:[]}
  cache.set(s,memo)
 }
 if(memo.byTown[d])return memo.byTown[d]
 const a=s.community.towns[d],sites=d?s.region.plots[d]:s.lots
 const campuses=[],rooms=[],stages=[],bars=[],stores=[],students=[],residents=[]
 const center=d?labelAt(d,7,6,'Town green'):labelAt(0,-57,15,'Ferry Green')
 const date=dateOf(s.day),week=date.getUTCDay(),weekday=week>0&&week<6
 const classes=weekday&&![6,7].includes(date.getUTCMonth())
 sites.forEach((p,i)=>{
  const f=facility(p,d),bar=venueType(p,d)==='bar'
  const shop=p.tenants?.some(b=>b?.k===26&&!b.opening)
  if(!f&&!bar&&!shop)return
  const v=d?p:c[i],angle=d?p.r*Math.PI/2:v.angle
  const r=f?5.6:(d?p.d/2:siteFront(v,p))+1.2
  const name=p.customName||f?.name||p.tenants?.[0]?.name||(bar?'The Rain Check':'Record shop')
  const spot={...labelAt(d,v.x+r*Math.sin(angle),(d?v.z:siteZ(v,p))+r*Math.cos(angle),name),angle,i,steps:bar||shop}
  if(bar){
   const room=bookRoom(p,d?null:v)
   bars.push({...spot,...point(room,.055*room.w,1.35),indoor:true})
  }
  if(shop)stores.push(spot)
  if(!f)return
  const k=facilities.indexOf(f)
  if(k<3)campuses.push({...spot,k,seats:f.seats,assigned:[]})
  else [rooms,stages,stores][k-3].push(spot)
 })
 // Existing schools serve the older streets. Keep background cohorts separate
 // from named children so they cannot be counted a second time.
 const ages=s.census.towns[d].ages
 const background=[sum(ages.slice(0,5)),sum(ages.slice(5,12)),sum(ages.slice(12,18))]
 const baseline=[[75,184,164],null,[120,225,195],[210,405,335],[150,300,245],[310,590,490],[22,44,36],[10,18,16]][d]
 const totals=baseline.map((seats,k)=>({seats,need:background[k],placed:Math.min(seats,background[k]),remaining:Math.max(0,background[k]-seats)}))
 for(const p of people.values())if(p.status==='housed'&&p.d===d){
  if(p.age<18)students.push(p)
  if(mobility(p)>=0)residents.push(p)
 }
 const enrollment=new Map(),groups=new Map(),teachers=new Map()
 const examples=Array.from({length:4},(_,k)=>residents.find(p=>mobility(p)===k)).filter(Boolean)
 if(classes&&campuses.length){
  const schools=campuses.filter(b=>b.k>0)
  for(const p of people.values()){
   if(teachers.size===schools.length)break
   if(p.d!==d||p.status!=='housed'||p.job!=='Teacher'||p.i<0||p.h?.commuteFrom!=null)continue
   if(sites.some(site=>site.tenants?.some(b=>b?.staff?.includes(p.id))))continue
   const b=schools[teachers.size]
   if(!barriers(s,p,homePoint(s,p,c),b).length)teachers.set(p.id,b)
  }
 }
 for(const p of students){
  const k=level(p),group=totals[k],from=homePoint(s,p,c)
  group.need++
  const choices=campuses.filter(b=>b.k===k&&b.assigned.length<b.seats).sort((a,b)=>distance(from,a)-distance(from,b))
  let place=choices.find(b=>!barriers(s,p,from,b).length)
  const original=d>=2&&d<=5?{...labelAt(d,-19,82,'Community school'),crossing:true}:
    {...center,label:facilities[k].name+' · neighborhood annex'}
  if(place)place.assigned.push(p.id)
  else if(group.placed<baseline[k]&&!barriers(s,p,from,original).length)place=original
  const blocked=!place&&(choices.length||group.placed<baseline[k])
  const attend=place&&(k?classes:weekday)
  const key=k+'-'+(place?.i??'local')
  if(place){
   group.placed++
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(p.id)
  }
  enrollment.set(p.id,{k,place,goal:place||choices[0]||original,attend,blocked,seat:(groups.get(key)?.length||1)-1})
 }
 for(const b of campuses){
  const g=totals[b.k]
  g.seats+=b.seats
  const fill=Math.min(b.seats-b.assigned.length,g.remaining)
  b.enrolled=b.assigned.length+fill
  g.placed+=fill
  g.remaining-=fill
 }
 const festival=a.festival&&date.getUTCMonth()===6&&date.getUTCDate()<=7&&week===6
 const show=festival||week===5||week===6||week===4&&!!(bars.length||stages.length)
 const venue=festival?center:show?(stages[0]||bars[s.day%bars.length]||center):(rooms[0]||center)
 const band=a.members.map(id=>people.get(id)).filter(p=>p?.status==='housed'&&p.d===d)
 const performers=band.filter(p=>!barriers(s,p,homePoint(s,p,c),venue).length)
 const live=performers.length>=2&&!a.apart&&(show||rooms.length>0||week===2)
 const audience=[],classrooms=[]
 if(live&&show)for(const p of people.values()){
  if(p.d===d&&p.age>=18&&p.status==='housed'&&!band.includes(p)&&p.id%9===s.day%9)audience.push(p.id)
  if(audience.length>=9)break
 }
 for(const ids of groups.values())if(enrollment.get(ids[0]).attend)classrooms.push({place:enrollment.get(ids[0]).place,ids:ids.slice(0,12)})
 return memo.byTown[d]={a,center,totals,groups,enrollment,students,residents,examples,teachers,classrooms,audience,campuses,rooms,stages,stores,bars,
  show,festival,venue,band,performers,live,classes,weekday}
}
export function communityNight(s,c){
 for(const d of districtIds){
  const {a,groups,enrollment,rooms,stages,stores,show,live,festival,performers}=localDay(s,d,c)
  for(const ids of groups.values())for(let j=1;j<ids.length;j+=2)
   if(enrollment.get(ids[j]).attend)encounter(s,ids[j-1],ids[j])
  if(a.apart){
   if(s.day>=a.apart&&a.members.length>=2){
    a.apart=0;a.reunions++;news(s,a,'Reunited for a new set')
   }
  }else if(live){
   if(show){
    a.shows++
    if(festival)a.festivalYear=dateOf(s.day).getUTCFullYear()
    const reach=1+Number(s.region.rail[d]||s.region.lines.some(l=>l.id===d))
    a.fans+=reach*(festival?40:stages.length?8:3)
    if(a.shows===1||festival)news(s,a,festival?'Headlined the summer festival':'First public show')
    if(a.shows%120===0){a.apart=s.day+42;news(s,a,'Split up after the last show')}
   }else{
    a.practice++
    if(a.practice%24===0){
     a.albums++
     const title=titles[(a.albums+d-1)%titles.length]+' · Vol. '+a.albums
     a.fans+=stores.length?65:12
     news(s,a,'Released '+title)
     for(const p of performers)record(s,p.id,'Released '+title+' with '+a.band+'.')
    }
   }
   encounter(s,performers[0].id,performers[1].id)
  }
 }
}
export function nextLineups(s){
 for(const d of districtIds)lineup(s,d)
 invalidate(s)
}
export function upgrade(s,d,i){
 const a=s.community.towns[d],festival=i===5
 const cost=festival?85:improvements[i]?.[1]
 if(!cost||s.cash<cost||(festival?a.festival:worksDone(s,d,i)))return false
 s.cash-=cost
 if(festival)a.festival=true
 else a.access|=1<<i
 invalidate(s)
 return true
}

export function schoolPlan(s,p,c,home){
 const v=localDay(s,p.d,c),e=v.enrollment.get(p.id)
 const start={t:0,to:home,label:'At home',how:'private'}
 const back={t:720,to:home,how:'private'}
 if(!e.attend){
  const label=!(e.k?v.classes:v.weekday)?'School break':e.blocked?'Learning at home · route barrier':
   e.k?'Learning at home · awaiting a seat':'Family care · awaiting a seat'
  return [start,{...back,label}]
 }
 const b=e.place,offset=(e.seat%7-3)*1.15,angle=b.angle??0
 const gate={...b,x:b.x+offset*Math.cos(angle),z:b.z-offset*Math.sin(angle)}
 const recess={...gate,x:gate.x+1.5*Math.sin(angle),z:gate.z+1.5*Math.cos(angle)}
 const arrive=[465,495,510][e.k],leave=[1010,890,920][e.k]
 return [start,{t:arrive-20,to:home,label:'On the way to '+b.label,how:'walk'},
  {t:arrive,to:gate,label:['Story circle','Reading together','Science lab'][e.k],how:'stay'},
  {t:700,to:gate,label:'Heading outside',how:'walk'},{t:703,to:recess,label:'Lunch with classmates',how:'stay'},
  {t:745,to:recess,label:'Returning to class',how:'walk'},
  {t:748,to:gate,label:['Quiet play','Art class','Music elective'][e.k],how:'stay'},
  {t:leave,to:gate,label:'Heading home',how:'walk'},{...back,t:leave+20,label:'Home after class'}]
}
export function eveningPlan(s,p,c,steps){
 if(!s.community||!steps.length||p.age<18||!roster(s))return steps
 const v=localDay(s,p.d,c),home=steps[0].to
 // Keep scheduled duties and late shifts intact.
 if(steps.at(-1).t>1240)return steps
 const i=v.performers.indexOf(p),music=v.live&&i>=0
 const fan=v.live&&v.show&&!v.band.includes(p)&&p.id%9===s.day%9
 const destination=music||fan||v.band.includes(p)&&!v.performers.includes(p)?v.venue:v.center
 const aid=mobility(p)
 if(!music&&!fan&&aid<0)return steps
 const gaps=barriers(s,p,homePoint(s,p,c),destination)
 if(gaps.length)return [...steps,{t:1245,to:home,how:'private',label:'Evening trip blocked · '+improvements[gaps[0]][0]}]
 const angle=destination.angle??0,offset=music?(i-(v.performers.length-1)/2)*1.6:(p.id%2?1:-1)*(3.5+p.id%5*.68)
 const depth=music?0:destination.indoor?1.6:2+(p.id%3)
 const to={...destination,x:destination.x+Math.cos(angle)*offset+Math.sin(angle)*depth,
  z:destination.z-Math.sin(angle)*offset+Math.cos(angle)*depth}
 const label=music?(v.show?'Performing with ':'Rehearsing with ')+v.a.band:fan?'Listening to '+v.a.band:'Evening at '+to.label
 return [...steps,{t:1245,to:home,label:'Heading to '+to.label,how:'walk'},
  {t:1260,to,label,how:'stay',music:music?i:undefined,facing:angle+(music?0:Math.PI)},
  {t:1320,to,label:'Heading home',how:'walk'},{t:1335,to:home,label:'Home for the night',how:'private'}]
}

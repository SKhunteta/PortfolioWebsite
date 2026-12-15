import {syncVehicles} from './vehicles.js'
import {locals,localById,wants,cottageRelation} from './locals.js'
import {serviceAt as hasService} from './housing.js'
// Resident numbers are separate from lease numbers. The low two bits identify
// family members. Number 1 is an incumbent in the existing island population.
import {dayTrips} from './valley.js'
const cast=[
 [11,'Maya Chen',34,'Marine engineer','Sketches the west shore on the back of old tickets. Sings the high part of a duet.',0,4],
 [18,'Leon Brooks',46,'Electrician','Does the crossword in pen. Thursday is pizza night with his daughter.',2,2],
 [-1,'Nell Ward',62,'Bookseller','Carries two folders of sheet music. The second belongs to Maya.',4,3],
 [0,'Anika Patel',31,'Baker','Checks the tide before the first batch comes out.',6,4],
 [1,'Kit Rivera',27,'Illustrator','Draws the same station from a different angle each Friday.',8,5],
 [3,'Arthur Okafor',71,'Retired surveyor','Counts the crows on the overhead wires.',10,0],
 [4,'Inés Vega',39,'Archivist','Collects photos of shop signs before they disappear.',12,3],
 [5,'Dev Singh',25,'Sound technician','Records the chime of every new train.',14,2],
 [6,'Fiona Ng',55,'Florist','Brings a cutting to the weekly plant swap.',16,1],
 [7,'Luis Campos',36,'Bookbinder','Mends strangers’ paperbacks on the lunch break.',18,4],
 [9,'Astrid Holm',68,'Retired conductor','Still checks the station clock against a pocket watch.',20,5],
 [12,'Hana Sato',28,'Planner','Takes the long way past the water when the sky clears.',22,0],
 [13,'Eli James',42,'Carpenter','Knows which waterfront bench gets the last of the sun.',24,3],
 [14,'Noor Ali',32,'Bar manager','Trades vinyl with the other regulars after closing.',26,2],
 [15,'June Kim',48,'Teacher','Maps the dry routes to school with the class.',28,1],
 [16,'Rafael Cruz',59,'Photographer','Waits for the rain to stop before opening the shutter.',30,4]
]
const first='Asha Rowan Sora Hazel Nina Dani River Ari Jess Anton Quinn Jean Beatrice Ian Jan Farah Cal Jae Jo Alice Noor Jasper Lou Ella Iris Arturo Sam Daria Mina Hana Niko Luca Mateo Ava Joelle Emmett Lena Emi Isaac Rae Eli Luca Ana Theo Tara Zoya David Finn Mari'.split(' ')
const last='Patel Chen Campos Vega James Kim Hansen Fischer Nakamura Quinn Williams Singh Cruz Holm Nguyen Wells Rivera Martin Ito Davies Tran Greene Scott Park Ng Sato Lopez Brown Okafor'.split(' ')
const jobs=['Electrician','Cook','Teacher','Planner','Bookseller','Designer','Carpenter','Courier','Nurse','Translator','Photographer','Baker','Mechanic','Accountant','Librarian']
const habits=['Saves the window seat for the ride home.','Watches the tide before breakfast.','Stops for a paper on the way to work.','Takes a photo of the same corner each week.','Prefers a sheltered walk in the rain.','Shares lunch with the local crows.','Keeps a list of gardens worth revisiting.','Looks for a quiet bench after work.']
const num=n=>Number.isSafeInteger(n)&&n>=0&&n<4e9
const str=(v,n=100)=>typeof v==='string'?v.replace(/[<>]/g,'').slice(0,n):''
const seed=i=>Math.imul(i^0x387ac,2654435761)>>>0
export const placeName=d=>dayTrips[d]||'Alderton Quay'
// A child may later take over the contract. Lease identity stays fixed.
const contacts=new WeakMap()
export const pid=h=>contacts.get(h)??h.id*4
const householdKey=id=>Math.floor(id/4)
export function relatives(s,p){
 if(p.id===1)return []
 if(localById.has(p.id))return [...roster(s).values()].filter(q=>cottageRelation(p,q))
 return [...roster(s).values()].filter(q=>q.id!==p.id&&householdKey(q.id)===householdKey(p.id))
}
export function relation(a,b){
 if(localById.has(a.id))return cottageRelation(a,b)
 const level=p=>Math.max(0,p.part-1)
 const gap=level(a)-level(b)
 return ['Grandchild','Child','Partner','Parent','Grandparent'][gap+2]
}
export function former(s,d,i){
 return [...roster(s).values()].filter(p=>s.people.pages[p.id]?.past?.some(item=>item[0]===d&&item[1]===i))
}
export const dayLabel=n=>new Date(Date.UTC(2042,10,13+n)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
export const clock=m=>[Math.floor(m/60)%24,Math.floor(m%60)].map(n=>String(n).padStart(2,'0')).join(':')
const population=new WeakMap()
export const roster=s=>population.get(s)
// A same-day move or a final lease ending can also remove a person from
// the roster. Keep the date until the next day even for unvisited residents.
export const diedAt=(s,p,day=s.day)=>s.people.pages[p.id]?.died===day
export const entry=(s,id)=>s.people.pages[id]??=( {events:[]} )
export function record(s,id,text){
 const e=entry(s,id),events=e.events
 if(events[0]?.[1]===text&&events[0][0]===s.day)return
 events.unshift([s.day,text]);events.length=Math.min(events.length,14)
 if(e.star&&!e.muted)e.unread=true
}
export function meet(s,id,place){
 const e=entry(s,id)
 if(!e.met)e.met=[s.day,place]
 const p=roster(s).get(id)
 if(p?.status==='housed')Object.assign(e,{origin:p.origin,status:p.status,site:p.site,home:p.home,work:p.job,access:p.access,...(num(p.i)?{d:p.d,i:p.i}:{})})
 e.unread=false
}
function readPage(v){
 const e={events:[]}
 for(const k of ['star','muted','unread'])if(v[k]===true)e[k]=true
 for(const k of ['home','site','work','status','memo','access'])if(v[k])e[k]=str(v[k],180)
 for(const k of ['origin','seen','left','born','collegeAge'])if(num(v[k]))e[k]=v[k]
 if(Array.isArray(v.past))e.past=v.past.filter(r=>Array.isArray(r)&&r.length===4&&num(r[0])&&num(r[1])&&num(r[2])&&typeof r[3]==='string').slice(0,10).map(([d,i,t,l])=>[d,i,t,str(l)])
 if(num(v.d)&&num(v.i)){e.d=v.d;e.i=v.i}
 if(num(v.died))e.died=v.died
 if(Array.isArray(v.met)&&num(v.met[0]))e.met=[v.met[0],str(v.met[1])]
 if(Array.isArray(v.events))e.events=v.events.filter(r=>Array.isArray(r)&&num(r[0])&&typeof r[1]==='string').slice(0,14).map(([d,t])=>[d,str(t,180)])
 return e
}
export function initPeople(s,coords){
 const old=s.people?.v===1?s.people:null
 const book=s.people={v:1,cast:[],pages:{},photos:[],ties:{},service:[1,2].includes(old?.service)?old.service:0,hold:old?.hold===true,serial:num(old?.serial)?old.serial:0}
 if(old){
  for(const [key,v] of Object.entries(old.pages||{}))if((num(+key)||localById.has(+key))&&+key&&v&&typeof v==='object')book.pages[+key]=readPage(v)
  for(const [key,v] of Object.entries(old.ties||{}))if(/^\d+-\d+$/.test(key)&&num(v?.day)&&num(v.count))book.ties[key]={day:v.day,count:v.count}
  if(Array.isArray(old.photos))book.photos=old.photos.filter(p=>(num(p?.id)||localById.has(p?.id))&&num(p.day)&&typeof p.img==='string'&&p.img.length<180000&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p.img)).slice(0,12).map(p=>({id:p.id,day:p.day,img:p.img,place:str(p.place)}))
 }
 const sites=s.housing.areas[0].sites
 for(const [j,[i]] of cast.entries()){
  const prior=old?.cast?.[j]
  const id=i<0?1:old?prior:sites[i]?.leases[0]?.id*4
  book.cast.push(num(id)&&id&&!book.cast.includes(id)?id:0)
 }
 syncPeople(s,coords)
}
export function personal(s,id,origin,h,born){
 const role=s.people.cast.indexOf(id),c=cast[role],family=Math.floor(id/4),part=id%4,u=seed(id)
 const local=localById.get(id)
 if(local){
  const age=local.age+Math.floor(Math.max(0,s.day-origin)/365.2425)
  return {...local,part:0,role:-1,age,job:age>=66?'Retired '+local.job.toLowerCase():local.job,model:u%33,pip:(u>>>9)%6}
 }
 const kin=cast[s.people.cast.indexOf(family*4)]
 const surname=kin?.[1].split(' ').at(-1)||last[family%last.length]
 const name=c?.[1]||(role<0&&part===2&&kin===cast[1]?'Lily':first[(u>>>9)%first.length])+' '+surname
 const head=!c&&!part,student=head&&num(h?.studentUntil)&&h.studentUntil>=s.day&&h.graduated!==true
 const base=c?.[2]??(part===3?-20:part===2?8+u%7:head&&num(h?.collegeAge)?h.collegeAge:32+u%26)
 const years=Math.max(0,Math.floor((s.day-origin+(u%365))/365.2425))
 const age=born===undefined?base+years:Math.floor((s.day-born)/365.2425)
 const trade=head&&typeof h?.occupation==='string'&&/^[^<>]{1,49}$/.test(h.occupation)?h.occupation:null
 const job=student?'University student':c?.[3]??trade??jobs[(u>>>8)%jobs.length]
 const title=age<5?'At home':age>=66&&!job.startsWith('Retired')?'Retired '+job.toLowerCase():age<18?'Student':job
 return {id,role,name,age,want:wants[role],job:title,habit:c?.[4]??habits[u%habits.length],model:c?.[5]??(u>>>13)%33,pip:c?.[6]??(u>>>18)%6,part,...(born===undefined?{}:{born})}
}
// One stable slot each for a child and grandchild. A deterministic date
// travels with the lease through moves, displacement, skips and reloads.
function births(h,slot,day){
 const start=h.arrivalDay,key=h.id*4
 const initial=slot===1||slot===0||(!h.collegeAge&&h.id%7===0)
 if(!initial){
  const roll=seed(h.id^0x594bd)>>>8
  const age=cast[slot]?.[2]??h.collegeAge??32+seed(key)%26
  const due=start+(h.collegeAge?2557:180)+roll%3653
  // Never add backdated children to an existing save.
  if(!num(h.birthDay)&&roll%100<48&&day<=due&&age+(due-start)/365.2425<44)h.birthDay=due
  if(!num(h.birthDay)||h.birthDay<start+180||h.birthDay>start+6210||day<h.birthDay)return []
 }
 const born=initial?undefined:h.birthDay
 // Preserve the original 20-year milestone for established saves and the
 // two featured families. New families reach it on different dates.
 if(initial&&day===start&&slot!==0&&slot!==1)h.grandDay=start+5844+(seed(key+3)>>>8)%2922
 const grand=initial?(num(h.grandDay)&&h.grandDay>=start+5844&&h.grandDay<=start+8766?h.grandDay:start+7305)
  :born+8036+(seed(key+3)>>>8)%4383
 return day>=grand?[born,grand]:[born]
}
// Index leases once per housing change, never per frame. Only visited people,
// regulars and households with a change need a journal record in the save.
export function syncPeople(s,coords,undo=false){
 const book=s.people,all=new Map(),old=undo?null:population.get(s)
 function add(id,home,born,familyBirth=false){
  let e=book.pages[id]
  const origin=e?.origin??home.h?.arrivalDay??old?.get(id)?.origin??s.day
  const p={...personal(s,id,origin,home.h,born),...home,origin}
  const life=81+seed(id)%16
  if(p.age>=life||e?.died!==undefined){
   if(!e&&!old?.has(id)&&p.role<0&&!localById.has(id))return
   e=entry(s,id)
   e.origin=origin
   if(e.died===undefined){
    e.died=s.day
    record(s,id,'Remembered at age '+life+'.')
   }
   e.status='remembered';e.home??=home.home
   all.set(id,{...p,age:life,h:null,members:[],status:'remembered',home:e.home})
   return
  }
  if(home.status==='seeking')p.home=e?.home||old?.get(id)?.home||placeName(home.d)
  all.set(id,p)
  if(!e&&p.role<0&&!old?.has(id)&&!localById.has(id)&&born===undefined&&!home.h?.collegeAge&&!familyBirth)return
  if(!e&&!familyBirth&&old?.get(id)?.site===home.site&&old.get(id).status===home.status&&!(p.age===18&&old.get(id).age===17))return
  e=entry(s,id);e.origin=origin
  if(born!==undefined)e.born=born
  if(!p.part&&home.h?.collegeAge)e.collegeAge=home.h.collegeAge
  const prev=e.status||old?.get(id)?.status,prior=e.home||old?.get(id)?.home
  if(prev==='housed'&&(home.status==='seeking'||e.site&&e.site!==p.site||!p.d&&num(e.i)&&e.i!==p.i)){
   const d=e.d??old?.get(id)?.d,i=e.i??old?.get(id)?.i
   if(num(d)&&num(i)){
    e.past=[[d,i,s.day,prior],...(e.past||[])].slice(0,10)
   }
  }
  if(home.status==='seeking'){
   if(prev!=='seeking')record(s,id,'Looking for a new home after leaving '+(prior||placeName(home.d))+'.')
   p.home=prior||placeName(home.d)
  }else{
   if(prev==='seeking'||e.site&&(e.site!==p.site||!p.d&&num(e.i)&&e.i!==p.i))record(s,id,'Moved from '+(prior||placeName(home.d))+' to '+p.home+'.')
   e.home=p.home;e.site=p.site
   if(num(p.i)){e.d=p.d;e.i=p.i}
   if(home.access!==undefined){
    if(e.access&&e.access!==home.access)record(s,id,home.access==='yes'?'Transit now serves '+p.home+'.':'Lost transit access at '+p.home+'.')
    e.access=home.access
   }
  }
  if(p.age>=66&&e.work&&p.job!==e.work)record(s,id,'Retired from work as '+e.work+'.')
  if((e.work==='Student'||old?.get(id)?.age===17&&p.age===18)&&p.job!=='Student'&&e.work!==p.job)record(s,id,'Finished school and started work as '+p.job+'.')
  if(e.work==='University student'&&p.job!==e.work)record(s,id,'Graduated and found work in '+placeName(p.d)+'.')
  e.work=p.job;e.status=home.status
  if(home.status==='seeking')e.home=p.home
  delete e.left
 }
 function household(h,home){
  if(!num(h.arrivalDay)||h.arrivalDay>s.day)h.arrivalDay=s.day
  const key=h.id*4,slot=book.cast.indexOf(key)
  if(slot<0&&num(h.studentUntil)&&h.studentUntil>h.arrivalDay)h.collegeAge=18+seed(key)%5
  else if(slot>=0||!num(h.collegeAge)||h.collegeAge<18||h.collegeAge>22)delete h.collegeAge
  const members=[key]
  if(slot===0||!h.collegeAge&&h.id%5===0)members.push(key+1)
  const dates=births(h,slot,s.day)
  for(let j=0;j<dates.length;j++)members.push(key+2+j)
  const familyBirth=dates.includes(s.day)
  for(const id of members)add(id,{...home,h,members},dates[id-key-2],familyBirth)
  const living=members.filter(id=>all.get(id)&&all.get(id).status!=='remembered')
  for(const id of living)all.get(id).members=living
  if(living.length)contacts.set(h,living[0])
  if(familyBirth)for(const id of living){
   const p=all.get(id)
   if(p.born!==s.day||!old||old.has(id))continue
   record(s,id,'Born in '+placeName(home.d)+'.')
   for(const k of living)if(k!==id)record(s,k,p.name+' joined the family.')
  }
  return living.length>0
 }
 s.housing.areas.forEach((area,d)=>area.sites.forEach((r,i)=>{
  if(!r.leases.length)return
  if(!num(r.addressId)||!r.addressId)r.addressId=++book.serial
  const at=d?s.region.plots[d][i]:coords[i]
  if(!at)return
  const home=(d?at:s.lots[i]).customName||(d?placeName(d)+' · '+(i+1):at.name)
  const access=hasService(s,d,at.x,at.z)?'yes':'no'
  r.leases=r.leases.filter(h=>household(h,{status:'housed',site:String(r.addressId),home,d,i,access}))
 }))
 s.housing.queue=s.housing.queue.filter(h=>household(h,{status:'seeking',d:h.from}))
 for(const {d,id,house} of locals){
  add(id,{home:placeName(d)+' · Cottage '+(house+1),site:'cottage'+id,d,i:-1,status:'housed',members:[id]})
 }
 add(1,{home:'Lantern Walk · Spruce Narrows',site:'lantern',d:7,i:-1,status:'housed',members:[1]})
 for(const [key,e] of Object.entries(book.pages)){
  const id=+key
  if(all.has(id))continue
  if(e.died!==s.day&&!e.star&&!e.met&&!e.memo&&!book.cast.includes(id)&&!book.pages[Math.floor(id/4)*4]?.met&&!book.photos.some(x=>x.id===id)){delete book.pages[id];continue}
  if(e.died!==undefined){
   all.set(id,{...personal({...s,day:e.died},id,e.origin||0,e,e.born),age:81+seed(id)%16,home:e.home,status:'remembered',members:[]})
   continue
  }
  if(e.left===undefined){
   if(e.status==='housed'&&num(e.d)&&num(e.i))e.past=[[e.d,e.i,s.day,e.home],...(e.past||[])].slice(0,10)
   e.left=s.day;record(s,id,e.status==='seeking'?'Left the district after eight periods without a new home.':'Moved away from '+(e.home||'the Sound')+'.')}
  e.status='away'
  all.set(id,{...personal({...s,day:e.left},id,e.origin||0,e,e.born),home:e.home,status:'away',members:[]})
 }
 population.set(s,all)
 if(s.region.plots)syncVehicles(s,all)
}
export const linkKey=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b)
export function friends(s,id){
 const out=[]
 for(const [k,v] of Object.entries(s.people.ties)){
  const [a,b]=k.split('-').map(Number)
  if(id===a||id===b)out.push({person:roster(s).get(id===a?b:a),count:v.count})
 }
 return out.filter(v=>v.person)
}
// Social ties form only once per day per pair, independent of the camera.
export function encounter(s,a,b){
 if(a===b)return
 const key=linkKey(a,b),v=s.people.ties[key]??={count:0,day:-1}
 if(v.day>=s.day)return
 v.day=s.day;v.count++
 if(v.count===1||v.count===3)for(const [x,y] of [[a,b],[b,a]])record(s,x,(v.count===1?'Met ':'Became friends with ')+roster(s).get(y).name+'.')
}

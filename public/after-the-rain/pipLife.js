import {roster,personal,placeName,dayLabel,record} from './people.js'
import {localById,cottageRelation} from './locals.js'
import {siteFront,siteZ} from './quay.js'

// Never reuse a dead resident's number for a new pairing. Keep the old door
// coordinates, too. Addresses move and plots can disappear between visits.
const limit=128
const valid=id=>Number.isSafeInteger(id)&&id>0&&(id<4e9||localById.has(id))
const day=(n,now)=>Number.isSafeInteger(n)&&n>=0&&n<=now
const point=v=>Number.isFinite(v)&&Math.abs(v)<1000
const alive=p=>p?.status==='housed'||p?.status==='seeking'
const sources=new WeakMap()
function source(s,v){
 if(!sources.has(v))sources.set(v,{...personal({people:s.people,day:v.day},v.id,v.origin,null,v.born),
  origin:v.origin,status:'remembered',d:v.d})
 return sources.get(v)
}
export function archives(s){return s.pipLife.map(v=>source(s,v))}
function home(s,p,coords){
 const page=s.people.pages[p.id]
 const cottage=localById.get(p.id)
 if(cottage){
  const {d,house:i}=cottage
  return d>=6?{d,x:8,z:-36+i*15}:{d,x:6.5,z:64+i%6*7}
 }
 if(p.id===1)return {d:7,x:-24,z:-53}
 const district=page?.d??p.d??0,i=page?.i??p.i
 const d=day(district,7)&&district!==1?district:0
 const at=d?s.region.plots[d]?.[i]:coords?.[i],lot=d?at:s.lots[i]
 if(!at||!lot)return {d,x:d>=6?-38:6.5,z:12}
 const a=d?lot.r*Math.PI/2:at.angle,offset=(d?lot.d/2:siteFront(at,lot))+1.25
 return {d,x:at.x+Math.sin(a)*offset,z:(d?at.z:siteZ(at,lot))+Math.cos(a)*offset}
}
function kin(s,id){
 const people=roster(s)
 if(id===1)return
 if(localById.has(id)){
  const p=localById.get(id)
  if(p.house>1)return
  const q=people.get(id+(p.house===0?4:-4))
  if(alive(q)&&cottageRelation(p,q))return q
  return
 }
 const h=id-id%4
 for(const index of [2,1,0,3]){
  const p=people.get(h+index)
  if(p&&p.id!==id&&alive(p))return p
 }
}
function choose(s,v,announce){
 const next=kin(s,v.id)
 if(next){
  v.heir=next.id
  if(announce)record(s,next.id,'The Pip who lived with '+source(s,v).name+' joined this household.')
  return
 }
 // A family friend who still lives here can offer another home.
 const people=roster(s)
 for(const [pair,link] of Object.entries(s.people.ties)){
  if(link.count<3)continue
  const [a,b]=pair.split('-').map(Number)
  if(a!==v.id&&b!==v.id)continue
  const friend=people.get(a===v.id?b:a)
  if(alive(friend)){
   v.heir=friend.id
   if(announce)record(s,friend.id,'Took in the Pip of an old friend, '+source(s,v).name+'.')
   return
  }
 }
 v.heir=0
}
const civic=id=>((Math.imul(id,2654435761)>>>16)%2)===0
export function legacy(s,id){
 const v=s.pipLife.find(r=>r.id===id)
 if(!v)return ''
 const person=source(s,v),heir=roster(s).get(v.heir)
 const now=alive(heir)?'Now lives with '+heir.name+'.':civic(id)?'Now checks public chargers in '+placeName(v.d)+'.':'Now lives independently in '+placeName(v.d)+'.'
 return person.name+' died on '+dayLabel(v.day)+'. '+now+' On Sunday mornings this Pip returns to the old neighborhood.'
}
export function restore(s,coords){
 const old=s.pipLife,ids=new Set()
 s.pipLife=[]
 if(Array.isArray(old))for(const v of old.slice(0,limit)){
  if(!valid(v?.id)||ids.has(v.id)||!day(v.day,s.day)||!day(v.origin,v.day)||!day(v.d,7)||v.d===1||!point(v.x)||!point(v.z))continue
  const p=roster(s).get(v.id)
  if(p&&p.status!=='remembered')continue
  ids.add(v.id)
  const item={id:v.id,day:v.day,origin:v.origin,d:v.d,x:v.x,z:v.z,heir:valid(v.heir)?v.heir:0}
  if(day(v.born,v.day))item.born=v.born
  s.pipLife.push(item)
 }
 daily(s,coords,true)
}
// Called after the demographic rollover and before the next rental cycle.
// A resident moving away, losing a lease or retiring never triggers a handoff.
export function daily(s,coords,loading=false){
 const people=roster(s),list=s.pipLife
 for(const v of list)if(v.heir&&!alive(people.get(v.heir)))choose(s,v,!loading)
 const seen=new Set(list.map(v=>v.id))
 let added=false
 for(const [key,page] of Object.entries(s.people.pages)){
  if(!day(page.died,s.day)||!loading&&page.died!==s.day)continue
  const id=+key,p=people.get(id)
  if(!valid(id)||seen.has(id)||p?.status!=='remembered')continue
  const v={id,day:page.died,origin:page.origin??0,...home(s,p,coords)}
  if(p.born!==undefined)v.born=p.born
  choose(s,v,!loading)
  list.push(v)
  added=true
 }
 if(!added)return
 // Keep the original cast, known households and named Pips ahead of passersby.
 const weight=v=>s.people.cast.includes(v.id)?4:s.pipNames?.[v.id]||s.people.pages[v.id]?.star?3:
  s.people.pages[v.id]?.met?2:localById.has(v.id)?1:0
 list.sort((a,b)=>weight(b)-weight(a)||b.day-a.day||a.id-b.id)
 if(list.length>limit)list.length=limit
}
export function survivors(ctx){
 const {s,d,pos,units,stations,coords,blocked}=ctx,result=[]
 if(!s.pipLife?.length)return result
 // Opening day, 13 November 2042, is a Thursday.
 const visiting=s.day%7===3&&s.minute>=480&&s.minute<690
 const people=roster(s),visible=new Map(units.map(u=>[u.p.id,u]))
 for(const v of s.pipLife){
  if(visible.has(v.id))continue
  const heir=people.get(v.heir)
  let anchor,history
  if(visiting){
   if(d!==v.d)continue
   anchor=v;history='Visiting the old neighborhood'
  }else if(alive(heir)){
   const nearby=visible.get(v.heir)
   if(nearby){
    // Walk behind the new companion rather than sharing its position.
    anchor={x:nearby.x-1.45*Math.sin(nearby.a),z:nearby.z-1.45*Math.cos(nearby.a),a:nearby.a,y:nearby.y,inside:nearby.inside}
    history='Out with '+heir.name
   }else{
    if(heir.d!==d)continue
    anchor=home(s,heir,coords);history='Waiting for '+heir.name
   }
  }else{
   if(d!==v.d)continue
   if(civic(v.id)&&stations.length){
    anchor=stations[(v.id+Math.floor(s.minute/240))%stations.length]
    history='Checking the public charging station'
   }else{
    // Independent Pips have a daytime routine of their own. Dawn and dusk
    // bring them back to the neighborhood even if the old home is gone.
    const daylight=s.minute>=510&&s.minute<1050
    const route=d>=6?[[8,0],[-38,5],[-38,-28]]:d?[[6.5,22],[-6.5,10],[6.5,-32]]:[[-60,21],[-60,-26],[8,21],[44,21]]
    const [x,z]=route[(v.id+s.day)%route.length]
    anchor=daylight?{x,z}:v
    history=daylight?'On an independent walk':'Back in the neighborhood'
   }
  }
  const angle=v.id*2.4
  const r=anchor===v||!alive(heir)?1.25+(v.id%6)*.6:0
  const x=anchor.x+Math.sin(angle)*r,z=anchor.z+Math.cos(angle)*r
  if(Math.hypot(pos.x-x,pos.z-z)>42||blocked(x,z)||result.some(q=>Math.hypot(q.x-x,q.z-z)<.8))continue
  result.push({p:source(s,v),x,y:anchor.y??.075,z,a:anchor.a??angle,inside:!!anchor.inside,task:'legacy',history})
  if(result.length===6)break
 }
 return result
}

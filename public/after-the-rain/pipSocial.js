import {encounter,roster} from './people.js'
import {antennaTilt,replyDelay} from './robotMotion.js'
import {profile} from './pips.js'

// Keep one shared record per pair. A passing greeting is transient until
// both Pips actually get close. Meetings count on distinct civic days.
const limit=192,scenes=new WeakMap()
const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=0xffffffff
const key=(a,b)=>a<b?a+'-'+b:b+'-'+a
const clean=name=>typeof name==='string'?Array.from(name.replace(/[<>\x00-\x1f]/g,'').trim()).slice(0,24).join(''):''
export function restore(s){
 const old=s.pipFriends,seen=new Set()
 scenes.delete(s)
 s.pipFriends=[]
 if(!Array.isArray(old))return
 for(const v of old.slice(0,limit)){
  if(!valid(v?.a)||!valid(v.b)||v.a===v.b||!valid(v.count)||!Number.isSafeInteger(v.day)||v.day<0||v.day>s.day)continue
  const k=key(v.a,v.b),an=clean(v.an),bn=clean(v.bn)
  if(seen.has(k)||!an||!bn)continue
  seen.add(k)
  s.pipFriends.push({a:v.a,b:v.b,an,bn,day:v.day,count:Math.min(v.count,v.day+1)})
 }
}
export function friends(s,id){
 const list=[]
 for(const v of s.pipFriends||[]){
  if(v.a!==id&&v.b!==id)continue
  const other=v.a===id?v.b:v.a
  const p=roster(s)?.get(other)
  const name=p?profile(s,p).name:s.pipNames?.[other]||(v.a===id?v.bn:v.an)
  list.push({id:other,name,day:v.day,count:v.count})
 }
 return list.sort((a,b)=>b.count-a.count||b.day-a.day)
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const here=u=>Number.isFinite(u.loc?.x)&&Number.isFinite(u.loc.z)?u.loc:u
function greet({s,t,pos,tone},scene,pair,u,v){
 const {a,b}=pair
 const k=key(a,b),links=s.pipFriends
 const i=links.findIndex(l=>key(l.a,l.b)===k)
 const prior=i<0?null:links.splice(i,1)[0]
 const count=prior?prior.count+(prior.day<s.day):1
 links.unshift({a,b,an:u.profile.name,bn:v.profile.name,day:s.day,count})
 if(links.length>limit)links.pop()
 pair.met=t
 // A reunion within earshot can introduce the two people, too.
 const people=roster(s)
 if(count>=2&&dist(u,v)<3&&people?.get(u.p.id)?.status==='housed'&&people.get(v.p.id)?.status==='housed'){
  encounter(s,u.p.id,v.p.id)
 }
 if(tone&&pos&&t>=scene.sound&&dist(pos,here(u))<10){
  scene.sound=t+6
  tone(780+u.profile.k*60,.016,.12)
  tone(880+v.profile.k*60,.014,.16,replyDelay)
 }
}
function join({s,t,blocked},scene,byId){
 const ready=Array.from(byId.values()).filter(u=>!(scene.cool.get(u.profile.id)>t))
 const known=new Set(s.pipFriends.map(v=>key(v.a,v.b)))
 for(let i=0;i<ready.length;i++){
  const u=ready[i],a=u.profile.id
  if(scene.cool.has(a))continue
  let choice=null,best=Infinity
  for(let j=i+1;j<ready.length;j++){
   const v=ready[j],b=v.profile.id
   if(scene.cool.has(b)||Math.abs(u.y-v.y)>.5)continue
   const gap=dist(here(u),here(v)),familiar=known.has(key(a,b))
   if(gap>4.5+(familiar?1:0)||dist(u,v)>6||gap-(familiar?2:0)>=best)continue
   const l=here(u),r=here(v)
   if(blocked?.((l.x+r.x)/2,(l.z+r.z)/2))continue
   choice=v
   best=gap-(familiar?2:0)
  }
  if(!choice)continue
  const b=choice.profile.id,l=here(u),r=here(choice)
  scene.pairs.push({a,b,start:t,angle:Math.atan2(r.z-l.z,r.x-l.x),
   dx:(l.x+r.x-u.x-choice.x)/2,dz:(l.z+r.z-u.z-choice.z)/2})
  for(const pip of [u,choice])scene.cool.set(pip.profile.id,t+34-19*pip.profile.personality.sociability)
 }
}
export function socialize(ctx){
 const {s,t,d,units,blocked}=ctx,out=new Map()
 if(!s.pipFriends)restore(s)
 let scene=scenes.get(s)
 if(!scene||scene.d!==d||t<scene.last||t-scene.last>2){
  scene={d,pairs:[],cool:new Map(),next:t,sound:t}
  scenes.set(s,scene)
 }
 scene.last=t
 if(!scene.pairs.length&&t<scene.next)return out
 const byId=new Map()
 for(const u of units){
  if(u.inside||u.charging||u.loc?.kind==='charging')continue
  byId.set(u.profile.id,u)
 }
 // Only the nearby street sample is considered. Do the search twice a
 // second; interpolate the flocking motion on every animation step.
 if(t>=scene.next){
  scene.next=t+.5
  for(const [id,end] of scene.cool)if(end<=t)scene.cool.delete(id)
  if(byId.size>1)join(ctx,scene,byId)
 }
 scene.pairs=scene.pairs.filter(pair=>{
  const u=byId.get(pair.a),v=byId.get(pair.b),elapsed=t-pair.start
  if(!u||!v||elapsed>5||dist(u,v)>7||dist(here(u),here(v))>6||Math.abs(u.y-v.y)>.5)return false
  const x=(u.x+v.x)/2+pair.dx,z=(u.z+v.z)/2+pair.dz
  const orbit=u.profile.flying&&v.profile.flying
  const angle=pair.angle+(pair.met&&orbit?Math.max(0,t-pair.met-.9)*1.35:0)
  const dx=.74*Math.cos(angle),dz=.74*Math.sin(angle)
  if(blocked&&(blocked(x,z)||blocked(x-dx,z-dz)||blocked(x+dx,z+dz)))return false
  if(!pair.met&&elapsed>=.45&&dist(here(u),here(v))<2.2)greet(ctx,scene,pair,u,v)
  const verb=!pair.met||t-pair.met<.9?'Greeting ':orbit?'Circling with ':'Keeping pace with '
  for(const [p,q,side] of [[u,v,-1],[v,u,1]]){
   out.set(p.profile.id,{kind:'social',label:verb+q.profile.name,x:x+dx*side,z:z+dz*side,
    tilt:pair.met==null?0:antennaTilt(t-pair.met-(side>0?replyDelay:0)),
    lookX:here(q).x,lookZ:here(q).z,speed:2.8,height:1.12+.095*Math.sin(elapsed*4)})
  }
  return true
 })
 return out
}

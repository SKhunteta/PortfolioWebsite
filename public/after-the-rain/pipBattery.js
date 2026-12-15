// Store charge on the Pip, not its current household. Only the last street
// sample needs detailed history. Claiming a socket is local to a scene.
const limit=320,cache=new WeakMap()
const {hypot,min,max,imul}=Math
const initial=id=>.14+((imul(id,2654435761)>>>0)%830)/1000
const now=s=>s.seconds||0

export function restore(s){
 const old=s.pipBatteries,byId=new Map()
 s.pipBatteries=[]
 if(Array.isArray(old))for(const item of old.slice(-limit)){
  if(!Array.isArray(item))continue
  const [id,q,time,charging]=item
  if(!Number.isSafeInteger(id)||id<1||byId.has(id)||!Number.isFinite(q)||q<0||q>1||
   !Number.isFinite(time)||time<0||time>now(s))continue
  const row=[id,q,time,charging===1?1:0]
  byId.set(id,row)
  s.pipBatteries.push(row)
 }
 cache.set(s,{byId,claims:new Map(),d:-1})
}
function data(s){
 if(!cache.has(s))restore(s)
 return cache.get(s)
}
// The clock slider and seasonal previews don't consume power. Between
// appearances, home or transit sockets give a slow top-up. No catch-up loop.
function offscreen(row,elapsed){
 return min(1,row[1]+max(0,elapsed-20)/540)
}
export function level(s,profile){
 const row=data(s).byId.get(profile.id)
 return row?offscreen(row,now(s)-row[2]):initial(profile.id)
}
function cell(s,id,byId){
 let row=byId.get(id)
 if(!row){
  const cells=s.pipBatteries
  row=[id,initial(id),now(s),0]
  if(cells.length===limit){
   let i=0
   for(let j=1;j<limit;j++)if(cells[j][2]<cells[i][2])i=j
   byId.delete(cells[i][0])
   cells[i]=row
  }else cells.push(row)
  byId.set(id,row)
 }
 return row
}

function socket(ctx,u,claims){
 if(u.inside||u.y>1)return
 let nearest,range=8
 for(const station of ctx.stations||[]){
  const {x,z}=station
  const dist=hypot(u.x-x,u.z-z)
  if(dist>=range)continue
  const key=x+','+z,owner=claims.get(key)
  if(owner&&owner.id!==u.profile.id&&owner.until>ctx.t)continue
  if(ctx.blocked?.(x,z))continue
  nearest={station,key};range=dist
 }
 if(nearest){
  const {station,key}=nearest
  claims.set(key,{id:u.profile.id,until:ctx.t+.7})
  return station
 }
}

export function charge(ctx,u){
 const {s,t,d}=ctx,{profile,loc}=u,scene=data(s)
 const row=cell(s,profile.id,scene.byId)
 const delta=max(0,now(s)-row[2])
 row[2]=now(s)
 if(delta>20)row[1]=offscreen(row,delta)
 // A large skip can include many nights at home. It should never flatten
 // the battery or replay thousands of charging cycles.
 const elapsed=min(delta,20)
 if(row[1]>=.93)row[3]=0
 if(scene.d!==d||t<scene.t||t-scene.t>2){
  scene.claims.clear()
  scene.d=d
 }
 if(t!==scene.t){
  scene.t=t
  for(const [k,v] of scene.claims)if(v.until<t)scene.claims.delete(k)
 }
 const here=Number.isFinite(loc?.x)&&Number.isFinite(loc?.z)?loc:u
 const indoors=u.inside||['boat','bus','train'].includes(u.task)
 const pad=!indoors&&(row[1]<.35||row[3])&&socket(ctx,u,scene.claims)
 const docked=pad&&hypot(here.x-pad.x,here.z-pad.z)<.47
 const atHome=indoors&&(row[1]<.35||row[3])
 const reserve=!pad&&!indoors&&(row[1]<.085||row[3]===1&&loc?.reserve)
 if(loc)loc.reserve=!!reserve
 if(docked||atHome||reserve){
  // A slow emergency top-up keeps a stranded companion mobile until
  // it can find a public charger. It rejoins its person at 25 percent.
  row[1]=min(1,row[1]+elapsed/(docked?28:atHome?100:190))
  row[3]=row[1]<(reserve?.25:.93)?1:0
  if(!pad){
   if(hypot(here.x-u.x,here.z-u.z)>1.95)return null
   return {kind:'charging',label:reserve?'Resting on reserve':'Charging indoors',x:here.x,z:here.z,height:.34}
  }
 }else{
  row[3]=0
  const age=max(0,2042.87+(s.day||0)/365.2425-profile.year)
  const wear=1+min(.65,age*.023)
  const effort=profile.flying?1.4+(ctx.wind||0)*.55:ctx.snow?1.32:1
  row[1]=max(.025,row[1]-elapsed*effort*wear/2880)
 }
 if(!pad)return null
 return {kind:'charging',label:(docked?'Charging at ':'Heading to ')+pad.label,
  x:pad.x,z:pad.z,height:docked?pad.height??.85:undefined,lookX:u.x,lookZ:u.z}
}

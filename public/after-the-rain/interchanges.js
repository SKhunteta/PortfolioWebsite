import {losesLandmark,recordLoss} from './civicImpact.js'
import {roads,exitTypes,junction,junctions,orderHighway} from './highways.js'
import {capacity,decide,handover,hearing} from './housing.js'
import {preset} from './plots.js'
import {tenantFirm} from './commerce.js'
import {dayTrips} from './valley.js'

// A town plot's index may change when an unrelated project is removed.
// Locate occupied ramps by their stable centre instead. Alderton indices
// never move. The exitIndex marker is rebuilt from the validated route.
const stock=(s,d)=>d?s.region.plots[d]:s.lots
const indexOf=(list,d,e)=>d?list.findIndex(p=>p.x===e.x&&p.z===e.z):e.site
export const exitAt=(r,d,p,i)=>{
 if(p?.style!==6||!Number.isInteger(p.exitIndex))return false
 const index=p.exitIndex,road=roads[index]
 if(!road||r.highways[index]==null||d!==road.a&&d!==road.b)return false
 const e=r.interchanges[index]?.[d===road.a?0:1]
 return e?.kind===2&&(d?e.x===p.x&&e.z===p.z:e.site===i)
}
function recount(r){
 r.reclaimed=Array(6).fill(0)
 r.retired.forEach((done,i)=>{
  if(done){r.reclaimed[roads[i].a]++;r.reclaimed[roads[i].b]++}
 })
}
export function restoreExits(s,r,saved){
 const used=new Set()
 r.retired=roads.map((_,i)=>r.highways[i]==null&&saved.retired?.[i]===true)
 for(const p of s.lots||[])delete p.exitIndex
 r.interchanges=roads.map(({a,b},index)=>{
  if(r.highways[index]==null)return null
  return [a,b].map((d,k)=>{
   const e=saved.interchanges?.[index]?.[k]
   if(e?.kind===1)return junction(index,d,1)
   if(e?.kind!==2||!Number.isInteger(e.site)||!Number.isFinite(e.x)||!Number.isFinite(e.z)||
    Math.abs(e.x)>196||Math.abs(e.z)>112)return junction(index,d)
   const list=(d?r.plots[d]:s.lots)||[],site=indexOf(list,d,e),p=list[site]
   if(!p||p.style!==6||p.fuel||p.deck||p.stack||used.has(p)||!p.newWork&&!d)return junction(index,d)
   used.add(p);p.exitIndex=index
   if(!d)p.protected=true
   return {kind:2,x:e.x,z:e.z,site}
  })
 })
 recount(r)
}

// Choice 0 and 1 use existing rights of way. Values 2+ are actual plot
// indices plus two, never arbitrary client-provided costs or lease counts.
export function acquisitions(s,d,coords){
 if(!s?.housing||!coords)return []
 const options=[]
 stock(s,d).forEach((p,site)=>{
  if(!d&&coords[site]?.frontage)return
  if((p.style>=4&&p.style!==7)||p.protected||p.costco||p.offices||p.office)return
  const {x,z,name}=d?p:coords[site]
  if(!d&&(s.jobs.some(j=>j.i===site)||s.gardens.some(g=>Math.abs(x-g.x)<=8&&Math.abs(z-g.z)<=7.5)))return
  // A ramp must connect to the existing central street grid. Do not tear
  // through intervening parcels to reach a remote development.
  if(d?Math.abs(x)>70||Math.abs(z)>85:Math.abs(x)>47)return
  const homes=capacity(p,d),book=s.housing.areas[d].sites[site]
  if(!homes||!book) return
  const households=book.leases.length,shops=p.tenants?.filter(Boolean).length||Number(!!tenantFirm(p,d))
  const {signatures}=hearing(s,d,site,null)
  const buyout=45+homes*5,relocation=households*12+shops*25
  options.push({site,x,z,d,name:p.customName||name||'Plot '+(site+1),homes,households,shops,
   buyout,relocation,signatures,landmark:!d&&losesLandmark(p,null)&&!s.lostLandmarks?.includes(site)})
 })
 return options
}
export function highwayQuote(s,index,choices,coords){
 const road=roads[index]
 if(!road||!Number.isInteger(index)||!Array.isArray(choices)||choices.length!==2)return null
 const pair=[],taken=[]
 let cost=road.cost
 for(const [side,d] of [road.a,road.b].entries()){
  const choice=choices[side]
  if(!Number.isInteger(choice)||choice<0)return null
  if(choice<2){
   pair.push(junction(index,d,choice))
   cost+=exitTypes[choice].cost
  }else{
   const property=acquisitions(s,d,coords).find(v=>v.site===choice-2)
   if(!property)return null
   const {x,z,site,buyout,relocation}=property
   pair.push({kind:2,x,z,site})
   taken.push(property)
   cost+=exitTypes[2].cost+buyout+relocation
  }
 }
 // A map preview is a quote, not blanket permission to clear any address
 // that later occupies the same slot. Require a fresh reading on change.
 return {pair,taken,cost,consent:taken.length?JSON.stringify([index,choices,taken]):null}
}
export function removalQuote(r,index){
 const road=roads[index],age=r.highways[index],pair=junctions(r,index)
 const parcels=pair.filter(e=>e.kind===2).length
 return {pair,parcels,cost:Math.ceil(road.cost*(age<0?.05:.28))+parcels*45}
}

function replace(s,index,d,site,coords,lease,remove){
 const list=stock(s,d),old=list[site],name=old.customName||(d?'Plot '+(site+1):coords[site].name)
 if(!remove&&!d&&losesLandmark(old,null))recordLoss(s,site)
 if(!remove)decide(s,d,site,null,name)
 const style=remove?4:6
 const p=d?{...preset(style),x:old.x,z:old.z,r:old.r,w:old.w,d:old.d}:
  {style,w:17,d:coords[site].x===19?17:14,h:5,mat:1,bays:5,shop:0,set:0,art:false,fountain:false,
   light:false,cover:false,roof:false,trees:0,age:0,reserve:0,newWork:true,author:'Sound Roads',value:0,protected:!remove}
 if(remove){
  p.customName='Reclaimed green · Route '+roads[index].number
  p.trees=d?0:4
 }else{
  p.customName='Route '+roads[index].number+' · Exit'
  p.exitIndex=index
 }
 list[site]=p
 handover(s,coords,lease,d,site,name)
}

export function highwayDecision(s,input,remove,{coords,lease}){
 const r=s.region,index=Number.isInteger(input)?input:input?.index,road=roads[index]
 if(!road||!Number.isInteger(index))return {error:'Choose a mainland route.'}
 const {a,b,number,days}=road,age=r.highways[index]
 if(remove&&age==null)return {error:'No highway project here.'}
 if(!remove&&age!=null)return {error:'Already funded.'}
 const offer=remove?removalQuote(r,index):highwayQuote(s,index,input?.kinds??[0,0],coords)
 if(!offer)return {error:'This exit is unavailable. Choose another junction.'}
 if(offer.consent&&offer.consent!==input?.consent)return {error:'Review the affected addresses and approve the purchase first.'}
 const changes=[]
 if(remove){
  for(const [k,d] of [a,b].entries()){
   const e=offer.pair[k]
   if(e.kind!==2)continue
   const list=stock(s,d),site=indexOf(list,d,e)
   if(!exitAt(r,d,list[site],site))return {error:'The exit parcel is unavailable.'}
   changes.push({d,site})
  }
 }else changes.push(...offer.taken)
 const error=orderHighway(s,index,remove,offer.cost)
 if(error)return {error}
 if(!remove)r.interchanges[index]=offer.pair
 r.retired[index]=remove&&age>=0
 recount(r)
 for(const {d,site} of changes)replace(s,index,d,site,coords,lease,remove)
 const action=remove?age<0?'Works cancelled':'Removed and reconnected':'Funded · '+days+' days'
 const paid=' · $'+offer.cost+'k paid'
 const moved=remove?0:changes.reduce((n,v)=>n+v.households,0)
 const detail=remove&&changes.length?' · '+changes.length+' green sites released':moved?' · '+moved+' households seeking homes':''
 const route=(dayTrips[a]||'Alderton')+' – '+dayTrips[b]
 return {message:'Highway '+number+' · '+route+' · '+action+paid+detail,changedLand:!!changes.length}
}

// Local coordinates match the parking-lot frame in both editors.
export function exitScene(p,{box,flat,sign,pole,asphalt}){
 const road=roads[p.exitIndex]
 flat(0,.055,0,17.8,16,0x738365)
 flat(0,.069,0,9.6,16,0xffffff,6,asphalt,2,4)
 for(const k of [-1,1]){
  flat(k*4.38,.083,0,.14,16,0xf1ede1)
  for(let j=-3;j<=3;j++)pole(k*4.76,.45,2*j,.12,.79,0x637781)
  box(k*4.76,.73,0,.21,.25,14,0xbac2bb)
  pole(k*5,2.38,-4,.23,4.76,0x46555c)
 }
 for(let z=-7;z<8;z+=4)flat(0,.085,z,.16,1.8,0xfbd391)
 box(0,4.69,-4,10.4,.23,.25,0x46555c)
 sign(0,4.68,-3.76,6.12,1.43,'ROUTE '+road.number+'   /   EXIT','#215342')
}

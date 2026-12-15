// The atlas reuses the street scenes' plan pass. The cache belongs to one
// paused map visit, so a new visit picks up edits, rail work and new tenants.
import {districtPlan,drawPlan,paintPlan} from './cartography.js'
import {localToWorld} from './atlasGeo.js'
import {cityStops} from './quay.js'
import {designs} from './plots.js'
import {facility} from './communitySites.js'
import {foodType} from './groceries.js'
import {uses,lotUse} from './fuel.js'
import {plant,species} from './nursery.js'
import {settlementBuildings} from './atlasSettlementModel.js'
import * as coast from './coastRoad.js'

const {min,max}=Math
function districtImage(view,state,id){
 const cache=view.detailCache
 if(cache?.has(id))return cache.get(id)
 // Northern villages have their own scene data and no entry in region.life.
 const plan=id>=8?districtPlan(id,state,[],{snow:state.weather===4}):view.planFor(id)
 const p=paintPlan(plan)
 // Fade just the boundary of the 3D survey into the national terrain.
 const g=p.image.getContext('2d'),{width:w,height:h}=p.image
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in'
 for(const dir of [[w,0],[0,h]]){
  const a=g.createLinearGradient(0,0,...dir)
  a.addColorStop(0,'transparent');a.addColorStop(.05,'black')
  a.addColorStop(.95,'black');a.addColorStop(1,'transparent')
  g.fillStyle=a;g.fillRect(0,0,w,h)
 }
 g.restore()
 // A canvas can consume 6 MB. Bound memory even if the entire country is visited.
 if(cache){
  if(cache.size>=3)cache.delete(cache.keys().next().value)
  cache.set(id,p)
 }
 return p
}

function parcelType(p,id){
 const use=lotUse(p)
 return use?uses[use]:plant(p)?species[p.species].name:
  facility(p,id)?.name||foodType(p,id)?.name||(p.plan?'Custom architecture':designs[p.style])
}

function townDetails(ctx,v,state,place,mark){
 const id=place.town,k=v.scale
 if(id===1)return // North Basin shares Alderton's geometry.
 const [u,w]=v.project(place.x,place.z)
 if(u+740*k<0||u-240*k>v.w||w+174*k<0||w-300*k>v.h)return
 const plan=districtImage(v,state,id)
 drawPlan(ctx,plan,u,w,k)
 if(k<.38)return
 const at=(p,props)=>mark({...localToWorld(id,p.x,p.z),town:id,...props})
 if(id===0)for(const [i,[x,z]] of cityStops.entries()){
  at({x,z},{name:i?'North Basin':'Alderton Quay',detail:'Sound Line station',priority:3})
 }
 const named=new Map()
 for(const p of plan.marks){
  if(p.lot!=null){named.set(p.lot,p);continue}
  const major=p.station||/station$|Coach stop|Regional|landing|Airfield|Hydro|Shipyard|Light$|Bridge/.test(p.name)
  at(p,{name:p.name,detail:p.story||place.name,priority:major?3:1})
 }
 for(const [lot,site] of plan.parcels.entries()){
  const p=id?state.region.plots[id][lot]:state.lots[lot]
  const label=named.get(lot),type=parcelType(p,id)
  const detail=[type,p.style<4&&p.h?p.h+' floors':'',p.w&&p.d?p.w+' × '+p.d+' m':''].filter(Boolean).join(' · ')
  at(site,{name:label?.name||type,detail,lot,priority:label?.custom?2:0})
 }
}

// The playable journey compresses distance. Preserve each address's
// fractional position between the two surveyed towns and its true lot size.
export function coastAddress(x,z){
 const a=localToWorld(0,0,0),b=localToWorld(5,0,0)
 const t=(z-a.z)/(b.z-a.z),s=t*coast.length
 if(s<coast.first||s>=coast.length-coast.first)return null
 const offset=x-(a.x+(b.x-a.x)*t+coast.center(s))
 if(Math.abs(offset)>36)return null
 return 2*Math.floor((s-coast.first)/24)+(offset>0?1:0)
}
function coastRoad(ctx,v,state,mark){
 const a=localToWorld(0,0,0),b=localToWorld(5,0,0),k=v.scale
 if(v.z+v.h/2/k<a.z||v.z-v.h/2/k>b.z||v.x+v.w/2/k<a.x-80||v.x-v.w/2/k>b.x+80)return
 const locate=(s,dx=0)=>({x:a.x+(b.x-a.x)*s/coast.length+coast.center(s)+dx,z:a.z+(b.z-a.z)*s/coast.length})
 const pixel=p=>v.project(p.x,p.z)
 const highway=state.region.highways?.[0]
 const width=highway!=null&&highway>=0?12.4:10
 ctx.beginPath()
 for(let s=0;s<=coast.length;s+=12)ctx.lineTo(...pixel(locate(s)))
 ctx.lineWidth=width*k+2;ctx.strokeStyle='#314143';ctx.stroke()
 ctx.lineWidth=width*k;ctx.strokeStyle='#8d9290';ctx.stroke()
 ctx.lineWidth=max(.65,k*.16);ctx.strokeStyle='#f5d496';ctx.stroke()
 for(const [i,kind] of state.region.coast.entries()){
  const s=coast.first+12+24*Math.floor(i/2)
  const p=locate(s,i%2?22:-22),[x,y]=pixel(p)
  if(x<-12*k||x>v.w+12*k||y<-12*k||y>v.h+12*k)continue
  if(!kind&&(!v.enabled?.has('development')||k<.4))continue
  const n=kind===1?2:kind===2?4:1
  const d=kind?22/n-.7:23,w=kind?kind<3?11:15:26
  ctx.fillStyle=kind?kind<3?'#ddbf91':kind<5?'#c67951':'#94acba':'#93ae6955'
  ctx.strokeStyle=kind?'#233e3e':'#d0da97';ctx.lineWidth=1
  for(let j=0;j<n;j++){
   const left=x-w*k/2,top=y+(j*22/n-11)*k
   ctx.fillRect(left,top,w*k,d*k);ctx.strokeRect(left,top,w*k,d*k)
  }
  if(k>=.38){
   const plan=coast.plans[kind]
   mark({...p,coast:i,name:kind?plan.name:'Open meadow',
    detail:coast.district(s)+' · Route 1 · '+plan.people+' residents · '+plan.jobs+' jobs',priority:kind?1:0})
  }
 }
}

function villages(ctx,v,state,mark){
 for(const p of state.longwater.projects){
  if(!p.village)continue
  const [x,y]=v.project(p.x,p.z),k=v.scale
  if(x< -36*k||x>v.w+36*k||y< -36*k||y>v.h+36*k)continue
  ctx.fillStyle='#b8a47e';ctx.fillRect(x-2.5*k,y-24*k,5*k,48*k)
  for(const b of settlementBuildings(p)){
   const [u,w]=v.project(b.x,b.z)
   ctx.fillStyle=b.color;ctx.strokeStyle='#233e3e';ctx.lineWidth=1
   ctx.fillRect(u-b.w*k/2,w-b.d*k/2,b.w*k,b.d*k)
   ctx.strokeRect(u-b.w*k/2,w-b.d*k/2,b.w*k,b.d*k)
   if(b.label&&k>=1)mark({x:b.x,z:b.z,kind:'building',name:b.label,detail:p.name,priority:2})
  }
 }
}

// Reserve the same rectangles for decluttering and pointer hit tests.
export function drawDetailLabels(ctx,v,features,markers){
 if(!features.length)return
 ctx.save()
 ctx.font='600 11px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#102b2ef0'
 for(const f of features){
  if(v.scale<[2.7,1.25,.9,.55][f.priority])continue
  const [x,y]=v.project(f.x,f.z)
  const name=f.name.length>29?f.name.slice(0,27)+'…':f.name
  const half=ctx.measureText(name).width/2+6
  if(x<half||x+half>v.w||y<15||y>v.h-15)continue
  if(y<72&&(x-half<300||x+half>v.w-58))continue
  if(y>v.h-70&&(x-half<140||x+half>v.w-120))continue
  if(markers.some(m=>m.right>x-half&&m.x<x+half&&m.bottom>y-16&&m.y<y+16))continue
  markers.push({x:x-half,right:x+half,y:y-10,bottom:y+10,place:f})
  ctx.fillStyle=f.priority>=2?'#ffe1a5':'#f6f5e5'
  ctx.strokeText(name,x,y);ctx.fillText(name,x,y)
 }
 ctx.restore()
}

export function drawDetail(ctx,view,state,places){
 if(view.scale<=.08)return []
 const features=[]
 function mark(f){
  const [x,y]=view.project(f.x,f.z)
  if(f.name&&x>=0&&x<=view.w&&y>=0&&y<=view.h)features.push(f)
 }
 ctx.save()
 ctx.globalAlpha=min(1,(view.scale-.08)/.14)
 coastRoad(ctx,view,state,mark)
 for(const p of places)if(p.kind==='town')townDetails(ctx,view,state,p,mark)
 villages(ctx,view,state,mark)
 features.sort((a,b)=>b.priority-a.priority)
 ctx.restore()
 return features
}

import {deckPrice,deckSpaces,extraBays} from './parking.js'
import {edgeCost,minimumDepth} from './frontages.js'
import {garage,garageCost,setStalls} from './garages.js'
import {equipment,lotUse,setUse} from './fuel.js'
import {facilities,facility,civicPrice} from './communitySites.js'
import {plant,species,restorePlant} from './nursery.js'
import {validGrant,readSpace,fitCost,officeArea,upper} from './premises.js'
import {floorArea,validPlan} from './architecture.js'
import {formats,foodPrice} from './groceries.js'
// Distances in metres. Rotation counts clockwise quarter turns on the ground.
export const designs=['Brick lofts','Cedar apartments','Stone terraces','Glass tower','Public park','Civic plaza','Parking lot','Single-family home','Street shop','Footpath','Trees & plants','Street lamp','Bench','Sculpture','Fountain',...formats.map(f=>f.name),...facilities.map(f=>f.name)]
const dimensions=[
 [16,16,4],[15,15,3],[17,17,5],[18,18,10],[16,16],[14,14],[16,15],[11,13],[11,10],[3,15],[2,2],[1,1],[3,1],[3,3],[5,5],[12,11],[22,18],...facilities.map(()=>[16,14])
]
const {abs,round,min,max}=Math
export function preset(style=7){
 const [w,d,h=0]=dimensions[style]
 return {style,w,d,h,reserve:0,x:0,z:0,r:0,mat:style<4?style:1,shop:0,trees:style===4?5:style===5?2:0,roof:false,cover:false,light:style<=5||style===8||style>=15,art:false,fountain:false}
}
export function limits(s){
 // A street shop on a split parcel inherits up to 28 m of building depth.
 if(s===8)return [7,20,8,28]
 return s===15?[10,16,10,16]:s===16?[17,30,14,26]:s>=10?null:s===9?[1,8,2,60]:s<4?[9,26,10,28]:s===7?[7,20,8,22]:[5,32,5,32]
}
// Fit the city facade kit inside a free-placement parcel.
export function lotFrame(p){
 const s=p.style,clamp=(n,a,b)=>min(b,max(a,n))
 const high=s<4||s===8
 const width=high?clamp(p.w-2,11,20):16,depth=high?clamp(p.d-5,10,18):14
 const envelope=high?(p.cover?4:2.3):0
 const center=high?envelope/2-.55:0
 const scaleX=p.w/(high?max(18,width+3.2):18)
 const inset=high?p.set||0:0
 const scaleZ=(p.d-inset)/(high?depth+envelope+1.4:17)
 return {high,width,depth,center:center+inset/(2*scaleZ),scaleX,scaleZ}
}
export function footprint(p,pad=0){
 return [p.x,p.z,(p.r%2?p.d:p.w)*.5+pad,(p.r%2?p.w:p.d)*.5+pad]
}
export const overlap=([x,z,w,d],[a,b,u,v])=>abs(x-a)<w+u-.001&&abs(z-b)<d+v-.001
export const contains=(rect,x,z)=>overlap(rect,[x,z,.01,.01])
export function units(p){
 return p.style===7?1:p.style<4&&upper(p)<p.h?max(1,round((floorArea(p)-officeArea(p))/93)):0
}
export function townStats(list=[]){
 let homes=0,houses=0,income=0,travel=0
 for(const p of list){
  homes+=units(p)
  if(p.style===7)houses++
  if(p.style<=3||p.style===8)income+=1.5
  if(p.style===4||p.style===5)income+=.4
  if(p.style===6)travel--
  if([4,5,9].includes(p.style))travel+=.5
 }
 return {homes,houses,income:round(income+homes*.044),travel:round(min(8,max(-8,travel)))}
}
export function priceOf(p){
 const s=p.style
 if(plant(p))return species[p.species].price+(p.raised?2:0)
 if(facility(p,1))return civicPrice(p,facility(p,1))
 if(s>=15)return foodPrice(p,1)
 const base=s<4?57+(p.w*p.d+floorArea(p))*.082:s<9?[.18,.23,.12,.47,.52][s-4]*p.w*p.d:s===9?1+p.w*p.d*.09:[2,4,2,18,24][s-10]
 return edgeCost(p)+garage(p).cost+equipment(p)+round(base+fitCost(p)+3*p.trees+6*p.light+11*p.cover+14*p.roof+18*p.art+19*p.fountain)
}
export function costOf(p,old){
 if(!old)return priceOf(p)
 // Demolished parking structures cannot offset the price of new housing.
 const oldDeck=deckSpaces(old)?deckPrice:0,newDeck=deckSpaces(p)?deckPrice:0
 const prior=priceOf(old)-garage(old).cost-oldDeck
 const work=priceOf(p)-garage(p).cost-newDeck
 return max(1,round(.1*prior)+work-prior)+garageCost(p,old)+max(0,newDeck-oldDeck)
}
// A geometry allowance leaves room for a full station, the market and a preview on mobile.
export const detailLimit=440
export const weight=p=>plant(p)&&species[p.species].height<4?3:p.style>=15?(p.style===15?22:35)+(p.plan?p.h*1.8:0):p.style<4?5+(garage(p).spaces||extraBays(p)?2:0)+p.h*(p.style===3&&!p.plan ? .4 : 1.8)+p.trees*.7+3*p.roof:p.style<9?4+(deckSpaces(p)?18:lotUse(p)?9:0)+p.trees*.7+(p.art+p.fountain)*1.6:p.style>=13?2:1
// Each cost is in tenths. Round away floating-point drift at the boundary.
export function detailUsage(list,p,index=-1){
 const used=round(list.reduce((n,q)=>n+weight(q),0)*10)/10
 const projected=p?round(10*(used+weight(p)-(list[index]?weight(list[index]):0)))/10:used
 return {used,projected,remaining:round((detailLimit-projected)*10)/10}
}
export function restore(list){
 const out=[]
 if(!Array.isArray(list))return out
 let used=0
 for(const p of list){
  if(!p||!Number.isInteger(p.style)||!dimensions[p.style])continue
  const q=preset(p.style)
  if(!['x','z','w','d','r','h','shop','mat','trees'].every(k=>Number.isFinite(p[k])))continue
  if(!['w','d','r','h','shop','mat','trees'].every(k=>Number.isInteger(p[k])&&p[k]>=0))continue
  const civic=facility(p,1)
  if((p.style>=4&&p.h!==0&&!(civic&&p.plan))||p.r>3||p.mat>3||p.shop>6||p.trees>6||p.h>24||(p.style<4&&!p.h))continue
  const b=limits(p.style)
  if(b?p.w<b[0]||p.w>b[1]||p.d<b[2]||p.d>b[3]:p.w!==q.w||p.d!==q.d)continue
  for(const k in q)q[k]=typeof q[k]==='boolean'?p[k]===true:p[k]
  if(!Number.isInteger(q.reserve)||q.reserve<0||q.reserve>6)q.reserve=0
  setStalls(q,garage(p).spaces)
  if(extraBays(p))q.extraBays=p.extraBays
  if(q.style<4&&Number.isInteger(p.requiredParking)&&p.requiredParking>0&&p.requiredParking<=garage(p).spaces+extraBays(p))q.requiredParking=p.requiredParking
  if(lotUse(p)&&p.w>=16&&p.d>=15)setUse(q,lotUse(p))
  if(q.style===16&&p.costco===true)q.costco=true
  if(typeof p.customName==='string'&&p.customName)q.customName=p.customName
  if(p.plan!==undefined){
   if(p.plan?.layers||p.style>=4&&!civic||!validPlan(p.plan,p.h,civic))continue
   q.plan=p.plan
  }
  if((q.style<4||q.style===8)&&Number.isInteger(p.edge)&&Number.isInteger(p.set)&&p.set>=minimumDepth[p.edge]&&p.set<=min(6,p.d-7)){
   q.edge=p.edge;q.set=p.set
  }
  readSpace(p,q,1)
  if(p.business&&!q.tenants?.[0]&&validGrant(q,1,p.business))q.business=p.business
  if(p.style===10)Object.assign(q,restorePlant(p))
  const rect=footprint(q)
  if(q.x-rect[2]< -120||q.x+rect[2]>196||abs(q.z)+rect[3]>112||out.some(o=>overlap(rect,footprint(o))))continue
  const next=round((used+weight(q))*10)/10
  if(next>detailLimit)continue
  used=next;out.push(q)
 }
 return out
}
// Reserve corridors that become occupied when services or the station green change.
export function protectedLand(id,blocks,estates=0){
 const base=[
  [0,0,7.75,112,'Main street'],[38,-21,158,5,'Cross street'],[38,57,158,5,'Cross street'],
  [156,0,6,112,'East road'],
  [-11,55,2.35,66,'Rail corridor'],[-15,12,2.8,19,'Station platform'],
  [-26,11,15,7.6,'Market walk'],[-34,45,5,4,'Bakery'],[-26,44,5,5,'Lunch steps'],
  [-14,84,3,22,'School street'],[-20,82,3.8,17,'School walk'],[-10,36,4.9,4.5,'Cycle rail'],
  [-30,-5,11,7,'Station green'],[-28,28,10,9.8,'Station footpaths']
 ]
 base.push([16.8,106.48,12.275,3.09,'Willow Lane'])
 for(let k=0;k<max(1,estates);k++)base.push([26+36*k,84.6,3.075,23.9,'Willow Lane'])
 if(id===2)base.push([19,9,7,8,'Farm shop'],[87,-30,19,2.1,'Berry trellis'])
 if(id===3)base.push([22,9,7.5,8,'Creamery'],[12,34,2.2,12,'Farm market'],[-72,0,2,110,'Milk Road'],[59,-55,3,29,'Apple Lane'])
 if(id===4)base.push([40.5,-24.5,8.6,87.5,'River and bridges'],[60,-1,8,11,'Mill'],[-75,7,2.7,45,'Spruce Court'],[-75,81,2.7,25,'Spruce Court'],[96,8,2.4,24,'Mill road'],[86,-29,32.5,1.6,'Mill road'],[20,-1,11,10,'Exchange Arcade'])
 if(id===5)base.push([-96,0,24.4,112,'Harbor'],[26,14,10,14,'Salt Gardens Market'],[64,14,11,15,'Glasshouse'],[42,-52,34,3,'Port road'],[42,-89,34,3,'Port road'])
 return [...base,...blocks.map(b=>[...b,'Existing structure'])]
}
export function conflict(p,areas,list,index=-1){
 const b=footprint(p)
 if(p.x-b[2]< -120||p.x+b[2]>196||abs(p.z)+b[3]>112)return 'Town boundary'
 for(const a of areas)if(overlap(b,a))return a[4]
 if(list.some((q,i)=>i!==index&&overlap(b,footprint(q))))return 'Another project'
 return ''
}
export function findSpace(p,areas,list,index=-1){
 // Search outwards from the tap. Never alter the position of an occupied project.
 let x=max(-119,min(195,p.x)),z=max(-111,min(111,p.z))
 for(let d=0;d<400;d+=d<24?1:3){
  const steps=max(1,Math.ceil(d*4))
  for(let i=0;i<steps;i++){
   const a=i*2*Math.PI/steps
   const q={...p,x:round((x+d*Math.cos(a))*2)/2,z:round((z+d*Math.sin(a))*2)/2}
   if(!conflict(q,areas,list,index))return q
  }
 }
 return null
}
export function trim(start,end,cuts){
 let parts=[[start,end]]
 for(const [lo,hi] of cuts){
  parts=parts.flatMap(([a,b])=>hi<=a||lo>=b?[[a,b]]:[[a,lo],[hi,b]].filter(([v,w])=>w>v+.02))
 }
 return parts
}

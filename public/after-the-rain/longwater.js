import {restoreChance} from './chanceArchive.js'
import {restoreSightings} from './lastChanceWildlife.js'
import {inTown,lastChance,restoreTraces,edge as townEdge,grade,creek} from './lastChance.js'
import {accessLimit,restoreLinks,retired,at} from './settlementLinks.js'
import {charter,projectIncome,localMarkup} from './atlasSettlementModel.js'
import {restoreIndustry,overlapWork,localDiscount,useBoards,readTrees,logLimit} from './forestIndustry.js'
import {restoreStands} from './forestLife.js'
// Longwater uses metres east and south. A hectare survey would be wasteful:
// keep one record per km² and synthesize detail only near the traveller.
export const width=204,length=510,area=58000
export const classes=['Wilderness reserve','Watershed protection','Managed forest','Settlement land']
export const colors=['#325e4d','#487c8a','#b69655','#e7c58b']
export const seasons=['Spring','Summer','Autumn','Winter']
export const regions=[
 ['Lower Longwater','Mill River trail','Red alder follows old logging roads out of the valley. Watch for deer on the forest edge.',107,404],
 ['Cathedral Groves','The nurse log','Fallen cedar feeds the next generation of trees. Ferns grow in the gaps between roots.',115,217],
 ['Glasswater Fjords','Tidewater lookout','Follow the rock down to salt water. Launch a kayak to see the walls of the inlet.',77,135],
 ['Stillwater Icefields','Blue ice camp','Beyond the treeline the glacier breaks into blue ridges. The high snowfields persist into summer.',171,416],
 ['Copperhead Range','Old mine headframe','A timber hoist marks the abandoned prospect above the valley.',165,146],
 ['Blackwater Muskeg','Bog boardwalk','Where water drains slowly, peat builds up. Stunted spruce rise from the sedges.',90,300],
 ['Outer Islands','The light station','Look for the lantern above the channel. Paddle between the skerries or fly the coast.',43,376],
 ['The North Reach','Weather survey','A single weather mast stands on the northern ridge. Snow can linger through spring.',127,34]
]
export const uses=[
 ['Trail cabin',42,1,2,'A cedar cabin and a sheltered porch.'],
 ['Forest cooperative',115,3,2,'A working yard and small saw. Processes 6 m³ of logs a day.'],
 ['Forest lodge',175,5,2,'Two guest wings and a reception hall.'],
 ['Housing',220,6,3,'A cluster of six homes beside a shared lane.'],
 ['Village centre',395,10,3,'Homes, shops and a public green.'],
 ['Sawmill',148,2,2,'Turn up to 48 m³ of logs a day into boards.'],
 ['Lumberyard',82,1,2,'Store extra logs and boards and load barges for Port Ellis.']
]
const {floor,abs,sin,cos,hypot,min,max}=Math
export const clamp=(v,a,b)=>max(a,min(b,v))
export function hash(x,z,seed=0){
 let v=Math.imul(x,374761393)+Math.imul(z,668265263)+seed|0
 v=Math.imul(v^(v>>>13),1274126177)
 return ((v^(v>>>16))>>>0)/4294967296
}
const mix=(a,b,t)=>a+(b-a)*t
function noise(x,z,seed=0){
 const i=floor(x),j=floor(z)
 let u=x-i,v=z-j
 u*=u*(3-2*u);v*=v*(3-2*v)
 return mix(mix(hash(i,j,seed),hash(i+1,j,seed),u),mix(hash(i,j+1,seed),hash(i+1,j+1,seed),u),v)-.5
}
export function region(x,z){
 x/=1000;z/=1000
 if(z<80)return 7
 if(x>145)return z<288?4:3
 if(x<65&&z>230)return 6
 if(x<101&&z<=230)return 2
 if(z>347)return 0
 if(z>252&&x<130)return 5
 return 1
}
export const key=(x,z)=>floor(z/1000)*width+floor(x/1000)
export const centre=i=>({x:(i%width+.5)*1000,z:(floor(i/width)+.5)*1000})
export const inside=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&x>=0&&x<width*1000&&z>=0&&z<length*1000
let model
export function surveyForest(){
 if(model)return model
 const n=width*length,h=new Float32Array(n),zone=new Int8Array(n).fill(-1),order=[]
 // Folded ridges, channels and an offshore belt of broken islands.
 for(let k=0;k<n;k++){
  const x=k%width,z=floor(k/width),u=x+noise(x/20,z/23,17)*11
  const shelf=87+13*sin(z/31)+noise(x/34,z/30)*28
  const island=16-abs(u-47)*.95+19*noise(x/8,z/17,22)
  const inlet=abs(noise(u/29,z/15,32))
  h[k]=max(u-shelf-39*max(0,1-inlet*11),island-9)+noise(x/5,z/8,43)*15+noise(x/2,z/2)*10
  order.push(k)
 }
 order.sort((a,b)=>h[b]-h[a])
 const sea=(h[order[area]]+h[order[area-1]])/2,score=new Float32Array(n)
 for(let k=0;k<n;k++){
  const x=k%width,z=floor(k/width),r=region(x*1000,z*1000),d=h[k]-sea
  const mountain=clamp((x-125)/40,0,1)
  const ridge=clamp(1-abs(noise(x/14+noise(x/10,z/13,38)*.5,z/20,17))*2.3+noise(x/5,z/6,47)*.47+noise(x/2,z/2,82)*.22,0,1)
  const relief=clamp(.47+noise(x/13,z/18,91)*.74+noise(x/4,z/5,75)*.26,0,1)
  h[k]=d<=0?max(-450,d*14):min(1,d/12)*(6+relief**2*(r===5?115:r===2?1320:810)+mountain*(420+ridge**2*1810))
  // Cluster the least restrictive land near valley roads. Alpine and remote
  // watersheds come first in the reserve. Rank once to preserve exact quotas.
  score[k]=h[k]*.39+min(105,hypot(x-106,z-405))*.91+noise(x/16,z/14,7)*186+
   (r===7||r===1?92:r===5?60:0)+(h[k]<15?145:0)
 }
 const land=order.slice(0,area).sort((a,b)=>score[a]-score[b]||a-b)
 land.forEach((k,i)=>zone[k]=i<5800?3:i<17400?2:i<31900?1:0)
 const at=(i,j)=>h[clamp(j,0,length-1)*width+clamp(i,0,width-1)]
 function height(x,z){
  const a=x*.001-.5,b=z*.001-.5,i=floor(a),j=floor(b)
  const base=mix(mix(at(i,j),at(i+1,j),a-i),mix(at(i,j+1),at(i+1,j+1),a-i),b-j)
  const amp=min(1,abs(base)/12)
  const y=base+amp*(noise(x/165,z/165)*11+noise(x/39,z/39)*2.1+noise(x/8,z/8)*.34)
  // Cut a level bench under the old freight road. Feather it back into the ridge.
  if(!inTown(x,z,36))return y
  const edge=townEdge(x,z)
  return mix(grade(lastChance.z-z,x-lastChance.x)-8*creek(lastChance.z-z),y,clamp(edge/36,0,1))
 }
 function find(rx,rz,rank){
  let best=Infinity,p
  for(let z=max(0,rz-45);z<min(length,rz+46);z++)for(let x=max(0,rx-45);x<min(width,rx+46);x++){
   const k=z*width+x,c=zone[k]
   if(c<0)continue
   const q=centre(k),s=rank(k,c,region(q.x,q.z),x,z)+hypot(x-rx,z-rz)
   if(s<best){p=q;best=s}
  }
  return p
 }
 const sites=regions.map(([name,label,tip,x,z],r)=>{
  const p=find(x,z,(k,c,id,u,v)=>{
   if(id!==r||h[k]<5||(!r&&c!==3))return Infinity
   if(r===2||r===6)return abs(h[k]-12)*.35+(at(u-1,v)<0?0:200)
   if(r===3)return max(0,1820-h[k])
   if(r===4)return abs(1080-h[k])*.03
   return r===1&&h[k]>850?100:0
  })
  if(r===2||r===6){
   // Put the overlook just above the high-water line on its west shore.
   const start=p.x
   while(p.x>start-960&&height(p.x-4,p.z)>3.5)p.x-=4
  }
  return {...p,name,label,tip,r}
 })
 const gates=['Alderton','','Alder Flats','Foxglove','Stillwater','Port Ellis','Bellhaven','Spruce Narrows'].map((name,i)=>{
  if(!name)return null
  const [u,v]=[[96,409],[],[108,394],[122,398],[135,416],[99,427],[59,401],[58,418]][i]
  const p=find(u,v,(k,c,id,x,z)=>h[k]<4?Infinity:(i>=6&&id!==6?200:0)+(i===0||i>=5?at(x-1,z)<0?0:45:0))
  return {...p,name}
 })
 return model={h,zone,sites,gates,height,land}
}
export const income=f=>f?.projects?.reduce((s,p)=>s+projectIncome(p,uses[p.use][2],f),0)||0
const valid=p=>p&&inside(p.x,p.z)
export function checkSite(f,p,use){
 if(!valid(p)||!Number.isInteger(use)||!uses[use])return 'Choose a site within Longwater.'
 const {zone,height,sites,gates}=surveyForest(),c=zone[key(p.x,p.z)]
 if(c<0||height(p.x,p.z)<1)return 'Water · no building'
 if(c<2)return classes[c]+' · no development'
 if(c<uses[use][3])return 'Housing and village centres require settlement land.'
 if(f.projects.length>=200)return 'Forest project limit reached.'
 if([...sites,...gates.filter(Boolean),...f.projects].some(q=>hypot(q.x-p.x,q.z-p.z)<110))return 'Keep 110 m clear of other projects and trailheads.'
 if(f.links?.some(l=>!retired(f,l)&&hypot(l.x-p.x,l.z-p.z)<110&&(!at(l,p)||![3,4].includes(use))))return 'Keep this site clear for the funded settlement connection.'
 if(overlapWork(f,p,46,false,use===3||use===4))return 'Keep buildings clear of forest works.'
 const base=height(p.x,p.z)
 for(const i of [-32,0,32])for(const j of [-32,0,32]){
  const x=p.x+i,z=p.z+j,y=height(x,z)
  if(!inside(x,z)||zone[key(x,z)]<uses[use][3]||y<1)return 'Move the footprint away from the boundary or water.'
  if(abs(base-y)>15)return 'Too steep · look for a gentler slope.'
 }
 return ''
}
export function forestLot(s,p,use){
 const f=s.longwater,base=uses[use][1],a=readTrees(f,p)
 const felled=a&&a.age>=15?Math.round(a.density*50):0
 const wood=felled?Math.round(felled*a.height*.072):0
 const discount=localDiscount(s,base)
 return {cost:Math.ceil((base-discount)*(100+localMarkup(f,p))/100),discount,felled,wood}
}
export function commission(s,p,use,name){
 const f=s.longwater,error=checkSite(f,p,use)
 if(error)return error
 if(use===4&&!accessLimit(f,p))return 'Connect this site to a populated town first. Open Map → Start a settlement.'
 const [title]=uses[use],{cost,discount,felled,wood}=forestLot(s,p,use)
 if(s.cash<cost)return 'Insufficient funds.'
 useBoards(s,discount)
 f.projects.push(charter({x:p.x,z:p.z,use,name:clean(name)||title,felled},s.day))
 const t=f.timber
 t.cut+=wood
 t.logs+=Math.max(0,Math.min(wood,logLimit(f)-t.logs))
 s.cash-=cost
 return ''
}
const clean=name=>typeof name==='string'?name.replace(/[<>&]/g,'').trim().slice(0,36):''
const point=p=>({x:p.x,z:p.z})
export function restoreForest(s){
 const old=s.longwater||{}
 const f=s.longwater={projects:[],pins:[],chance:restoreChance(old.chance),traces:restoreTraces(old.traces),sightings:restoreSightings(old.sightings),
  rangerNotes:Number.isInteger(old.rangerNotes)&&old.rangerNotes>=0&&old.rangerNotes<512?old.rangerNotes:0,
  seen:Array.from(new Set(Array.isArray(old.seen)?old.seen.filter(i=>Number.isInteger(i)&&regions[i]):[])),
  last:valid(old.last)?point(old.last):null}
 if(Array.isArray(old.projects))for(const p of old.projects.slice(0,200)){
  if(p&&!checkSite(f,p,p.use))f.projects.push(charter({...point(p),use:p.use,name:clean(p.name)||uses[p.use][0],felled:Number.isInteger(p.felled)&&p.felled>=0&&p.felled<=50?p.felled:0},s.day,p.village))
 }
 if(Array.isArray(old.pins))for(const p of old.pins.slice(0,48))if(valid(p)&&clean(p.name))f.pins.push({...point(p),name:clean(p.name)})
 restoreStands(f,old,s.day,valid)
 restoreIndustry(f,old)
 restoreLinks(f,old)
 return f
}

// Gameplay tolerances, not probabilities. Higher salt and cold ratings are hardier.
// Water and light are preferred ranges on the same 0–4 scale as the site.
export const species=[
 {name:'Sitka spruce',form:'spruce',height:10,price:4,water:[1,3],light:[2,4],salt:4,cold:4,tip:'Takes sea spray. Give it light and draining soil.'},
 {name:'Western hemlock',form:'hemlock',height:9,price:4,water:[2,3],light:[0,3],salt:1,cold:3,tip:'Likes shelter and moist shade. Try the lee of a tall tree.'},
 {name:'Red alder',form:'alder',height:7,price:3,water:[2,4],light:[3,4],salt:2,cold:3,tip:'A good pioneer for open, wet riverbanks.'},
 {name:'Salmonberry',form:'berry',height:1.9,price:2,water:[2,4],light:[1,4],salt:2,cold:3,tip:'A thicket for damp margins and woodland edges.'},
 {name:'Lady fern',form:'fern',height:1.1,price:1,water:[2,4],light:[0,2],salt:0,cold:3,tip:'Tuck under a canopy, away from salt spray.'},
 {name:'Fireweed',form:'spires',height:1.55,price:1,water:[1,3],light:[3,4],salt:2,cold:4,tip:'Pink spikes like open ground and light.'},
 {name:'Nootka lupine',form:'lupine',height:1.05,price:2,water:[0,2],light:[3,4],salt:3,cold:4,tip:'Sun and gravel suit these blue coastal flowers.'},
 {name:'English lavender',form:'lavender',height:.8,price:3,water:[0,1],light:[4,4],salt:2,cold:1,tip:'A risky import. Try a bright raised bed inland.'}
]
export const skies=['November rain','Low cloud','Clear','Heavy rain','Snow']
export const cycleSeconds=180
export const plant=p=>p?.style===10&&Number.isInteger(p.species)&&!!species[p.species]
export const fresh=(species=0,raised=false)=>({species,raised,health:76,growth:0})
export function restorePlant(p){
 const bounded=v=>Number.isInteger(v)&&v>=0&&v<=100
 if(plant(p)&&bounded(p.health)&&bounded(p.growth))
  return {...fresh(p.species,p.raised===true),health:p.health,growth:p.growth}
 return {}
}
const clamp=(v,max=4)=>Math.min(max,Math.max(0,v))
export const stage=p=>!p.health?'Lost':p.health<45?'Stressed':p.growth===100?'Mature':p.growth>=45?'Established':'Taking root'
export const size=p=>species[p.species].height*(.38+.155*Math.floor(p.growth/25))
export const visual=p=>[Math.floor(p.growth/25),!p.health?0:p.health<45?1:2].join('/')
// The west edge of each coastal district faces the Sound. Stillwater's
// millrace lies between the two bridges. Trees start casting shade at 50%.
export function siteClimate(id,p,list,weather,skip=-1){
 const shore=id===0?-66:id===5?-72:id>=6?-44:null
 const distance=shore===null?Infinity:p.x-shore
 const bank=id===4&&Math.abs(p.x-40.5)<22
 let shade=0,shelter=0
 for(let i=0;i<list.length;i++){
  const q=list[i]
  if(q===p||i===skip)continue
  const canopy=plant(q)&&q.health&&q.growth>=50&&species[q.species].height>4
  const tree=canopy||q.style===10&&!plant(q)
  if(!tree&&q.style>=4&&![7,8,15,16].includes(q.style))continue
  const d=Math.hypot(p.x-q.x,p.z-q.z)
  if(d<(tree?6:Math.max(q.w,q.d)/2+5)){
   shade=Math.max(shade,tree?2:1)
   if(q.x<p.x)shelter=2
  }
 }
 const salt=clamp((distance<27?4:distance<54?2:0)-shelter)
 const cold=clamp((id===4?2:id===3?1:0)+[1,1,0,1,3][weather])
 const water=clamp([3,2,1,4,2][weather]+Number(bank||id===2)-2*Number(p.raised))
 const light=clamp([3,3,4,2,3][weather]-shade)
 return {salt,cold,water,light,bank,shade,shelter}
}
export function outlook(p,site){
 const spec=species[p.species],{water,light,salt,cold}=site
 const limits=[
  [water-spec.water[1],'Waterlogged',p.raised?'Try a drier site':'Raise the bed'],
  [spec.water[0]-water,'Dry soil',p.raised?'Remove the raised bed':'Try a wetter site'],
  [light-spec.light[1],'Too bright','Find canopy shade'],
  [spec.light[0]-light,'Low light',site.shade?'Try open ground':'Watch for brighter weather'],
  [salt-spec.salt,'Salt spray','Move inland or behind trees'],
  [cold-spec.cold,'Cold stress','Try a hardier species']
 ].filter(([n])=>n>0).sort((a,b)=>b[0]-a[0])
 const stress=limits.reduce((sum,[n])=>sum+n,0)
 const delta=[6,2,-4,-9][stress]??-14
 return {delta,label:stress===0?'Thriving':stress===1?'Holding on':stress===2?'Struggling':'Severe stress',
  reason:limits.map(([,name])=>name).join(' · '),advice:limits[0]?.[2]||spec.tip}
}
export function growGardens(state){
 const changed=new Set()
 for(const [id,list] of state.region.plots.entries()){
  if(id===1)continue
  const beds=id?list:state.gardens||[]
  // Sample the whole canopy before applying growth so order never matters.
  const changes=[]
  for(const p of beds){
   if(!plant(p)||!p.health)continue
   const {delta}=outlook(p,siteClimate(id,p,beds,state.weather))
   const health=clamp(p.health+delta,100)
   const gain=state.weather===4||health<45||delta<0?0:delta===6?10:4
   changes.push([p,health,clamp(p.growth+gain,100)])
  }
  for(const [p,health,growth] of changes){
   const before=visual(p)
   Object.assign(p,{health,growth})
   if(before!==visual(p))changed.add(id)
  }
 }
 return changed
}

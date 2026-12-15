// The charter lives on its founding project. Removing a centre never leaves
// detached population records, and old village centres get a charter on load.
const count=(n,max,fallback)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:fallback
export function charter(project,day,saved){
 const today=count(day,1e8,0)
 if(project.use===4||(project.use===3&&saved&&typeof saved==='object'&&!Array.isArray(saved))){
  const founded=count(saved?.founded,today,today)
  project.village={
   founded,last:Math.max(founded,count(saved?.last,today,today)),
   isolated:count(saved?.isolated,365,0),population:count(saved?.population,4000,12),
   market:saved?.market===true,school:saved?.school===true
  }
 }
 return project
}
export function supply(v){
 const days=v?.isolated||0
 return {food:Math.min(100,days*10),building:Math.min(75,days*5),loss:Math.min(100,days*8)}
}
function localVillage(f,p){
 if(p.village)return p.village
 let best,d=1000
 for(const q of f?.projects||[])if(q.village){
  const r=Math.hypot(p.x-q.x,p.z-q.z)
  if(r<d){best=q.village;d=r}
 }
 return best
}
export const localMarkup=(f,p)=>supply(localVillage(f,p)).building
export function projectIncome(p,base,f){
 const factor=(100-supply(localVillage(f,p)).loss)/100
 if(!p.village)return Math.floor(base*factor)
 const n=p.village.population
 return Math.floor((Math.min(base,n)+Math.floor(Math.max(0,n-12)/12))*factor)
}
export const civicCost=p=>p.village?(p.village.school?2:0)+(p.village.market?1+Math.round(supply(p.village).food/100):0):0

// Shared by the close atlas, streamed scenery and pedestrian collisions.
export function settlementBuildings(p){
 const v=p.village
 if(!v)return []
 const lots=[]
 for(let i=0;i<(p.use===4?8:6);i++){
  const label=i===0&&v.market?'General store':i===1&&v.school?'School':''
  lots.push({x:p.x+(i%2?9:-9),z:p.z-16+Math.floor(i/2)*11,w:7,d:6,
   h:label||v.population>=30&&i<4?6:3.6,
   color:!v.population?'#786e5c':label?(i?'#a54737':'#34786f'):['#9f503a','#d9b37e','#849fa3','#bf8b43'][i%4],
   label})
 }
 return lots
}
export function nearbyVillage(f,x,z){
 return f.projects.find(p=>p.village&&Math.abs(p.x-x)<34&&Math.abs(p.z-z)<34)
}
export function villageSolid(f,x,z){
 const p=nearbyVillage(f,x,z)
 return !!p&&settlementBuildings(p).some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)
}

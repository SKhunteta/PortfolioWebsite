// An Alderton address can lose its original character once. The record belongs
// to the land, so moving a building or rebuilding later cannot move the loss.
export function restoreImpact(s){
 if(Object.hasOwn(s,'trust')){
  // Remove old score annotations from generated entries only. Preserve
  // personal notes, place names and Birch's separate progress in Last Chance.
  const clean=line=>typeof line==='string'?line.replace(/ · [−+]\d+ trust$| Trust −2\.$| Trust (?:rose by two|fell by four)\.$/,''):line
  for(const item of s.log)if(typeof item?.s==='string')item.s=clean(item.s)
  const news=s.economy?.news
  if(Array.isArray(news))for(const item of news)if(typeof item?.text==='string')item.text=clean(item.text)
  const years=s.timeline?.years
  for(const year of [s.timeline?.current,...(Array.isArray(years)?years:[])]){
   for(const key of ['projects','moments','ridership'])if(Array.isArray(year?.[key]))year[key]=year[key].map(clean)
  }
  delete s.trust
 }
 const lost=Array.isArray(s.lostLandmarks)?s.lostLandmarks:[]
 s.lostLandmarks=[...new Set(lost.filter(i=>Number.isInteger(i)&&i>=0&&i<s.lots.length))]
}
export const losesLandmark=(old,p)=>old?.age>=20&&old.value>=8&&old.style!==6&&p?.style!==old.style
export function recordLoss(s,i){
 const lost=s.lostLandmarks??=[]
 if(!lost.includes(i))lost.push(i)
}
export function characterLoss(s,list){
 const lost=s.lostLandmarks||[]
 if(list===s.lots)return lost.length
 return lost.length+list.reduce((n,p,i)=>n+Number(losesLandmark(s.lots[i],p)&&!lost.includes(i)),0)
}
const publicSpace=p=>p?.style===4||p?.style===5
export const losesSpace=(old,p)=>publicSpace(old)&&!publicSpace(p)
export const demolitionWarning=(old,p,recorded=false)=>
 (losesLandmark(old,p)?'<p role="alert"><strong>Residents love this landmark. '+(recorded?'Replacing it will erase the original design.':'Demolition permanently reduces neighborhood character by one point.')+'</strong></p>':'')+
 (losesSpace(old,p)?'<p role="alert"><strong>Neighbors will lose this public space.</strong></p>':'')

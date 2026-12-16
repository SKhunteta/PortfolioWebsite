import {spaces} from './vehicles.js'
import {overnightCurb,parkingPolicy} from './parking.js'
import {exitsFor} from './highways.js'
import {canDrive} from './sprawl.js'
import {transportCost} from './ownership.js'

const towns=[0,2,3,4,5]
const priorities=[
 {label:'Road access',ask:'Fund another highway serving this town or open six more overnight spaces.',action:'highways',link:'Plan a highway',message:'I’d like a quicker way home and somewhere to park when I get there.'},
 {label:'Quieter streets',ask:'Retire a highway here, install a sound wall or remove curb parking.',action:'roadEnvironment',link:'Review noise & air',message:'I’d like to hear the rain on the roof when I open my windows at night.'},
 {label:'Access without a car',ask:'Add a local bus route, a bike lane or a new rail connection.',action:'buses',link:'Draw a bus route',message:'There are jobs across town I could take if I could get there without buying a car.'}
]
const clamp=n=>Math.min(100,Math.max(0,n))
const numbers=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=100000)
export function restoreCouncil(s){
 const old=s.roadCouncil
 s.roadCouncil=Array.from({length:6},(_,d)=>{
  const v=old?.[d],p=v?.pledge
  const valid=p&&Number.isInteger(p.kind)&&priorities[p.kind]&&numbers(p.base)&&Number.isSafeInteger(p.due)&&p.due>=0
  const pledge=valid&&p.due>s.day&&p.due<=s.day+45?{kind:p.kind,due:p.due,base:p.base}:
   valid&&p.missed===true&&p.due<=s.day?{kind:p.kind,due:p.due,base:p.base,missed:true}:null
  return {share:numbers(v?.share)?v.share.map(clamp):null,pledge,
   cooldown:Number.isInteger(v?.cooldown)&&v.cooldown<=s.day+60?v.cooldown:0}
 })
}
function conditions(s,d,kind){
 const r=s.region,roads=exitsFor(r,d).length
 if(kind===0)return [roads,overnightCurb(r,d)+(d?r.plots[d]:s.lots).reduce((n,p,i)=>n+spaces(p,d,i),0),0]
 if(kind===1)return [10-roads,Number(!!r.life[d].soundWall),Number(!parkingPolicy(r,d).curb)]
 return [r.lines.filter(l=>l.id===d).length,r.bikes.lanes.filter(l=>l.id===d).length,d?Number(r.rail[d]):s.transit]
}
// Residents with the same travel needs can disagree. Keep their individual
// preferences stable and revisit the town results weekly, even off camera.
export function pollTown(s,d,people,coords,plan){
 const exits=exitsFor(s.region,d),r=s.region,policy=parkingPolicy(r,d),wall=r.life[d].soundWall
 const owners=new Set(s.vehicles.cars.filter(c=>c.owner!=null&&c.d===d).map(c=>c.owner))
 const signals=[0,0,0],speakers=[null,null,null],strength=[0,0,0]
 const sums=plan?.towns?.[d],search=(sums?.search||0)/Math.max(1,sums?.drive||0)
 const buses=r.lines.filter(l=>l.id===d).length
 const bike=r.bikes.lanes.filter(l=>l.id===d).length
 for(const p of people.values()){
  if(p.d!==d||p.status!=='housed'||p.age<18)continue
  const q=d?r.plots[d][p.i]:coords[p.i]
  const near=exits.some(e=>Math.hypot(e.x-(q?.x||0),e.z-(q?.z||0))<55)
  const mode=plan?.people?.get(p.id)?.mode
  const driver=owners.has(p.id)||mode==='drive'
  const cost=p.h?transportCost(s,p.h):0
  const burden=Math.min(20,Math.round(45*cost/Math.max(1,(p.h?.pay||0)-(p.h?.rent||0))))
  const reliant=!canDrive(s,p)
  const roll=Math.imul(p.id,2654435761)>>>0
  const scores=[
   (roll%43)+r.roads*10+(driver?37+Math.min(12,search):reliant?-24:0)+(r.estates[d]||0)*4,
   ((roll>>>8)%45)+(near?40:Math.min(16,exits.length*6))+(policy.curb?12:0)-(wall?12:0),
   ((roll>>>16)%46)+(reliant?32:driver?-8:9)+(buses||bike?0:9)+(r.rail[d]?0:8)+burden
  ]
  const k=scores.indexOf(Math.max(...scores))
  signals[k]++
  if(scores[k]>strength[k]){strength[k]=scores[k];speakers[k]=p}
 }
 const total=signals.reduce((a,b)=>a+b,0)
 return {total,speakers,signals,share:signals.map(n=>total?100*n/total:0)}
}
export function promiseTransport(s,d,kind){
 const v=s.roadCouncil[d]
 if(!towns.includes(d)||!Number.isInteger(kind)||!priorities[kind]||v.pledge||v.cooldown>s.day)return false
 if(kind===1&&!exitsFor(s.region,d).length&&!parkingPolicy(s.region,d).curb)return false
 v.pledge={kind,due:s.day+45,base:conditions(s,d,kind)}
 return true
}
export function councilDay(s,people,coords,plan,report){
 for(const d of towns){
  const v=s.roadCouncil[d],p=v.pledge
  if(s.day%7===0){
   const poll=pollTown(s,d,people,coords,plan)
   v.share=v.share?v.share.map((n,i)=>.65*n+.35*poll.share[i]):poll.share
  }
  if(!p)continue
  const complete=conditions(s,d,p.kind).some((n,i)=>n>=p.base[i]+(p.kind===0&&i===1?6:1))
  if(!complete){
   if(p.due>s.day||p.missed)continue
   // Keep the original town and baseline until the requested service exists.
   p.missed=true
   report(d,priorities[p.kind].label,'missed')
   continue
  }
  v.pledge=null
  v.cooldown=s.day+60
  report(d,priorities[p.kind].label,p.missed?'late':'kept')
 }
}
export function councilPanel(s,d,{people,coords,plan,btn,row}){
 const v=s.roadCouncil[d],poll=pollTown(s,d,people,coords,plan),share=v.share||poll.share
 const p=v.pledge
 let html='<p>'+poll.total+' adult residents · Support shifts each week as travel costs, road access and neighborhood conditions change.</p>'
 if(p?.missed){
  const item=priorities[p.kind]
  html+='<article class="report"><small>Open petition · '+item.label+'</small><p>Residents are still waiting. The next hearing opens 60 days after you deliver this promise.</p><p>'+item.ask+'</p>'+btn(item.action,item.link,'primary')+'</article>'
 }else if(p)html+='<article class="report"><small>Council promise · '+(p.due-s.day)+' days left</small><p>'+priorities[p.kind].ask+'</p></article>'
 else if(v.cooldown>s.day)html+=row('Next hearing','In '+(v.cooldown-s.day)+' days')
 else html+='<p>Choose one optional promise. You have 45 days to deliver it. If you miss the deadline, residents keep a petition open until you deliver. New promises here resume 60 days after delivery.</p>'
 for(const i of [0,1,2].sort((a,b)=>share[b]-share[a])){
  const item=priorities[i],who=poll.speakers[i]
  if(!who&&!share[i])continue
  const possible=i!==1||exitsFor(s.region,d).length||parkingPolicy(s.region,d).curb
  html+='<article class="report">'+row(item.label,Math.round(share[i])+'%')+
   '<progress class="transportPoll" aria-label="'+item.label+'" max="100" value="'+share[i]+'"></progress>'+
   (who?'<p class="quote">“'+item.message+'”</p>'+btn('ps-'+who.id,who.name+' · '+poll.signals[i]+' supporters today','storyLink'):'')+
   (possible?'<p>'+item.ask+'</p>'+(!p&&who&&v.cooldown<=s.day?btn('pledge-'+i,'Make this promise','action'):''):'')+
   btn(item.action,item.link,'action')+'</article>'
 }
 return html
}

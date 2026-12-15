// A single revocable charter. Salaries and ticket revenue are settled as a
// regional project after debt service. Never change the player's loan book.
import {lots,plotAt} from './lastChance.js'

const siteAt=m=>m===109?lots.lotE109:plotAt(m)
const charters=[
 {id:'reserve',name:'Protect the archaeological reserve',site:17,sign:'VALLEY RANGERS',color:0x28604a,
  cost:40,net:0,town:7,trade:'Ranger',jobs:7,visits:12,study:1,
  access:'Small guided walks',text:'Keep the dig intact. Permit fees cover a ranger team at Spruce Narrows and a weekly supply run to Widow’s Inlet.'},
 {id:'institute',name:'Fund a public research institute',site:584,sign:'RIDGE LAB',color:0x266273,
  cost:140,net:-3,town:6,trade:'Researcher',jobs:26,visits:4,study:4,
  access:'Researchers by appointment',text:'Bellhaven runs a public lab at the observatory. The fastest research requires a daily grant. Visitors stay on the ridge.'},
 {id:'license',name:'License the machine designs',site:383,sign:'PROTOTYPE SHOP',color:0x9b5129,
  cost:90,net:3,town:5,trade:'Mechanic',jobs:34,visits:0,study:1,
  access:'Private workshops',text:'Port Ellis hires a prototype crew. License fees return to the treasury, but the contractor keeps its lab closed to visitors.'},
 {id:'museum',name:'Reopen Town Hall as a museum',site:109,sign:'MUSEUM OF THE SHAFT',color:0x7c473b,
  cost:110,net:1,town:5,trade:'Guide',jobs:14,visits:48,study:1,
  access:'Public galleries',text:'Fund a Port Ellis tour desk. Tickets support the gallery. Every seven museum days, reopen another staff room in the boarding house, up to six.'},
 {id:'restrict',name:'Restrict the site',site:343,sign:'RECORDS OFFICE',color:0x364a67,
  cost:15,net:-1,town:0,trade:'Archivist',jobs:4,visits:0,study:0,
  access:'Confidential records',text:'Alderton archivists secure the original plates. No new studies or tour groups. Share a weekly stores delivery with Widow’s Inlet.'},
 {id:'publish',name:'Publish the research internationally',site:303,sign:'OPEN ARCHIVE',color:0x2b6164,
  cost:65,net:-1,town:0,trade:'Translator',jobs:12,visits:22,study:3,
  access:'Open exchange',text:'Visiting fellows help Alderton translators share the field notes. Coordinates stay private. Research is fast, but the exchange needs a daily subsidy.'},
 {id:'quiet',name:'Leave the chamber undisturbed',cost:0,net:0,jobs:0,visits:0,study:0,
  access:'No organized visits',text:'Close any operation and leave the buildings as you found them. Keep your discoveries and your own route underground.'}
]
const towns={0:'Alderton',5:'Port Ellis',6:'Bellhaven',7:'Spruce Narrows'}
const find=id=>charters.find(c=>c.id===id)
const natural=(x,cap=1e8)=>Number.isSafeInteger(x)&&x>=0&&x<=cap?x:0
const money=n=>(n<0?'−':'')+'$'+(Math.abs(n)*1000).toLocaleString('en-US')
const signed=n=>(n>0?'+':'')+money(n)
const hasRoute=q=>q.id==='reserve'||q.id==='restrict'
const floor=100
const studies=[
 [12,'A safer grip','The engine crew identifies the pressure sensors in Pip’s hands. Museum visitors can now use a working replica.','Every museum day brings 12 more visitors and $1,000 more in tickets.'],
 [28,'A lighter field pack','The same stabilizer fits a ranger and a walking test rig. The lab can share its battery packs.','Daily institute costs fall by $1,000. Shared stores deliveries bring one extra day of supplies.'],
 [48,'Quiet bearings','A matching ring in the ancient machine and the Port Ellis prototype reduces vibration.','The license pays $1,000 more per day. A fellowship pays the open archive’s operating costs.']
]
export function restore(raw){
 const active=find(raw?.active)?.id||''
 // Review screens are deliberately transient. Importing a city cannot confirm one.
 return {active,last:natural(raw?.last,Number.MAX_SAFE_INTEGER),held:!!active&&raw?.held===true,
  days:Object.fromEntries(charters.map(c=>[c.id,natural(raw?.days?.[c.id])])),
  visits:natural(raw?.visits,1e10),study:natural(raw?.study,48),
  balance:Number.isSafeInteger(raw?.balance)&&Math.abs(raw.balance)<=1e10?raw.balance:0}
}
function offer(p,q){
 const net=q.net+Number((q.id==='museum'&&p.study>=12)||(q.id==='institute'&&p.study>=28)||
  ((q.id==='publish'||q.id==='license')&&p.study>=48))
 const rooms=q.id==='museum'?Math.min(6,Math.floor(p.days.museum/7)):0
 return {net,rooms,jobs:q.jobs+rooms,visits:q.visits+(q.id==='museum'&&p.study>=12?12:0)}
}
function running(m){
 const p=m?.policy
 return m?.enabled===true&&m.heart===true&&p&&!p.held?find(p.active):null
}
// Recruitment enters the existing regional employment and migration model.
export function hire(s,d){
 const m=s.firstMachine,q=running(m)
 return q&&q.town===d?[offer(m.policy,q).jobs,q.sign,q.trade]:[0]
}
export function daily(s){
 const m=s.firstMachine,q=running(m)
 if(!q||q.id==='quiet')return ''
 const p=m.policy
 if(p.last>=s.day)return ''
 p.last=s.day
 const {net,visits,rooms}=offer(p,q)
 if(net<0&&s.cash+net<floor){
  p.held=true
  return 'Last Chance · Grant paused to protect the $100,000 reserve. Resume in the casebook.'
 }
 s.cash+=net
 p.balance+=net
 p.visits+=visits
 const days=++p.days[q.id]
 const old=p.study
 p.study=Math.min(48,old+q.study)
 const news=[]
 for(const [n,name] of studies)if(old<n&&p.study>=n)news.push('Study complete · '+name)
 if(offer(p,q).rooms>rooms)news.push('Boarding house · Room '+(rooms+1)+' reopened for a resident guide')
 if(days%7===0&&hasRoute(q)){
  const inlet=s.north?.towns?.[10]
  if(inlet&&inlet.stock<21){
   const added=Math.min(21-inlet.stock,old>=28?2:1)
   inlet.stock+=added
   news.push('Widow’s Inlet · +'+added+' days of supplies')
  }
 }
 if(days%28===0)news.push(p.visits.toLocaleString('en-US')+' visits to date · '+signed(p.balance)+' overall')
 return news.length?'Last Chance · '+news.join(' · '):''
}

export function act({s,m,met},id){
 if(!met||!m.enabled||!m.heart)return false
 const p=m.policy
 if(id==='cancel'){delete p.review;return true}
 if(id==='resume'&&p.held){
  const q=find(p.active)
  if(!q||s.cash+offer(p,q).net<floor)return false
  p.held=false;p.last=s.day
  return true
 }
 if(typeof id!=='string')return false
 const q=find(id.slice(3))
 if(!q||q.id===p.active)return false
 if(id.startsWith('ask')){p.review=q.id;return true}
 if(!id.startsWith('set')||p.review!==q.id||s.cash<q.cost&&q.cost>0)return false
 s.cash-=q.cost;p.balance-=q.cost
 p.active=q.id;p.held=false;p.last=s.day
 delete p.review
 return true
}
function terms(p,q){
 const {net,jobs,visits}=offer(p,q)
 return '<p>'+q.text+'</p><p><b>'+q.access+'</b> · '+visits+' visits/day · '+q.study+' research/day'+
  (jobs?'<br>'+jobs+' jobs in '+towns[q.town]+' · '+q.trade+'<br>'+siteAt(q.site).sign+' · '+q.site+' m north of the gate':'')+
  '</p><p>Setup '+money(q.cost)+' · '+signed(net)+'/day after wages</p>'
}
export function render({s,m,met,btn}){
 if(!met||!m.enabled||!m.heart)return '<p>The council has no site proposal yet.</p>'
 const p=m.policy,q=find(p.active),next=find(p.review)
 let h='<small>Last Chance · Site charter</small>'
 if(next){
  const ok=!next.cost||s.cash>=next.cost
  return h+'<h3>'+next.name+'</h3>'+terms(p,next)+
   (q?'<p>Replaces “'+q.name+'”. Its jobs and public access end. Setup costs are never refunded.</p>':'')+
   '<p>Available '+money(s.cash)+' · '+(ok?'After approval '+money(s.cash-next.cost):'Short by '+money(next.cost-s.cash))+'.</p>'+
   (next.net<0?'<p>Grants pause before cash falls below $100,000.</p>':'')+
   (ok?btn('set'+next.id,'Confirm · '+(next.cost?money(next.cost):'No charge'),'primary'):'')+btn('cancel','Back without changing')
 }
 if(q){
  const {rooms,net,jobs,visits}=offer(p,q)
  h+='<h3>'+q.name+'</h3>'
  if(p.held)h+='<p>Grant paused. No jobs, visitors or costs until you resume with $100,000 left after one day.</p>'+
   (s.cash+net>=floor?btn('resume','Resume grant'):'')
  else h+='<p>'+q.access+' · '+visits+' visits/day · '+signed(net)+'/day'+
   (jobs?'<br>'+jobs+' jobs in '+towns[q.town]+' · '+q.trade+'<br>Visit '+q.sign+' at '+siteAt(q.site).sign+', '+q.site+' m north of the gate.':'')+'</p>'
  h+='<p>'+q.text+' Research advances by '+q.study+' per operating day.</p>'
  if(q.id==='museum')h+='<p>Boarding house · '+rooms+' of 6 rooms restored'+(rooms<6?' · Next in '+(7-p.days.museum%7)+' operating days':'')+'. Each open room adds a resident guide to the tour desk.</p>'
  h+='<p>All charters · '+p.visits.toLocaleString('en-US')+' visits · '+signed(p.balance)+' including setup</p>'
 }else h+='<p>No charter in force. Take as long as you like. Nothing changes until you approve a proposal.</p>'
 h+='<details><summary>Research · '+p.study+' / 48</summary>'
 for(const [n,title,text,benefit] of studies)h+='<p><b>'+title+' · '+(p.study>=n?'Complete':n+' points')+'</b><br>'+(p.study>=n?text+' ':'')+benefit+'</p>'
 h+='</details><p>Choose one approach. It can be replaced later. Setup is due each time. Daily transfers settle separately after loan payments. Your access to the mine stays open.</p>'
 for(const c of charters)if(c!==q)h+='<details><summary>'+c.name+'</summary>'+terms(p,c)+btn('ask'+c.id,'Review proposal')+'</details>'
 return h
}

// Reuse intact structures. Nothing occupies the walking lane or obstructs
// historical objects. Signs follow the forest tile's normal disposal path.
export function drawPolicy(m,{T,put,group,cube,height},x,z,size){
 const q=running(m)
 if(!q||!q.site||size>256)return
 function facade(site,color,name,lit){
  const b=siteAt(site),{side:k,z:v}=b
  if(b.x<x||b.x>=x+size||v<z||v>=z+size)return
  const u=b.x-k*4,y=height(b.x,v)
  const box=(a,h,d,w,t,l,c)=>put(cube,c,u-k*a,y+h,v+d,w,t,l)
  for(let i=0;i<lit;i++){
   const j=i%2===0?1:-1
   box(.46,1.97+Math.floor(i/2)*3.44,j*b.w*.29,.065,1.52,1.75,0xffcf79)
   box(.51,1.97+Math.floor(i/2)*3.44,j*b.w*.29,.06,1.58,.1,0x46372f)
   box(.51,1.97+Math.floor(i/2)*3.44,j*b.w*.29,.06,.1,1.85,0x46372f)
  }
  box(.69,2.92,0,1.56,.14,3.4,color)
  for(const j of [-1,1]){
   box(.42,2.42,j*1.33,.24,.48,.25,0xffdf87)
   box(.44,2.7,j*1.33,.38,.1,.36,color)
  }
  box(1.48,2.97,0,.12,.58,3.42,color)
  if(!T)return
  const c=document.createElement('canvas');c.width=640;c.height=100
  const g=c.getContext('2d')
  g.fillStyle='#'+color.toString(16).padStart(6,'0');g.fillRect(0,0,640,100)
  g.fillStyle='#fff5d9';g.textAlign='center';g.font='bold 51px Georgia'
  g.fillText(name,320,69,586)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(3.32,.53),new T.MeshBasicMaterial({map:tex}))
  sign.position.set(u-k*1.56,y+2.97,v);sign.rotation.y=-k*Math.PI/2
  sign.userData.sign=true;group.add(sign)
 }
 facade(q.site,q.color,q.sign,2)
 const rooms=offer(m.policy,q).rooms
 if(rooms)facade(-49,q.color,rooms+' GUIDE'+(rooms===1?'':'S')+' IN RESIDENCE',Math.min(4,rooms))
}

import {feedbackButton} from './feedback.js'
import {paintPlan,drawPlan,transit} from './cartography.js'
import {roadsFor,lengthOf} from './bus.js'
import {sketch,laneValid,laneQuote,dockCost,placeDock,network,bikeShift,served,upkeep,limits,laneInk,dockInk} from './bikes.js'
// Bike lanes and bike share studio. Shares the bus studio's layout and styles.
export function bikePlanner({state,id,homes,name,here,pos,plan,commit,leave}){
 const base=paintPlan(plan),bikes=()=>state.region.bikes
 const root=document.createElement('dialog')
 root.id='dispatch';root.className='bikes'
 root.setAttribute('aria-label','Bike lane and bike share planner')
 root.innerHTML=`<section><header>${feedbackButton}<small>Alderton Transit &nbsp; / &nbsp; Active travel</small><h2>${name}</h2></header>
 <div class="streetPlan"><canvas aria-label="Paint bike lanes and place bike-share docks on the street map"></canvas></div>
 <footer><span style="color:${laneInk}">━ Bike lane</span> · <span style="color:${dockInk}">■ Dock</span> · <span style="color:#89dfd0">● Within ${limits.reach} m of a dock</span> · <span style="color:#f8a096">○ Not yet</span></footer></section>
 <aside><button class="dismiss" aria-label="Close bike planner" data-b="exit">×</button>
 <small>Streets for cycling</small><h2>Bike lanes &amp; share</h2>
 <div id="services"></div>
 <div class="layers"><button data-b="lane">Paint lane</button><button data-b="dock">Place docks</button></div>
 <p id="help"></p><div class="buttons"><button data-b="undo">Undo</button><button data-b="clear">Clear</button></div>
 <div id="impact" aria-live="polite"></div>
 <details><summary>How cycling is estimated</summary><p>Lanes are painted on both curbs of the streets you trace and stop short of junctions. Shared stretches count once for cost, upkeep and ridership. A dock lends bikes to homes within ${limits.reach} m. Docks on a painted lane draw more riders. Fewer people ride in heavy rain and late at night. Estimates exclude hills, theft and the weather on any particular day.</p></details>
 <div id="readout"></div><p role="status"></p><button class="primary" data-b="launch"></button>
 <div id="manage"></div><button class="action" data-b="exit">Return to city</button></aside>`
 document.body.append(root);root.showModal()
 const $=s=>root.querySelector(s),c=$('canvas'),g=c.getContext('2d'),grid=state.region.grid,roads=roadsFor(id,grid),msg=$('[role=status]')
 let editing=null,path=[],add=[],drop=[],tool='lane',undo=[],stroke=[],pointer=null,w,h,k,x0,z0,confirm=false
 const xy=([x,z])=>[x0+x*k,z0+z*k]
 const world=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left-x0)/k,(e.clientY-r.top-z0)/k]}
 const lanes=()=>bikes().lanes.filter(l=>l.id===id)
 const docks=()=>bikes().docks.filter(d=>d.id===id)
 const draft=()=>({id,path})
 const changed=()=>editing?JSON.stringify(path)!==JSON.stringify(editing.path):path.length>0
 const snapshot=()=>[path,add,drop]
 function remember(){undo.push(snapshot());if(undo.length>40)undo.shift()}
 // The network as it would be after building the current draft.
 function proposal(){
  const b=bikes(),lane=laneValid(draft(),grid)&&changed()?draft():null
  return {lanes:[...b.lanes.filter(l=>l!==editing||!lane),...(lane?[lane]:[])],docks:[...b.docks.filter(d=>!drop.includes(d)),...add],rides:b.rides}
 }
 function quote(){
  const lane=laneValid(draft(),grid)&&changed()?draft():null
  const {metres,cost}=lane?laneQuote(bikes(),lane,editing):{metres:0,cost:0}
  return {lane,duplicate:lane&&!metres,cost,amount:cost+add.length*dockCost}
 }
 function select(l){
  editing=l;path=l?.path||[];add=[];drop=[];undo=[];stroke=[];confirm=false;msg.textContent=''
  tool=l?'dock':'lane';refresh()
 }
 function refresh(){
  const list=lanes()
  $('#services').innerHTML=list.map((v,i)=>`<button data-b="${i}" aria-pressed="${v===editing}" style="--ink:${laneInk}">L${i+1}</button>`).join('')+
   (list.length<limits.lanes?'<button data-b="new" aria-pressed="'+!editing+'">+ New lane</button>':'')
  for(const b of root.querySelectorAll('.layers button'))b.setAttribute('aria-pressed',tool===b.dataset.b)
  $('#help').textContent=tool==='lane'?'Trace streets with a finger, pen or mouse, turning at junctions. A fresh stroke redraws the lane.':'Tap a street to add a dock. Tap a dock to remove it, or tap a new one again to take it back.'
  $('[data-b=undo]').disabled=!undo.length
  $('[data-b=clear]').disabled=!path.length
  const before=network(bikes(),id),next=proposal(),after=network(next,id)
  const reachNow=served(homes,bikes(),id),reachNext=served(homes,next,id)
  const shiftNow=bikeShift(bikes(),id),shiftNext=bikeShift(next,id)
  $('#impact').innerHTML='<small>Bike-share reach · '+reachNext.covered+' / '+reachNext.total+' homes</small>'+
   '<strong>'+(reachNext.covered-reachNow.covered>=0?'+':'')+(reachNext.covered-reachNow.covered)+' homes · trips by car −'+shiftNext+' pts'+(shiftNext!==shiftNow?' (now −'+shiftNow+')':'')+'</strong><br>'+
   after.metres+' m of lane · '+after.docks+' docks · '+after.linked+' on a lane'+
   (after.docks&&!after.linked?'<p>Put a dock on a painted lane to draw more riders.</p>':'')+
   (!after.metres&&!after.docks?'<p>Start with a lane between homes and the station or market, then add docks along it.</p>':'')
  const {lane,duplicate,cost,amount}=quote()
  $('#readout').innerHTML='<small style="color:'+laneInk+'">'+(editing?'L'+(lanes().indexOf(editing)+1):'New lane')+'</small><p>'+Math.round(lengthOf(path))+' m'+(lane?' · $'+cost+'k':'')+' &nbsp; · &nbsp; Docks $'+dockCost+'k each</p><p>Funds $'+Math.floor(state.cash).toLocaleString()+'k &nbsp; · &nbsp; $'+upkeep(next)+'k regional upkeep per budget</p>'
  const launch=$('[data-b=launch]'),nothing=!changed()&&!add.length&&!drop.length
  const badLane=path.length&&changed()&&!lane
  launch.disabled=nothing||badLane||duplicate||amount>state.cash
  launch.textContent=duplicate?'Already painted':badLane?'Paint at least 20 m':nothing?(before.metres||before.docks?'Network open':'Paint a lane or place a dock'):amount>state.cash?'Need $'+amount+'k':(amount?'Build · $'+amount+'k':'Save changes')
  $('#manage').innerHTML=editing?'<button class="action" data-b="delete">'+(confirm?'Confirm removal':'Remove lane')+'</button>':''
  paint()
 }
 function paint(){
  if(!w)return
  const line=(pts,color,width)=>{
   g.strokeStyle=color;g.lineWidth=width;g.beginPath()
   pts.forEach((p,i)=>i?g.lineTo(...xy(p)):g.moveTo(...xy(p)));g.stroke()
  }
  const dot=(p,r,fill,rim='#122733')=>{g.beginPath();g.arc(...xy(p),r,0,Math.PI*2);g.fillStyle=fill;g.fill();g.strokeStyle=rim;g.lineWidth=2;g.stroke()}
  const square=(p,r,fill,rim='#122733')=>{const [x,y]=xy(p);g.fillStyle=fill;g.fillRect(x-r,y-r,r*2,r*2);g.strokeStyle=rim;g.lineWidth=2;g.strokeRect(x-r,y-r,r*2,r*2)}
  g.fillStyle='#142b35';g.fillRect(0,0,w,h)
  drawPlan(g,base,x0,z0,k)
  g.lineCap=g.lineJoin='round'
  for(const [a,b,d,e] of roads){
   line([[a,b],[d,e]],'#19262b',Math.max(11,k*11))
   line([[a,b],[d,e]],'#62767b',Math.max(8,k*9))
  }
  g.globalAlpha=.45;transit(g,base,state.region,state.seconds,xy,true,true);g.globalAlpha=1
  const next=proposal()
  for(const d of next.docks)if(d.id===id)dot([d.x,d.z],limits.reach*k,'#efcb7d0c','#efcb7d40')
  for(const p of homes){
   const hit=next.docks.some(d=>d.id===id&&Math.hypot(d.x-p.x,d.z-p.z)<=limits.reach)
   const color=hit?'#89dfd0':'#f8a096'
   dot([p.x,p.z],Math.min(10,3+Math.sqrt(p.count)*.72),hit?color:'#17272e',color)
  }
  if(here)dot(pos,6,'#89c9ff','#e4f3ff')
  for(const l of lanes())if(l!==editing){g.globalAlpha=.6;line(l.path,'#132329',6);line(l.path,laneInk,3);g.globalAlpha=1}
  if(path.length>1){line(path,'#132329',9);line(path,laneInk,5);g.setLineDash([2,6]);line(path,'#e9fff0',1.5);g.setLineDash([])}
  for(const d of docks()){
   const gone=drop.includes(d)
   square([d.x,d.z],6,gone?'#17272e':dockInk,gone?'#f8a096':'#122733')
   if(gone){const [x,y]=xy([d.x,d.z]);g.strokeStyle='#f8a096';g.beginPath();g.moveTo(x-5,y-5);g.lineTo(x+5,y+5);g.moveTo(x+5,y-5);g.lineTo(x-5,y+5);g.stroke()}
  }
  for(const d of add){square([d.x,d.z],6,'#fff3c8',dockInk)}
  if(stroke.length&&tool==='lane'){g.setLineDash([3,5]);line(stroke,'#fff9d9',2);g.setLineDash([])}
 }
 const ro=new ResizeObserver(()=>{
  const r=c.getBoundingClientRect();w=r.width;h=r.height
  const ratio=Math.min(2,window.devicePixelRatio)
  c.width=w*ratio;c.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)
  const [left,top,right,bottom]=base.bounds
  k=Math.min((w-18)/(right-left),(h-18)/(bottom-top))
  x0=(w-(right+left)*k)/2;z0=(h-(top+bottom)*k)/2;paint()
 })
 ro.observe(c)
 function close(){ro.disconnect();root.close();root.remove();leave()}
 root.oncancel=e=>{e.preventDefault();close()}
 root.onclick=e=>{
  const a=e.target.closest('[data-b]')?.dataset.b
  if(!a||pointer!==null)return
  msg.textContent=''
  if(a==='exit')return close()
  if(a==='new')return select(null)
  if(!isNaN(+a))return select(lanes()[+a])
  if(a==='delete'&&editing){
   if(confirm){commit({old:editing,lane:null,add:[],drop:[]});msg.textContent='Lane removed. The paint comes off overnight.';return select(null)}
   confirm=true;refresh();return
  }
  confirm=false
  if(a==='lane'||a==='dock')tool=a
  if(a==='undo'&&undo.length)[path,add,drop]=undo.pop()
  if(a==='clear'){remember();path=[];tool='lane'}
  if(a==='launch'){
   const {lane,duplicate,amount}=quote()
   if(duplicate||!commit({old:lane?editing:null,lane,add,drop,cost:amount}))return
   const kept=lane||editing
   msg.textContent=(lane?'Lane painted. ':'')+(add.length?add.length+' dock'+(add.length>1?'s':'')+' open. ':'')+(drop.length?drop.length+' removed. ':'')+(here?'Walk to a dock to borrow a bike.':'')
   const note=msg.textContent
   select(kept&&lanes().includes(kept)?kept:null);msg.textContent=note;return
  }
  refresh()
 }
 function sample(e){
  const pt=world(e);stroke.push(pt)
  if(stroke.length>500)stroke=stroke.filter((_,i)=>i%2===0)
  if(tool==='lane')path=sketch(id,stroke,grid)
  paint()
 }
 c.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return
  e.preventDefault();pointer=e.pointerId;c.setPointerCapture(pointer)
  confirm=false;msg.textContent='';remember()
  sample(e)
 }
 c.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  const [x,z]=world(e),[a,b]=stroke.at(-1)
  if(Math.hypot(x-a,z-b)*k>3)sample(e)
 }
 function revert(){[path,add,drop]=undo.pop();stroke=[];pointer=null;refresh()}
 c.onpointercancel=c.onlostpointercapture=e=>{if(pointer===e.pointerId)revert()}
 c.onpointerup=e=>{
  if(pointer!==e.pointerId)return
  c.onpointermove(e)
  if(tool==='lane'){
   if(!laneValid(draft(),grid)){revert();msg.textContent='Follow a connected street for at least 20 m. Keep the lane under 1,200 m.';return}
   if(quote().duplicate){revert();msg.textContent='Those streets already have bike lanes. Trace an unpainted stretch to extend the network.';return}
  }else{
   const pt=stroke[0],near=d=>Math.hypot(d.x-pt[0],d.z-pt[1])*k<=14
   const fresh=add.find(near),old=docks().find(near)
   if(fresh)add=add.filter(d=>d!==fresh)
   else if(old)drop=drop.includes(old)?drop.filter(d=>d!==old):[...drop,old]
   else{
    const pending={...bikes(),docks:[...bikes().docks.filter(d=>!drop.includes(d)),...add]}
    const r=placeDock(pending,id,pt,grid)
    if(r.error){undo.pop();msg.textContent=r.error}
    else add=[...add,r.dock]
   }
  }
  stroke=[];pointer=null;refresh()
 }
 select(null)
}

import {evaluate,suggestions,placeStops} from './demand.js'
import {roadsFor,sketch,locate,closest,lengthOf,inks,routeName,valid,cost,busAt,stopsOf,looped} from './bus.js'
export function dispatch({state,id,data,petition,name,here,pos,blocks,commit,board,leave}){
 const root=document.createElement('dialog')
 root.id='dispatch'
 root.setAttribute('aria-label','Bus route studio')
 root.innerHTML=`<section><header><small>Alderton Transit &nbsp; / &nbsp; Bus routes</small><h2>${name}</h2></header>
 <div class="streetPlan"><canvas aria-label="Sketch a bus route on the street map"></canvas></div>
 <footer><span class="keydot"></span> Stop · <span style="color:#f8a096">○ Unserved</span> · <span style="color:#89dfd0">● Served</span> · <span style="color:#ffd27a">● Draft</span> · ◆ Destination</footer></section>
 <aside><button class="dismiss" aria-label="Close bus planner" data-b="exit">×</button>
 <small>Service design</small><h2>Local buses</h2>
 <div id="services"></div>
 <div class="buttons"><button data-b="suggest">Suggest route</button><button data-b="fit">Fit stops</button></div>
 <button class="action" data-b="reach">Compare widest reach</button>
 <div id="impact" aria-live="polite"></div>
 <details><summary>How we compare routes</summary><p>Each occupied home or cottage counts once within 32 m of a stop, measured in a straight line. We compare bus access with today’s service. Rail and shops are destinations. Suggestions weigh new homes, petitions and connections against cost and time. Estimates exclude transfers, terrain and actual ridership.</p></details>
 <div class="layers"><button data-b="draw">Draw route</button><button data-b="stop">Place stops</button></div>
 <p id="help"></p><div class="buttons"><button data-b="undo">Undo</button><button data-b="clear">Clear</button></div>
 <div id="readout"></div><p role="status"></p><button class="primary" data-b="launch"></button>
 <div id="manage"></div><button class="action" data-b="exit">Return to city</button></aside>`
 document.body.append(root);root.showModal()
 const $=s=>root.querySelector(s),c=$('canvas'),g=c.getContext('2d'),roads=roadsFor(id),msg=$('[role=status]')
 let editing=null,slot,path=[],stops=[],tool='draw',undo=[],stroke=[],pointer=null,w,h,k,x0,z0,confirm=false
 const xy=([x,z])=>[x0+x*k,z0+z*k]
 const world=e=>{let r=c.getBoundingClientRect();return [(e.clientX-r.left-x0)/k,(e.clientY-r.top-z0)/k]}
 const lines=()=>state.region.lines.filter(l=>l.id===id)
 const draft=()=>({id,slot,path,stops,start:state.region.serviceTime})
 let choices,choice=0
 function select(l){
  choices=null;choice=0
  editing=l;slot=l?.slot??inks.findIndex((_,i)=>!lines().some(v=>v.slot===i))
  if(slot<0)return select(lines()[0])
  path=l?.path||[];stops=l?.stops||[];tool=l?'stop':'draw';undo=[];stroke=[];confirm=false;msg.textContent=''
  refresh()
 }
 function refresh(){
  const l=draft(),ok=valid(l),len=lengthOf(path),amount=ok?Math.max(0,cost(l)-(editing?cost(editing):0)):0
  $('#services').innerHTML=lines().map(v=>`<button data-b="${v.slot}" aria-pressed="${v===editing}" style="--ink:${inks[v.slot]}">${routeName(v)}</button>`).join('')+(lines().length<6?'<button data-b="new" aria-pressed="'+!editing+'">+ New</button>':'')
  for(const b of root.querySelectorAll('.layers button'))b.setAttribute('aria-pressed',tool===b.dataset.b)
  $('#help').textContent=tool==='draw'?'Trace streets with a finger, pen or mouse. Start at one end and turn at junctions. A fresh stroke redraws the line.':'Tap the line to add a stop, or drag along it to paint several. Tap an extra stop to remove it. Terminals are automatic.'
  $('[data-b=undo]').disabled=!undo.length
  $('[data-b=clear]').disabled=!path.length
  $('[data-b=stop]').disabled=!path.length
  $('#readout').innerHTML='<small style="color:'+inks[slot]+'">'+routeName(l)+' &nbsp; / &nbsp; '+(ok&&looped(l)?'Loop':'Two-way')+'</small><p>'+Math.round(len)+' m &nbsp; · &nbsp; '+(ok?stopsOf(l).length:0)+' stops'+(ok?' &nbsp; · &nbsp; every '+busAt(l,state.region.serviceTime).period+' s':'')+'</p><p>Funds $'+Math.floor(state.cash).toLocaleString()+'k &nbsp; · &nbsp; $2k upkeep per budget</p>'
  $('[data-b=fit]').disabled=!ok
  $('[data-b=suggest]').textContent=choices?'Next option':'Suggest route'
  const r=evaluate(data,lines(),ok?l:null,editing)
  $('#impact').innerHTML='<small>Bus access · '+r.covered+' / '+r.total+' homes</small>'+(ok?
   '<strong>+'+r.gain+' newly served · '+r.lost+' lost</strong><br>'+r.repeat+' also on other lines · '+r.petitions+' petitions reached<br>'+
   (r.hubs.length?'Connects to '+[...new Set(r.hubs.map(h=>h.label))].join(', '):'No nearby destination')+
   (petition?'<br>Selected home · '+(r.points.some(p=>p.hit&&p.focus)?'on route':'outside route'):'')+
   '<br>'+busAt(l,0).period+' s cycle · $'+amount+'k to launch':
   '<p>Try a suggested route or sketch one and fit stops to the homes along it.</p>')
  const launch=$('[data-b=launch]')
  const unchanged=editing&&JSON.stringify([path,stops])===JSON.stringify([editing.path,editing.stops])
  launch.disabled=!ok||amount>state.cash||unchanged
  launch.textContent=!ok?'Draw at least 20 m':unchanged?'Service running':amount>state.cash?'Need $'+amount+'k':(editing?'Update service':'Start service')+(amount?' · $'+amount+'k':'')
  $('#manage').innerHTML=editing?((here&&editing.path===path&&editing.stops===stops?'<button class="action" data-b="ride">Ride '+routeName(editing)+'</button>':here?'<p>Update service before boarding this version.</p>':'<p>Travel here to ride this bus.</p>')+'<button class="action" data-b="delete">'+(confirm?'Confirm removal':'Remove line')+'</button>'):''
  paint()
 }
 function paint(){
  if(!w)return
  const line=(pts,color,width)=>{
   g.strokeStyle=color;g.lineWidth=width;g.beginPath()
   pts.forEach((p,i)=>i?g.lineTo(...xy(p)):g.moveTo(...xy(p)));g.stroke()
  }
  const dot=(p,r,fill,rim='#122733')=>{g.beginPath();g.arc(...xy(p),r,0,Math.PI*2);g.fillStyle=fill;g.fill();g.strokeStyle=rim;g.lineWidth=2;g.stroke()}
  const label=(p,str,color='#e7e2cb',size=11)=>{
   g.font='600 '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle'
   g.strokeStyle='#17272e';g.lineWidth=3;g.strokeText(str,...xy(p));g.fillStyle=color;g.fillText(str,...xy(p))
  }
  const rect=(x,z,a,b,col)=>{g.fillStyle=col;g.fillRect(...xy([x,z]),a*k,b*k)}
  g.fillStyle=id?'#253a35':'#233238';g.fillRect(0,0,w,h)
  g.lineCap=g.lineJoin='round'
  if(!id||id===5)rect(-1500,-1500,id?1428:1435,3000,'#133343')
  if(id===4){rect(-180,-800,52,1600,'#133343');rect(32,-112,17,175,'#133343')}
  if(id)for(let [x,z,a,b] of blocks)rect(x-a,z-b,2*a,2*b,'#43544e')
  else for(let [x,z,a,b,park] of blocks)rect(x-a/2,z-b/2,a,b,park?'#416252':'#405259')
  for(let [a,b,d,e] of roads){
   line([[a,b],[d,e]],'#19262b',Math.max(11,k*11))
   line([[a,b],[d,e]],'#62767b',Math.max(8,k*9))
   g.setLineDash([4,6]);line([[a,b],[d,e]],'#b6c1b9',1);g.setLineDash([])
  }
  if(state.region.rail[id]){
   line([[-11,id?10:-100],[-11,id?109:50]],'#a0c4c8',2)
   for(let z of id?[12]:[-65,12]){dot([-11,z],10,'#8fd7ce');label([-11,z],'R','#fff')}
  }
  if(!id){
   label([-32,-74],'North Basin');label([26,25],'Quay');label([-34,24],'Salt Market')
  }else{
   label([45,-55],id===4?'Mill River':'Farmland')
   label([-35,10],'Market');label([52,84],'Willow Lane')
   if(id===4)label([-154,39],'West Fork')
  }
  if(id===4&&Number.isFinite(state.region.life[4].viaduct)){
   line([[-212,46],[-107,46]],'#99cccc',2)
   for(let x of [-202,-126]){dot([x,46],7,'#8fd7ce');label([x,46],'R','#fff',9)}
  }
  const preview=draft()
  const report=evaluate(data,lines(),valid(preview)?preview:null,editing)
  for(const p of report.points){
   const color=p.hit?'#ffd27a':p.also?'#89dfd0':'#f8a096'
   dot([p.x,p.z],Math.min(10,3+Math.sqrt(p.count)*.72),p.hit||p.also?color:'#17272e',color)
   if(p.petition)label([p.x,p.z-10],'!', '#ffdb9b',15)
  }
  for(const p of data.hubs)if(p.label!=='Rail')label([p.x,p.z],'◆','#fff9d9',14)
  if(petition){
   const p=[petition.x,petition.z]
   dot(p,32*k,"#ffd48026","#ffd480");dot(p,4,"#ffd480");label([p[0],p[1]-6],"Home · 32 m","#ffe5a8")
  }
  if(here)dot(pos,6,'#89c9ff','#e4f3ff')
  const show=(l,active)=>{
   if(l.path.length<2)return
   g.globalAlpha=active?1:.52
   line(l.path,'#132329',active?8:5);line(l.path,inks[l.slot],active?5:3)
   for(let s of stopsOf(l)){
    let {x,z}=locate(l.path,s)
    dot([x,z],active?7:4,inks[l.slot]);dot([x,z],2,'#172126')
   }
   g.globalAlpha=1
  }
  if(valid(preview))for(const q of stopsOf(preview)){
   const p=locate(path,q)
   dot([p.x,p.z],32*k,'#efcb7d0c','#efcb7d45')
  }
  for(let l of lines())if(l!==editing)show(l,false)
  show(draft(),true)
  if(editing&&path===editing.path&&stops===editing.stops){
   const b=busAt(editing,state.region.serviceTime)
   dot([b.x,b.z],10,inks[slot]);label([b.x,b.z],routeName(editing),'#fff',10)
  }
  if(stroke.length&&tool==='draw'){g.setLineDash([3,5]);line(stroke,'#fff9d9',2);g.setLineDash([])}
 }
 const ro=new ResizeObserver(()=>{
  let r=c.getBoundingClientRect();w=r.width;h=r.height
  let ratio=Math.min(2,window.devicePixelRatio)
  c.width=w*ratio;c.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)
  const [left,top,right,bottom]=id?[id===4?-224:id===5?-83:-123,-113,201,113]:[-68,-110,163,60]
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
  if(!isNaN(+a))return select(lines().find(l=>l.slot===+a))
  if(a==='ride'){close();board(editing);return}
  if(a==='delete'&&editing){
   if(confirm){commit(editing,null);return select(null)}
   confirm=true;refresh();return
  }
  confirm=false
  if(a==='suggest'||a==='reach'||a==='fit'&&valid(draft())){
   undo.push([path,stops]);if(undo.length>40)undo.shift()
   if(a==='suggest'||a==='reach'){
    choices??=suggestions(id,slot,data,lines(),editing)
    const options=petition&&choices.some(v=>v.score>5000)?choices.filter(v=>v.score>5000):choices
    const best=options.reduce((a,b)=>b.report.covered>a.report.covered?b:a)
    const route=(a==='reach'?best:options[choice++%options.length]).line
    path=route.path;stops=route.stops
   }else stops=placeStops(path,data,lines().filter(l=>l!==editing))
   tool='stop'
  }
  if(a==='draw'||a==='stop')tool=a
  if(a==='undo'&&undo.length){[path,stops]=undo.pop();tool=path.length?'stop':'draw'}
  if(a==='clear'){undo.push([path,stops]);path=[];stops=[];tool='draw'}
  if(a==='launch'&&valid(draft())){
   const next=draft()
   if(editing&&JSON.stringify([path,stops])===JSON.stringify([editing.path,editing.stops])){
    msg.textContent='Already running. Draw a new path or adjust the stops to change this line.';return
   }
   if(!commit(editing,next))return
   select(next);msg.textContent=routeName(next)+' is running. '+(here?'Ride it now or walk to a stop.':'');return
  }
  refresh()
 }
 function sample(e){
  const pt=world(e);stroke.push(pt)
  if(stroke.length>500)stroke=stroke.filter((_,i)=>i%2===0)
  if(tool==='draw'){
   path=sketch(id,stroke);stops=path.length>1?[0,lengthOf(path)]:[]
  }else{
   const {gap,s}=closest(path,pt)
   if(gap*k<=24&&stops.length<24&&stops.every(v=>Math.abs(v-s)>=(stroke.length===1?10:30)))stops=[...stops,s].sort((a,b)=>a-b)
  }
  paint()
 }
 c.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return
  e.preventDefault();pointer=e.pointerId;c.setPointerCapture(pointer)
  confirm=false;msg.textContent='';undo.push([path,stops]);if(undo.length>40)undo.shift()
  sample(e)
 }
 c.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  const [x,z]=world(e),[a,b]=stroke.at(-1)
  if(Math.hypot(x-a,z-b)*k>3)sample(e)
 }
 function revert(){[path,stops]=undo.pop();stroke=[];pointer=null;refresh()}
 c.onpointercancel=c.onlostpointercapture=e=>{if(pointer===e.pointerId)revert()}
 c.onpointerup=e=>{
  if(pointer!==e.pointerId)return
  c.onpointermove(e)
  if(tool==='draw'){
   if(!valid(draft())){revert();msg.textContent='Follow a connected street for at least 20 m. Keep the path under 1,200 m.';return}
   if(looped(draft())&&stops.length===2)stops=[0,Math.round(stops[1]/2),stops[1]]
   tool='stop'
  }else if(undo.at(-1)[1]===stops){
   const {gap,s}=closest(path,stroke[0])
   const found=stops.slice(1,-1).find(v=>Math.abs(v-s)*k<=13)
   if(found!==undefined&&gap*k<20&&stroke.length<=3&&(!looped(draft())||stops.length>3))stops=stops.filter(v=>v!==found)
   else{undo.pop();msg.textContent='Tap the route at least 10 m from another stop.'}
  }
  stroke=[];pointer=null;refresh()
 }
 select(null)
}

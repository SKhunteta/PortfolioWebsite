import {feedbackButton} from './feedback.js'
import {paintPlan,drawPlan} from './cartography.js'
import {valid,routeName} from './bus.js'
import {laneValid,dockValid} from './bikes.js'
import {section,maxRow,surfaces} from './streetSection.js'
import {editableBlocks,identical,additions,blocks,checkGrid,length,obstacles,passages,quote,same,streets,vertical} from './streetGrid.js'

const {min,max,round,hypot,abs}=Math
const along=(n,a,b)=>min(b,max(a,n))
function nearest([x,z],rows){
 let gap=Infinity,point,link
 for(const r of rows){
  const a=along(x,r[0],r[2]),b=along(z,r[1],r[3]),d=hypot(a-x,b-z)
  if(d<gap){gap=d;point=[a,b];link=r}
 }
 return {gap,point,link}
}
// Snap the free end to the next perpendicular street or a collinear end.
export function propose([x,z],[u,v],rows,kind){
 const ns=abs(v-z)>abs(u-x),a=ns?z:x,b=ns?x:z,t=ns?v:u
 let end=round(t/2)*2,gap=8
 for(const r of rows){
  const [l,h,p,q]=ns?[r[1],r[0],r[3],r[2]]:r
  if(b<h||b>q)continue
  for(const n of [l,p])if(abs(n-t)<gap&&abs(n-a)>=10){
   end=n;gap=abs(n-t)
  }
 }
 return ns?[x,min(a,end),x,max(a,end),kind]:[min(a,end),z,max(a,end),z,kind]
}
export function serviceConflict(region,id,edits){
 const grid=region.grid.slice()
 grid[id]=edits
 const line=region.lines.find(l=>l.id===id&&!valid(l,grid))
 if(line)return 'Reroute '+routeName(line)+' first. Its buses need this street.'
 if(region.bikes.lanes.some(l=>l.id===id&&!laneValid(l,grid)))return 'Reroute the bike lane here first.'
 if(region.bikes.docks.some(d=>d.id===id&&!dockValid(d,grid)))return 'Move the bike dock here first.'
 return ''
}
export function streetPlanner({state,id,name,plan,land,pos,commit,leave,focus}){
 const region=state.region,original=region.grid[id],island=id>=6
 const base=paintPlan(plan),areas=obstacles(land,region.plots[id])
 const fixed=blocks(id),backbone=streets(id),past=[],future=[]
 const tools=id===0?{flip:'Convert block',cut:'Passage'}:island?{walk:'Boardwalk',erase:'Remove'}:
  {road:'Street',walk:'Footpath',flip:'Convert block',erase:'Remove'}
 if(!island)tools.design='Design block'
 let active=null,mode=island?'walk':'design',edits=original,start=null,preview=null,w,h,k,ox,oz
 const root=document.createElement('dialog')
 root.id='dispatch';root.className='streetEditor';root.setAttribute('aria-label','Street grid')
 root.innerHTML=`<section><header>${feedbackButton}<small>Public works &nbsp; / &nbsp; ${name}</small><h2>${island?'Paths & boardwalks':'Street grid'}</h2></header>
 <div class="streetPlan"><canvas aria-label="Edit the local street plan"></canvas></div>
 <footer>${island?'Public paths':'White · Street &nbsp; / &nbsp; Gold · Walk'} &nbsp; / &nbsp; Mint · Change &nbsp; / &nbsp; Blue · You</footer></section>
 <aside><button class="dismiss" data-do="exit" aria-label="Close street grid">×</button>
 <small>Plan changes</small><div id="services"></div>
 <p id="help"></p><div id="section"></div><div role="status" aria-live="polite"></div>
 <div class="buttons"><button data-do="undo">Undo</button><button data-do="redo">Redo</button></div>
 <div id="readout"></div><button class="primary" data-do="apply">Build plan</button>
 <button class="action" data-do="exit">Leave without building</button>
 <p>${island?'The landing and forest walks stay public.':id?'Main Street and regional crossings stay open. New streets carry local buses and bike lanes.':'Alderton’s lots stay in place. Convert blocks to pedestrian streets or reopen them to traffic. Main Street stays open.'}</p></aside>`
 document.body.append(root);root.showModal()
 const $=s=>root.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d')
 const btn=a=>$('[data-do="'+a+'"]')
 const links=()=>additions(id,edits)
 const ways=()=>backbone.concat(links())
 const editable=()=>editableBlocks(id,edits,fixed)
 const cost=()=>quote(original,edits)
 const changed=r=>!original.some(b=>identical(r,b))
 const blocked=rows=>checkGrid(id,rows,areas)||serviceConflict(region,id,rows)
 const xy=(x,z)=>[ox+x*k,oz+z*k]
 const world=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left-ox)/k,(e.clientY-r.top-oz)/k]}
 const help={
  design:'Tap a white dot to edit a block. Routes without dots stay open for regional access.',
  cut:'Tap a dotted line to open or remove a pedestrian shortcut between buildings.',
  flip:'Tap a bright block to make it pedestrian only. Tap again to reopen it.',
  erase:'Tap a link you built to remove it. Remove dead ends first.',
  walk:'Tap a route, then tap again to lay a straight walking link.',
  road:'Tap a street, then tap the other end. Add one straight section at a time.'
 }
 $('#services').innerHTML=Object.entries(tools).map(([a,t])=>'<button data-do="'+a+'">'+t+'</button>').join('')
 function paint(){
  if(!w)return
  g.fillStyle='#102329';g.fillRect(0,0,w,h)
  drawPlan(g,base,ox,oz,k)
  g.fillStyle='#0b242b60';g.fillRect(0,0,w,h)
  function dot(x,z,r,color){
   g.fillStyle=color;g.beginPath();g.arc(...xy(x,z),r,0,Math.PI*2);g.fill()
  }
  function line([x,z,u,v],color,width,dash=false){
   g.beginPath();g.moveTo(...xy(x,z));g.lineTo(...xy(u,v))
   g.lineCap='round';g.lineWidth=width;g.strokeStyle=color
   g.setLineDash(dash?[5,5]:[]);g.stroke();g.setLineDash([])
  }
  if(id)for(const [x,z,a,b] of areas){
   g.fillStyle='#38242b60';g.fillRect(...xy(x-a,z-b),a*2*k,b*2*k)
  }
  for(const r of backbone)line(r,mode==='flip'||mode==='erase'?'#839599':island?'#f6c575':'#d9e6ec',3)
  for(const r of fixed)line(r,'#ecf3f2',max(4,k*2))
  if(mode==='cut')for(const r of passages)line(r,'#ffdf98',4,true)
  for(const r of original)if(!edits.some(b=>same(b,r)))line(r,'#7df1cc',5,true)
  for(const r of edits){
   if(changed(r))line(r,'#77efd0',10)
   line(r,r[4]==='road'?'#ecf3f2':'#ffbe5a',6)
  }
  if(active)line(active,'#ffab63',8)
  if(['flip','design','erase'].includes(mode))for(const r of mode==='erase'?links():editable()){
   dot((r[0]+r[2])/2,(r[1]+r[3])/2,7,'#173841')
   dot((r[0]+r[2])/2,(r[1]+r[3])/2,4.5,'#faf5e8')
  }
  dot(pos.x,pos.z,6,'#2d577d');dot(pos.x,pos.z,4,'#8accff')
  if(start)dot(...start,7,'#80ffdc')
  if(preview)line(preview,blocked([...edits,preview])?'#ff927e':'#7affc6',5,true)
 }
 function refresh(message=''){
  const {count,cost:price}=cost()
  for(const key in tools)btn(key).setAttribute('aria-pressed',key===mode)
  $('#help').textContent=active?'Edit the highlighted block below. Choose Add to plan, then Build plan.':start?'Tap the end point. Links snap north–south or east–west.':help[mode]
  $('[role=status]').textContent=message
  btn('undo').disabled=!past.length&&!start;btn('redo').disabled=!future.length||!!start
  btn('apply').disabled=!!active||!count||!!start||price>state.cash
  btn('apply').textContent=price>state.cash?'Insufficient funds':count?'Build plan · $'+price+'k':'No changes'
  $('#readout').textContent=count+' '+(count===1?'change':'changes')+' · $'+price+'k / '+(state.cash===Infinity?'Unlimited':'$'+Math.floor(state.cash).toLocaleString()+'k available')
  paint()
 }
 function editSection(link){
  active=link
  const r=edits.find(e=>same(e,link))||[...link,'road']
  const limit=maxRow(id,fixed.includes(link),vertical(link))
  const a=section(r,limit)
  const range=(title,j,l,h)=>'<label>'+title+'<input type="range" data-part="'+j+'" min="'+l+'" max="'+h+'" value="'+a[j]+'"><output>'+a[j]+' m</output></label>'
  const flag=(label,j)=>'<label>'+label+'<input type="checkbox" data-part="'+j+'" '+(a[j]?'checked':'')+'></label>'
  $('#section').innerHTML='<small>'+length(r)+' m block · '+limit+' m maximum</small>'+
   '<label>Pedestrian only<input type="checkbox" id="footOnly" '+(r[4]==='walk'?'checked':'')+'></label>'+
   range('Right of way',0,8,limit)+range('Street / path',1,2,12)+range('Each sidewalk',2,1,5)+
   '<label>Material<select data-part="3">'+surfaces.map((s,j)=>'<option value="'+j+'" '+(a[3]===j?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
   range('Tree cover',4,0,4)+flag('Bury power lines',5)+flag('Linear park',6)+flag('Street vendors',7)+
   '<div id="crossSection"></div><button class="action" data-do="stage">Add to plan</button>'
  refresh();previewSection()
 }
 function previewSection(apply=false){
  const a=Array.from($('#section').querySelectorAll('[data-part]'),el=>el.type==='checkbox'?+el.checked:+el.value)
  const [row,road,walk]=a
  const r=[...active.slice(0,4),$('#footOnly').checked?'walk':'road',a]
  const next=[...edits.filter(e=>!same(e,r)),r]
  const issue=blocked(next),price=quote(edits,next).cost
  for(const el of $('#section').querySelectorAll('input[type=range]')){
   el.nextElementSibling.textContent=el.dataset.part==='4'?el.value*25+'%':el.value+' m'
  }
  const verge=Math.max(0,(row-road-2*walk)/2)
  $('#crossSection').innerHTML='<div class="widths">'+[walk,verge,road,verge,walk].map(n=>'<i style="flex:'+n+'"></i>').join('')+'</div>'+
   (issue||verge+' m verge per side · '+(r[4]==='walk'?'People only':'Traffic open'))
  btn('stage').disabled=!!issue||!price
  btn('stage').textContent=price?'Add to plan · $'+price+'k':'Unchanged'
  if(apply&&!issue&&price){clearSection();accept(next,r)}
 }
 function clearSection(){active=null;$('#section').innerHTML=''}
 $('#section').oninput=e=>{
  if(e.target.dataset.part==='6'&&e.target.checked)$('#footOnly').checked=true
  if(e.target.id==='footOnly'&&!e.target.checked)$('[data-part="6"]').checked=false
  previewSection()
 }
 function accept(next,r){
  const error=blocked(next)
  if(error)return refresh(error)
  past.push(edits);future.length=0;edits=next;start=preview=null
  refresh(length(r)+' m · '+(next.includes(r)?r[4]==='road'?'Street':'Walking link':fixed.some(b=>same(r,b))?'Reopened':'Removed')+' in draft')
 }
 canvas.onclick=e=>{
  const point=world(e),radius=max(7,12/k)
  if(mode==='design'){
   const {link,gap}=nearest(point,editable())
   if(!link||gap>radius)return refresh('Choose a marked street block.')
   return editSection(link)
  }
  if(mode==='cut'){
   const {link,gap}=nearest(point,passages)
   if(gap>radius)return refresh('Tap a dotted passage between blocks.')
   const next=edits.filter(r=>!same(r,link)),r=[...link,'walk']
   if(next.length===edits.length)next.push(r)
   return accept(next,r)
  }
  if(mode==='road'||mode==='walk'){
   if(!start){
    const n=nearest(point,ways())
    if(n.gap>radius)return refresh('Start closer to a street or path.')
    start=n.point.map(round)
    for(const way of ways()){
     const axis=vertical(way)?0:1
     if(way[axis]===start[axis]||abs(way[axis]-start[axis])>5)continue
     if(start[1-axis]>=way[1-axis]&&start[1-axis]<=way[3-axis])start[axis]=way[axis]
    }
    return refresh()
   }
   const r=propose(start,point,ways(),mode)
   preview=null
   return accept([...edits,r],r)
  }
  const {link,gap}=nearest(point,mode==='flip'?editable():links())
  if(!link||gap>radius)return refresh(mode==='flip'?'Tap a marked block.':'Tap a street or path you added.')
  const next=edits.filter(r=>!same(r,link)),old=edits.find(r=>same(r,link))
  if(mode==='flip'&&old?.[5]){
   const design=old[5].slice()
   if(old[4]==='walk'){design[6]=0;design[1]=Math.max(5,design[1])}
   const r=[...old.slice(0,4),old[4]==='road'?'walk':'road',design]
   return accept([...next,r],r)
  }
  if(mode==='erase'||old&&fixed.includes(link))return accept(next,link)
  const r=[...link.slice(0,4),old?.[4]==='walk'?'road':'walk']
  accept([...next,r],r)
 }
 canvas.onpointermove=e=>{
  if(!start||e.pointerType==='touch')return
  preview=propose(start,world(e),ways(),mode);paint()
 }
 const observer=new ResizeObserver(()=>{
  const rect=canvas.getBoundingClientRect(),ratio=min(2,devicePixelRatio)
  w=rect.width;h=rect.height;canvas.width=w*ratio;canvas.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)
  const [l,t,r,b]=!id?[-69,-110,167,60]:[island?-46:id===5?-78:-120,-112,196,112]
  k=max(.01,min((w-18)/(r-l),(h-18)/(b-t)))
  ox=(w-(r+l)*k)/2;oz=(h-(t+b)*k)/2;paint()
 })
 observer.observe(canvas)
 function close(){observer.disconnect();root.close();root.remove();leave()}
 root.oncancel=e=>{e.preventDefault();close()}
 root.onclick=e=>{
  const a=e.target.closest('[data-do]')?.dataset.do
  if(!a)return
  if(a==='exit')return close()
  if(a==='stage')return previewSection(true)
  if(a==='apply'){
   const {cost:price,count}=cost(),error=blocked(edits)
   if(error)return refresh(error)
   if(!start&&count&&price<=state.cash&&commit(edits,price,count))close()
   return
  }
  clearSection()
  if(a in tools)mode=a
  if(a==='undo'&&!start&&past.length){future.push(edits);edits=past.pop()}
  if(a==='redo'&&future.length){past.push(edits);edits=future.pop()}
  start=preview=null;refresh()
 }
 const initial=focus&&!island&&editable().find(link=>same(link,focus))
 if(initial)editSection(initial)
 else refresh()
}

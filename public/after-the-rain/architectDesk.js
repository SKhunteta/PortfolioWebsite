import {dragX,dragY} from './cameraDrag.js'
import {feedbackButton} from './feedback.js'
import {N,finishes,glazing,makePlan,peak,dominant,turnPlan,validPlan,unsupported} from './architecture.js'

const key='atr.sketchbook.1',toolKey='atr.architect.tool.1'
let lastTool='build'
try{
 const stored=localStorage.getItem(toolKey)
 if(['build','finish','lift','cut'].includes(stored))lastTool=stored
}catch{}
const colors=['#ac6249','#c89156','#a1a39a','#527791']
function savedPlans(){
 try{
  return JSON.parse(localStorage.getItem(key)||'[]').filter(s=>typeof s?.name==='string'&&s.name.length<=36&&validPlan(s.plan,s.h)).slice(0,24)
 }catch{return []}
}
const options=list=>list.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')

// Work on a private copy. Only "Use design" returns the new proposal to the desk.
export function openDesk(p,{preview,finish,orbit,zoom,frame,civic,exitPractice}){
 const dialog=document.createElement('dialog')
 dialog.id='architect'
 dialog.setAttribute('aria-label','Draw architecture')
 dialog.innerHTML=`
 ${feedbackButton}
 ${exitPractice?'<button class="practiceExit" data-do="exitPractice">Exit practice</button>':''}
 <div class="orbitPad"><span>Drag to orbit · Scroll to zoom</span></div>
 <section class="glass">
  <div class="sketchBody">
   <small>Architect’s desk &nbsp; / &nbsp; ${civic?.name||'Upper floors'}</small>
   <h2>Draw architecture</h2>
   <div class="tools">
    <button data-tool="build">Build</button><button data-tool="finish">Reclad</button><button data-tool="lift">Lift</button><button data-tool="cut">Erase</button>
   </div>
   <label><span class="heightTitle">Floors</span><input type="range" min="1" max="24" value="${Math.min(24,p.h+2)}"><output></output></label>
   <div class="swatches">${finishes.map((m,i)=>'<button style="--chip:'+colors[i]+'" data-mat="'+i+'">'+m+'</button>').join('')}</div>
   <div class="details">
    <select aria-label="Windows">${options(glazing)}</select>
    <label>Trim <input type="color" aria-label="Trim color"></label>
   </div>
   <div class="paper">
    <div class="drawingGrid">${Array.from({length:N*N},(_,i)=>'<button data-cell="'+i+'"></button>').join('')}</div>
    <small>Street &nbsp; / &nbsp; ${civic?'Main entrance':'Storefront'}</small>
   </div>
   <div class="tools">
    <button data-do="undo">Undo</button><button data-do="redo">Redo</button>
    <button data-do="rotate">Rotate</button><button data-do="fill">Fill</button><button data-do="blank">Clear</button>
   </div>
   <p class="how"></p>
   <div class="tools">
    <button data-do="left">Orbit left</button><button data-do="right">Orbit right</button>
    <button data-do="frame">Recenter</button><button data-do="closer">Zoom +</button><button data-do="farther">Zoom −</button>
   </div>
   <details><summary>My blueprints</summary>
    <p>Save a copy on this device. It scales to fit other sites.</p>
    <div class="tools"><input type="text" maxlength="36" placeholder="Blueprint name" aria-label="Blueprint name"><button data-do="save">Save</button></div>
    <div class="tools"><select class="saved" aria-label="Saved blueprints"></select><button data-do="load">Load</button><button data-do="remove">Remove</button></div>
    <span role="status"></span>
   </details>
  </div>
  <footer><div class="live" aria-live="polite"></div>
   <div class="tools"><button data-do="cancel">Cancel</button><button data-do="use">Use design</button></div>
  </footer>
 </section>`
 document.body.append(dialog)
 const $=s=>dialog.querySelector(s),all=s=>[...dialog.querySelectorAll(s)]
 const grid=$('.drawingGrid'),tiles=all('[data-cell]'),range=$('[type=range]'),windows=$('select'),color=$('[type=color]')
 const cmd=id=>$('[data-do="'+id+'"]'),pad=$('.orbitPad')
 let plan=structuredClone(p.plan||makePlan(p,civic)),mat=p.mat,tool=civic&&lastTool==='lift'?'build':lastTool,stroke=null,pending=0
 let saved=savedPlans(),past=[],future=[]
 windows.value=plan.cells.find(([n])=>n)[2]
 if(civic)$('[data-tool="lift"]').remove()
 function list(){
  $('.saved').replaceChildren(...saved.map((s,i)=>new Option(s.name,i)))
  cmd('load').disabled=cmd('remove').disabled=!saved.length
 }
 function proposal(){
  return {...p,plan,h:peak(plan),mat:dominant(plan)}
 }
 function render(){
  pending=0
  const q=proposal()
  const stats=preview(q)
  $('.live').textContent=unsupported(plan).size?'Connect red bays to a wing on the same floor.':stats
 }
 function refresh(){
  const h=peak(plan),floating=unsupported(plan)
  tiles.forEach((tile,i)=>{
   const [n,m,g,base]=plan.cells[i]
   tile.textContent=base?(base+1===n?'↑'+n:(base+1)+'–'+n):n||'·'
   tile.classList.toggle('lifted',!!base)
   tile.classList.toggle('floating',floating.has(i))
   tile.style.background=n?colors[m]:''
   tile.style.setProperty('--shade',n ? .48*(1-n/h) : 0)
   tile.title=n?'Floors '+(base+1)+' to '+n+' · '+finishes[m]+' · '+glazing[g]:'Open terrace'
   tile.setAttribute('aria-label','Row '+(1+Math.floor(i/N))+', column '+(1+i%N)+', '+tile.title)
  })
  color.value=plan.trim
  cmd('use').disabled=cmd('save').disabled=!h||!!floating.size
  cmd('undo').disabled=!past.length
  cmd('redo').disabled=!future.length
  if(!pending)pending=requestAnimationFrame(render)
 }
 function tools(){
  all('[data-mat]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mat===mat))
  all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool))
  range.disabled=tool!=='build'&&tool!=='lift'
  $('.heightTitle').textContent=tool==='lift'?'Start floor':'Top floor'
  $('output').textContent=range.value
  $('.how').textContent={
   build:civic?'Drag to set height and finish. Floor 1 stays open for services.':'Drag to set the height, material and windows of each bay. Numbers show floors above the shop.',
   lift:'Build a wing first. Lift its base to the start floor, keeping one end attached. Set 1 to lower it.',
   finish:'Drag across built bays to change their material and windows while keeping their height.',
   cut:civic?'Drag to remove upper floors. Floor 1 and its services stay in place.':'Drag to remove upper floors. The shared shop stays in place below the terrace.'
  }[tool]
 }
 function selectTool(id){
  if(lastTool!==id){
   lastTool=id
   try{localStorage.setItem(toolKey,id)}catch{}
  }
  tool=id;tools()
 }
 function remember(before){
  if(JSON.stringify(before)===JSON.stringify(plan))return
  past.push(before)
  if(past.length>60)past.shift()
  future=[]
 }
 const clearBay=([,m,g])=>civic?[1,m,g,0]:[0,0,0,0]
 function paint(i){
  const [n,m,g,base]=plan.cells[i]
  if(tool==='lift'){
   if(n)plan.cells[i]=[n,m,g,Math.min(n-1,+range.value-1)]
   return
  }
  if(tool==='finish'&&!n)return
  plan.cells[i]=tool==='cut'?clearBay(plan.cells[i]):[tool==='finish'?n:+range.value,mat,+windows.value,tool==='finish'?base:0]
 }
 function edit(fn){
  const before=structuredClone(plan)
  fn()
  remember(before);refresh()
 }
 function endStroke(){
  if(!stroke)return
  remember(stroke.before);stroke=null;refresh()
 }
 grid.onpointerdown=e=>{
  const b=e.target.closest('[data-cell]')
  if(!b||stroke||e.button!==0)return
  grid.setPointerCapture(e.pointerId)
  stroke={before:structuredClone(plan),id:e.pointerId,last:+b.dataset.cell}
  paint(stroke.last);refresh()
 }
 grid.onpointermove=e=>{
  if(stroke?.id!==e.pointerId)return
  const i=+document.elementFromPoint(e.clientX,e.clientY)?.dataset.cell
  if(!Number.isInteger(i)||i===stroke.last)return
  // Interpolate fast mouse or finger strokes so a wing has no gaps.
  const a=stroke.last,x=a%N,z=Math.floor(a/N),dx=i%N-x,dz=Math.floor(i/N)-z
  const steps=Math.max(Math.abs(dx),Math.abs(dz))
  for(let j=1;j<=steps;j++)paint(Math.round(z+j*dz/steps)*N+Math.round(x+j*dx/steps))
  stroke.last=i;refresh()
 }
 grid.onlostpointercapture=grid.onpointerup=grid.onpointercancel=e=>{if(e.pointerId===stroke?.id)endStroke()}
 let drag
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drag=e}
 pad.onpointermove=e=>{
  if(e.pointerId!==drag?.pointerId)return
  orbit(dragX(e.clientX-drag.clientX),dragY(e.clientY-drag.clientY));drag=e
 }
 pad.onlostpointercapture=()=>{drag=null}
 pad.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0013))}
 function close(use){
  cancelAnimationFrame(pending)
  dialog.close();dialog.remove()
  finish(use?proposal():null)
 }
 dialog.oncancel=e=>{e.preventDefault();close(false)}
 dialog.onkeydown=e=>e.stopPropagation()
 let oldColor
 dialog.oninput=e=>{
  e.stopPropagation()
  if(e.target===range)tools()
  if(e.target===color){
   oldColor??=plan.trim
   plan.trim=color.value;refresh()
  }
 }
 color.onchange=()=>{
  if(oldColor)remember({...structuredClone(plan),trim:oldColor})
  oldColor=null;refresh()
 }
 dialog.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset,id=d.do
  if(d.cell!==undefined){if(e.detail===0)edit(()=>paint(+d.cell));return}
  endStroke()
  if(d.tool)selectTool(d.tool)
  if(d.mat!==undefined){mat=+d.mat;selectTool(tool==='cut'?'finish':tool)}
  if(id==='exitPractice'){close(false);return exitPractice()}
  if(id==='cancel'||id==='use')return close(id==='use')
  if(id==='undo'&&past.length){future.push(plan);plan=past.pop();refresh()}
  if(id==='redo'&&future.length){past.push(plan);plan=future.pop();refresh()}
  if(id==='rotate')edit(()=>plan=turnPlan(plan))
  if(id==='fill')edit(()=>tiles.forEach((_,i)=>paint(i)))
  if(id==='blank')edit(()=>plan.cells=plan.cells.map(clearBay))
  if(id==='frame')frame(proposal())
  if(id==='left'||id==='right')orbit(id==='left'?-55:55,0)
  if(id==='closer'||id==='farther')zoom(id==='closer' ? .81 : 1.24)
  if(id==='load'){
   const blueprint=saved[+$('.saved').value]
   if(civic&&!validPlan(blueprint.plan,blueprint.h,true)){
    $('[role=status]').textContent='Civic buildings need a full first floor. Choose a plan without gaps or lifted bays.'
    return
   }
   edit(()=>plan=structuredClone(blueprint.plan))
  }
  if(id==='remove'){
   const i=+$('.saved').value
   if(!confirm('Remove “'+saved[i].name+'” from this device?'))return
   const next=saved.filter((_,j)=>i!==j)
   try{localStorage.setItem(key,JSON.stringify(next));saved=next;list();$('[role=status]').textContent='Blueprint removed.'}
   catch{$('[role=status]').textContent='Device storage unavailable.'}
  }
  if(id==='save'){
   const status=$('[role=status]'),name=$('[type=text]').value.trim()
   if(!name)return status.textContent='Enter a name.'
   if(saved.some(s=>s.name===name))return status.textContent='Choose a different name.'
   if(saved.length>=24)return status.textContent='Sketchbook full. Remove a blueprint first.'
   const next=[{name,plan:structuredClone(plan),h:peak(plan)},...saved]
   try{
    localStorage.setItem(key,JSON.stringify(next));saved=next;list()
    status.textContent='Blueprint saved.'
   }catch{status.textContent='Device storage unavailable.'}
  }
 }
 list();tools();refresh();dialog.showModal();frame(proposal())
}

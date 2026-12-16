import {dragX,dragY} from './cameraDrag.js'
import {feedbackButton} from './feedback.js'
import {N,finishes,glazing,makePlan,peak,dominant,turnPlan,validPlan,unsupported} from './architecture.js'

import {toLayers,newLayer,syncLayers,cutRange,cellCode,material,glass,layerCounts,floatingCells} from './layers.js'
import {kinds,blueprints,blueprint,blueprintNotes} from './layerModules.js'
import {layerFrame,shapes} from './layerTransform.js'
import {modulePlots} from './modulePlots.js'
import {mountGround} from './layerGround.js'
import {linkEditor,linkIssue} from './buildingLinks.js'

const key='atr.sketchbook.1',toolKey='atr.architect.tool.1'
let lastTool='build'
try{
 const stored=localStorage.getItem(toolKey)
 if(['build','finish','lift','cut'].includes(stored))lastTool=stored
}catch{}
const colors=['#ac6249','#c89156','#a1a39a','#527791']
function savedPlans(){
 try{
  return JSON.parse(localStorage.getItem(key)||'[]').filter(s=>
   typeof s?.name==='string'&&s.name.length<=36&&
   validPlan(s.plan,s.h,false,Number.isFinite(s.w)&&Number.isFinite(s.d)?s:undefined)
  ).slice(0,24)
 }catch{return []}
}
const namedOptions=map=>Object.entries(map).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')
function sliders(p){
 // Match the renderer's lot margins, including plans brought to narrower sites.
 const {x,z}=layerFrame(p,{x:6,z:6,angle:0,cells:[]})
 const shift=(id,label,n)=>{
  const limit=Math.round(n*100)/100
  return [id,label,-limit,limit,.05]
 }
 return [['angle','Rotation',-360,360,1],shift('x','Sideways',x),shift('z','Streetward',z),['slope','Roof rise',0,3,.25]]
}
const options=list=>list.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')

// Work on a private copy. Only "Use design" returns the new proposal to the desk.
export function openDesk(p,{preview,finish,orbit,zoom,frame,civic,exitPractice,siteContext}){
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
   <div class="tools layerIntro" hidden>
    <button data-do="layers">Edit floor by floor</button><button data-do="ideas">Starter designs</button>
   </div>
   <div class="layerTabs" role="group" aria-label="Layer tools" hidden>
    <button data-tab="draw">Draw</button><button data-tab="form">Shape</button>
    <button data-tab="street">Street &amp; links</button><button data-tab="ideas">Starters</button>
   </div>
   <div class="layerPage" hidden>
    <div class="floorNav">
     <button data-do="down" aria-label="Previous floor">−</button>
     <select aria-label="Selected floor" data-floor></select>
     <button data-do="up" aria-label="Next floor">+</button>
    </div>
    <div class="tools layerTools">
     <button data-do="addFloor">New above</button><button data-do="copyFloor">Duplicate</button>
     <button data-do="deleteFloor">Delete floor</button>
    </div>
   </div>
   <div class="drawingPage">
   <div class="tools">
    <button data-tool="build">Build</button><button data-tool="finish">Reclad</button><button data-tool="lift">Lift</button><button data-tool="cut">Erase</button>
   </div>
   <label class="legacyHeight"><span class="heightTitle">Floors</span><input type="range" min="1" max="24" value="${Math.min(24,p.h+2)}"><output></output></label>
   <label class="cutThrough" hidden>Erase through<select aria-label="Erase through floor"></select></label>
   <div class="swatches">${finishes.map((m,i)=>'<button style="--chip:'+colors[i]+'" data-mat="'+i+'">'+m+'</button>').join('')}</div>
   <div class="details">
    <select class="windows" aria-label="Windows">${options(glazing)}</select>
    <label>Trim <input type="color" aria-label="Trim color"></label>
   </div>
   <div class="paper">
    <div class="drawingGrid">${Array.from({length:N*N},(_,i)=>'<button data-cell="'+i+'"></button>').join('')}</div>
    <small class="gridCaption">Street &nbsp; / &nbsp; ${civic?'Main entrance':'Storefront'}</small>
   </div>
   <p class="how"></p>
   </div>
   <div class="layerInputs floorForm" hidden>
    <label>Module<select data-field="kind">${namedOptions(kinds)}</select></label>
    <label class="footprint">Footprint<select data-field="shape">${namedOptions(shapes)}</select></label>
    ${sliders(p).map(([id,title,min,max,step])=>'<label class="adjust-'+id+'">'+title+'<input type="range" data-adjust="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'"><output></output></label>').join('')}
    <div class="tools layerTools">
     <button data-do="centerFloor">Reset position</button>
     <button data-do="repeatTurn">Twist stack</button>
    </div>
    <p>Twist stack uses this floor’s rotation as the step between floors, starting with floor 1 at 0°.</p>
    <p class="slopeHelp"></p>
   </div>
   <div class="streetPage" hidden>
    <div class="floorLinks"></div><div class="layerGround"></div>
   </div>
   <div class="ideasPage" hidden>
    <p>Choose a starting point for this site. Undo restores your previous design.</p>
    <div class="layerIdeas">${Object.entries(blueprints).map(([id,label])=>'<button data-preset="'+id+'"><b>'+label+'</b><span>'+blueprintNotes[id]+'</span></button>').join('')}</div>
   </div>
   <div class="tools">
    <button data-do="undo">Undo</button><button data-do="redo">Redo</button>
    <button data-do="rotate">Rotate</button><button data-do="fill">Fill</button><button data-do="blank">Clear</button>
   </div>

   <div class="tools">
    <button data-do="left">Orbit left</button><button data-do="right">Orbit right</button>
    <button data-do="frame">Recenter</button><button data-do="closer">Zoom +</button><button data-do="farther">Zoom −</button>
   </div>
   <details><summary>My blueprints</summary>
    <p>Save a copy on this device. Floor plans fit other city sites. Links stay with the original site.</p>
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
 const grid=$('.drawingGrid'),tiles=all('[data-cell]'),range=$('[type=range]'),windows=$('.windows'),color=$('[type=color]')
 const cmd=id=>$('[data-do="'+id+'"]'),pad=$('.orbitPad')
 let plan=structuredClone(p.plan||makePlan(p,civic)),mat=p.mat,tool=civic&&lastTool==='lift'?'build':lastTool,stroke=null,pending=0
 let saved=savedPlans(),past=[],future=[]
 const floorSelect=$('[data-floor]'),cutSelect=$('.cutThrough select')
 let level=1,tab='draw',through=1,issue='',adjusting=null
 const active=()=>plan.layers?.[level-1]
 const canLayer=!!siteContext&&!civic
 const refreshGround=canLayer?mountGround($('.layerGround'),()=>plan,edit):null
 windows.value=plan.cells.find(([n])=>n)?.[2]??0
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
  const stats=preview(proposal())
  $('.live').textContent=issue||stats
 }
 function page(next){
  tab=next
  $('.sketchBody').scrollTop=0
  refresh()
 }
 function updatePage(){
  const layered=!!active(),paint=tab==='draw',form=tab==='form'
  $('.layerIntro').hidden=!canLayer||layered
  $('.layerTabs').hidden=!layered
  $('.layerPage').hidden=!layered||(!paint&&!form)
  $('.floorForm').hidden=!form
  $('.streetPage').hidden=tab!=='street'
  $('.ideasPage').hidden=tab!=='ideas'
  $('.drawingPage').hidden=!paint
  $('.legacyHeight').hidden=layered
  if(!civic)$('[data-tool="lift"]').hidden=layered
  for(const id of ['fill','rotate','blank'])cmd(id).hidden=!paint
  if(!layered){
   cmd('ideas').textContent=tab==='ideas'?'Back to grid':'Starter designs'
   $('.gridCaption').textContent='Street / '+(civic?'Main entrance':'Storefront')
   return
  }
  for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab===tab)
  const n=plan.layers.length
  const names=plan.layers.map((l,i)=>'Floor '+(i+1)+' · '+kinds[l.kind])
  floorSelect.innerHTML=options(names)
  floorSelect.value=level-1
  cutSelect.innerHTML=options(names.map((_,i)=>i===level-1?'This floor only':'Floor '+(i+1)))
  cutSelect.value=through-1
  cmd('down').disabled=level===1
  cmd('up').disabled=level===n
  cmd('addFloor').disabled=cmd('copyFloor').disabled=n>=24
  cmd('deleteFloor').disabled=cmd('repeatTurn').disabled=n===1
  $('.gridCaption').textContent='Street · Floor '+level+' of '+n+' · '+kinds[active().kind]
  if(form){
   const l=active()
   for(const b of all('[data-field]'))b.value=l[b.dataset.field]
   for(const b of all('[data-adjust]')){
    const id=b.dataset.adjust
    b.value=l[id]
    $('.adjust-'+id+' output').textContent=b.value+(id==='angle'?'°':' m')
   }
   $('.footprint').hidden=l.kind!=='rooms'
   $('.adjust-slope').hidden=l.kind==='rooms'?level!==n:!['cottages','greenhouse','canopy'].includes(l.kind)
   $('.slopeHelp').textContent=l.kind==='rooms'?'Roof rise tilts the top floor’s roof. The footprint scales to stay within the lot.':'Use Draw to set the occupied bays of this module.'
  }
  if(tab==='street'){
   linkEditor($('.floorLinks'),siteContext,proposal(),link=>edit(()=>{
    if(link)plan.link=link
    else delete plan.link
   }))
   refreshGround()
  }
 }
 function refresh(){
  if(plan.layers)syncLayers(plan)
  else if(tab!=='ideas')tab='draw'
  level=Math.min(plan.layers?.length||1,level)
  if(active()&&tool==='lift')tool='build'
  updatePage();tools()
  const h=peak(plan),layer=active(),floating=layer?floatingCells(plan,p):unsupported(plan)
  const missing=layer?layerCounts(plan).indexOf(0):-1
  const first=layer&&floating.size?1+Math.floor(floating.values().next().value/(N*N)):0
  tiles.forEach((tile,i)=>{
   const code=layer?.cells[i]
   const [n,m,g,base]=layer?[code?level:0,material(code),glass(code),0]:plan.cells[i]
   const below=layer&&!code&&plan.layers[level-2]?.cells[i]
   tile.textContent=layer?(code?'●':'·'):base?(base+1===n?'↑'+n:(base+1)+'–'+n):n||'·'
   tile.classList.toggle('lifted',!!base)
   tile.classList.toggle('below',!!below)
   tile.classList.toggle('floating',floating.has(layer?(level-1)*N*N+i:i))
   tile.style.background=n?colors[m]:''
   tile.style.setProperty('--shade',!layer&&n ? .48*(1-n/h) : 0)
   tile.title=n?(layer?'Floor '+level:'Floors '+(base+1)+' to '+n)+' · '+finishes[m]+' · '+glazing[g]:layer?(below?'Open · occupied on floor below':'Open'):'Open terrace'
   tile.setAttribute('aria-label','Row '+(1+Math.floor(i/N))+', column '+(1+i%N)+', '+tile.title)
  })
  color.value=plan.trim
  issue=missing>=0?'Draw on floor '+(missing+1)+' or delete it.':
   !h?'Draw at least one bay above the shop.':
   first?'Floor '+first+' needs support. Connect red bays to a supported wing.':
   floating.size?'Connect red bays to a wing on the same floor.':
   layer&&!validPlan({...plan,link:undefined},h,false,p)?'Check floor dimensions and connections.':''
  // The sketchbook omits skywalks. A deleted landing blocks construction
  // but needn't prevent saving the remaining floors for a different site.
  cmd('save').disabled=!!issue
  if(!issue&&plan.link)issue=linkIssue(siteContext,proposal())
  cmd('use').disabled=!!issue
  $('.live').classList.toggle('problem',!!issue)
  cmd('undo').disabled=!past.length
  cmd('redo').disabled=!future.length
  if(!pending)pending=requestAnimationFrame(render)
 }
 function tools(){
  all('[data-mat]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mat===mat))
  all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool))
  range.disabled=tool!=='build'&&tool!=='lift'
  $('.heightTitle').textContent=tool==='lift'?'Start floor':'Top floor'
  $('.legacyHeight output').textContent=range.value
  $('.cutThrough').hidden=!active()||tool!=='cut'
  $('.swatches').hidden=$('.details').hidden=!!active()&&tool==='cut'
  cmd('fill').textContent=tool==='cut'?'Erase all':tool==='lift'?'Lift all':tool==='finish'?'Reclad all':'Fill'
  if(active()){
   $('.how').textContent=tool==='cut'?'Erase a bay on this floor or through a range. Stripes show the occupied grid below.':
    tool==='finish'?(active().kind==='rooms'?'Paint built bays with the selected finish.':'Tap any bay to reclad its whole module.'):'Drag to add bays to this floor. Stripes show the occupied grid below.'
   return
  }
  $('.how').textContent={
   build:civic?'Drag to set height and finish. Floor 1 stays open for services.':'Drag to set the height, material and windows of each bay. Numbers show floors above the shop.',
   lift:'Build a wing first. Lift its base to the start floor, keeping one end attached. Set 1 to lower it.',
   finish:'Drag across built bays to change their material and windows while keeping their height.',
   cut:civic?'Drag to remove upper floors. Floor 1 and its services stay in place.':'Drag to remove upper floors. The shared shop stays in place below the terrace.'
  }[tool]
 }
 function selectTool(id){
  if(id!==tool&&id==='cut'){
   through=level
   cutSelect.value=level-1
  }
  if(lastTool!==id){
   lastTool=id
   try{localStorage.setItem(toolKey,id)}catch{}
  }
  tool=id;tools()
 }
 const snapshot=()=>({plan:structuredClone(plan),level})
 function remember(before){
  if(JSON.stringify(before.plan)===JSON.stringify(plan))return
  past.push(before)
  if(past.length>60)past.shift()
  future=[]
 }
 function restore(from,to){
  if(!from.length)return
  to.push(snapshot())
  const prior=from.pop()
  plan=prior.plan
  through=level=prior.level
  refresh()
 }
 function selectFloor(n){
  through=level=n
  refresh()
 }
 const clearBay=([,m,g])=>civic?[1,m,g,0]:[0,0,0,0]
 function paint(i){
  if(active()){
   if(tool==='cut')cutRange(plan,level,through,i)
   else if(tool==='finish'&&active().kind!=='rooms'){
    // A cottage, stall or deck can span several squares but has a single finish.
    const x=i%N,z=Math.floor(i/N)
    for(const {u,v,nx,nz} of modulePlots(active())){
     if(x<u||x>=u+nx||z<v||z>=v+nz)continue
     for(let j=v;j<v+nz;j++)active().cells.fill(cellCode(mat,+windows.value),j*N+u,j*N+u+nx)
     break
    }
   }else if(tool!=='finish'||active().cells[i])active().cells[i]=cellCode(mat,+windows.value)
   return
  }
  const [n,m,g,base]=plan.cells[i]
  if(tool==='lift'){
   if(n)plan.cells[i]=[n,m,g,Math.min(n-1,+range.value-1)]
   return
  }
  if(tool==='finish'&&!n)return
  plan.cells[i]=tool==='cut'?clearBay(plan.cells[i]):[tool==='finish'?n:+range.value,mat,+windows.value,tool==='finish'?base:0]
 }
 function edit(fn){
  endAdjustment()
  const before=snapshot()
  fn()
  remember(before);refresh()
 }
 // Returning a slider to its initial value can suppress the change event.
 // End the transaction before another control can inherit its undo snapshot.
 function endAdjustment(){
  if(!adjusting)return
  remember(adjusting)
  adjusting=null
 }
 function endStroke(){
  if(!stroke)return
  remember(stroke.before);stroke=null;refresh()
 }
 grid.onpointerdown=e=>{
  const b=e.target.closest('[data-cell]')
  if(!b||stroke||e.button!==0)return
  endAdjustment()
  grid.setPointerCapture(e.pointerId)
  stroke={before:snapshot(),id:e.pointerId,last:+b.dataset.cell}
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
 dialog.onpointerup=dialog.onpointercancel=dialog.onfocusout=()=>{
  if(adjusting){endAdjustment();refresh()}
 }
 dialog.oninput=e=>{
  e.stopPropagation()
  const b=e.target
  if(b===range)tools()
  if(b===color||b.dataset.adjust){
   adjusting??=snapshot()
   if(b===color)plan.trim=color.value
   else active()[b.dataset.adjust]=+b.value
   refresh()
  }
 }
 dialog.onchange=e=>{
  e.stopPropagation()
  const b=e.target
  if(b===color||b.dataset.adjust){
   endAdjustment();refresh()
  }
  if(b===floorSelect)selectFloor(+b.value+1)
  if(b===cutSelect)through=+b.value+1
  if(b.dataset.field)edit(()=>{active()[b.dataset.field]=b.value})
 }
 dialog.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset,id=d.do
  if(d.cell!==undefined){if(e.detail===0)edit(()=>paint(+d.cell));return}
  endStroke();endAdjustment()
  if(d.tool)selectTool(d.tool)
  if(d.mat!==undefined){mat=+d.mat;selectTool(tool==='cut'?'finish':tool)}
  if(id==='exitPractice'){close(false);return exitPractice()}
  if(id==='cancel'||id==='use'&&!issue)return close(id==='use')
  if(id==='undo')restore(past,future)
  if(id==='redo')restore(future,past)
  if(id==='rotate')edit(()=>{
   if(active()){
    const l=active()
    l.cells=l.cells.map((_,i)=>l.cells[(N-1-i%N)*N+Math.floor(i/N)])
   }else plan=turnPlan(plan)
  })
  if(id==='fill')edit(()=>tiles.forEach((_,i)=>paint(i)))
  if(id==='blank')edit(()=>{
   if(active())active().cells.fill(0)
   else plan.cells=plan.cells.map(clearBay)
  })
  if(canLayer&&id==='ideas')page(tab==='ideas'?'draw':'ideas')
  if(canLayer&&id==='layers'){
   edit(()=>{plan=toLayers(plan);through=level=plan.layers.length})
   page('draw')
  }
  if(canLayer&&d.preset){
   edit(()=>{plan=blueprint(d.preset);tool='build';through=level=1})
   page('draw')
  }
  if(active()){
   if(d.tab)page(d.tab)
   if(id==='down'&&level>1)selectFloor(level-1)
   if(id==='up'&&level<plan.layers.length)selectFloor(level+1)
   if((id==='addFloor'||id==='copyFloor')&&plan.layers.length<24)edit(()=>{
    const blank=id==='addFloor'
    plan.layers.splice(level,0,blank?newLayer():structuredClone(active()))
    level++
    through=level
    if(blank){tool='build';tab='draw'}
   })
   if(id==='deleteFloor'&&plan.layers.length>1)edit(()=>{
    plan.layers.splice(level-1,1)
    through=level=Math.min(level,plan.layers.length)
   })
   if(id==='centerFloor')edit(()=>Object.assign(active(),{x:0,z:0,angle:0}))
   if(id==='repeatTurn')edit(()=>{
    const angle=active().angle
    plan.layers.forEach((l,i)=>l.angle=(i*angle)%360)
   })
  }
  if(id==='frame')frame(proposal())
  if(id==='left'||id==='right')orbit(id==='left'?-55:55,0)
  if(id==='closer'||id==='farther')zoom(id==='closer' ? .81 : 1.24)
  if(id==='load'){
   const blueprint=saved[+$('.saved').value]
   if(blueprint.plan.layers&&!canLayer){
    $('[role=status]').textContent='Layered plans need an Alderton mixed-use site.'
    return
   }
   if(civic&&!validPlan(blueprint.plan,blueprint.h,true)){
    $('[role=status]').textContent='Civic buildings need a full first floor. Choose a plan without gaps or lifted bays.'
    return
   }
   edit(()=>{plan=structuredClone(blueprint.plan);delete plan.link;through=level=1})
   page('draw')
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
   const copy=structuredClone(plan)
   delete copy.link
   const next=[{name,plan:copy,h:peak(plan),w:p.w,d:p.d},...saved]
   try{
    localStorage.setItem(key,JSON.stringify(next));saved=next;list()
    status.textContent='Blueprint saved.'
   }catch{status.textContent='Device storage unavailable.'}
  }
 }
 list();tools();refresh();dialog.showModal();frame(proposal())
}

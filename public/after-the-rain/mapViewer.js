import {feedbackButton} from './feedback.js'
// The plates load only when opened. Detail positions are fractions of each
// illustration, independent of the live planning map and its survey coordinates.
const plates={
 sound:{
  name:'Alderton Sound',
  alt:'Alderton and Port Ellis on the mainland, Bellhaven and Spruce Narrows across the passage. Roads head inland to Alder Flats, Foxglove and Stillwater. An inset shows central Alderton.',
  details:[['Central Alderton',.17,.84],['Port Ellis',.52,.82],['Inside Passage',.23,.34]]
 },
 longwater:{
  name:'Longwater',
  alt:'The Longwater Marine Highway leads north from Port Ellis in Alderton Sound to Mercy Harbor, Black Bear and Widow’s Inlet. The right panel shows the Sound.',
  details:[['Mercy Harbor',.13,.63],['Black Bear',.14,.43],['Widow’s Inlet',.15,.18]]
 }
}
const viewer=()=>document.getElementById('mapViewer')
export const mapsOpen=()=>!!viewer()?.open
let selectPlate
export function openMaps(which='sound'){
 const root=viewer()
 if(!selectPlate)selectPlate=mount(root)
 if(!root.open)root.showModal()
 selectPlate(which==='longwater'?which:'sound')
}
function mount(root){
 root.innerHTML=`
 <div class="mv-top">
  <small>After the Rain</small>
  <div class="mv-tabs" role="group" aria-label="Select map">
   <button data-sheet="sound">Alderton Sound</button><button data-sheet="longwater">Longwater</button>
  </div>
  <button class="mv-close" aria-label="Close maps" title="Close maps (Esc)" autofocus>×</button>
 </div>
 ${feedbackButton}
 <div class="mv-stage">
  <img draggable="false" hidden alt="">
  <span role="status"></span>
  <span class="mv-tip">Pinch or double-tap to zoom</span>
 </div>
 <div class="mv-tools">
  <div class="mv-details" role="group" aria-label="Zoom to a place"></div>
  <div class="mv-zoom">
   <button aria-label="Zoom out" title="Zoom out (−)">−</button>
   <button title="Fit map (0)">Fit</button>
   <button aria-label="Zoom in" title="Zoom in (+)">+</button>
  </div>
  <span class="mv-help">Drag to move · Pinch or scroll to zoom</span>
 </div>`
 const q=s=>root.querySelector(s),stage=q('.mv-stage'),img=q('img'),status=q('[role=status]')
 const [minus,fit,plus]=q('.mv-zoom').children
 const pointers=new Map()
 let zoom=1,x=0,y=0,tap=null
 const bound=(v,max)=>Math.min(max,Math.max(-max,v))
 // x,y describe the offset of the map centre from the viewport centre.
 function paint(){
  if(img.hidden||!root.open)return
  const w=stage.clientWidth,h=stage.clientHeight
  const scale=zoom*Math.min(w/img.naturalWidth,h/img.naturalHeight)
  const dw=scale*img.naturalWidth,dh=scale*img.naturalHeight
  x=bound(x,Math.max(0,(dw-w)/2))
  y=bound(y,Math.max(0,(dh-h)/2))
  img.style.width=dw+'px'
  img.style.transform='translate('+(x+(w-dw)/2)+'px,'+(y+(h-dh)/2)+'px)'
  minus.disabled=zoom===1
  plus.disabled=zoom===8
  fit.textContent=zoom===1?'Fit':Math.round(zoom*100)+'%'
  fit.setAttribute('aria-label','Fit entire map, zoom '+Math.round(zoom*100)+' percent')
  stage.classList.toggle('mv-large',zoom>1)
 }
 function reset(){
  x=y=0;zoom=1;paint()
 }
 function focus(u,v){
  if(img.hidden)return
  // Keep a long portrait screen from showing the entire coast for one port.
  const w=stage.clientWidth,h=stage.clientHeight
  zoom=Math.min(6,Math.max(2.7,w/h*1.95,h/w*3))
  const scale=zoom*Math.min(w/img.naturalWidth,h/img.naturalHeight)
  x=(.5-u)*scale*img.naturalWidth
  y=(.5-v)*scale*img.naturalHeight
  paint()
 }
 function magnify(k,u,v,dx=0,dy=0){
  const next=Math.min(8,Math.max(1,zoom*k)),ratio=next/zoom
  const r=stage.getBoundingClientRect()
  x=x*ratio+(1-ratio)*(u==null?0:u-r.left-r.width/2)+dx
  y=y*ratio+(1-ratio)*(v==null?0:v-r.top-r.height/2)+dy
  zoom=next;paint()
 }
 function select(id){
  const plate=plates[id]
  pointers.clear();tap=null
  for(const tab of root.querySelectorAll('[data-sheet]'))tab.setAttribute('aria-pressed',tab.dataset.sheet===id)
  q('.mv-details').replaceChildren(...plate.details.map(([name,u,v])=>{
   const b=document.createElement('button')
   b.textContent=name;b.onclick=()=>focus(u,v)
   return b
  }))
  img.hidden=true;img.alt=plate.alt
  status.textContent='Opening '+plate.name+'…'
  img.onload=()=>{status.textContent='';img.hidden=false;reset()}
  img.onerror=()=>{
   status.textContent='Unable to load this map. '
   const retry=document.createElement('button')
   retry.textContent='Retry';retry.onclick=()=>select(id)
   status.append(retry)
  }
  img.src='map-'+id+'.png'
 }
 for(const tab of root.querySelectorAll('[data-sheet]'))tab.onclick=()=>select(tab.dataset.sheet)
 q('.mv-close').onclick=()=>root.close()
 minus.onclick=()=>magnify(1/1.5)
 plus.onclick=()=>magnify(1.5)
 fit.onclick=reset
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.altKey||e.ctrlKey||e.metaKey)return
  switch(e.key){
   case '+':case '=':magnify(1.5);break
   case '-':magnify(1/1.5);break
   case '0':case 'Home':reset();break
   case 'ArrowRight':x-=55;paint();break
   case 'ArrowLeft':x+=55;paint();break
   case 'ArrowUp':y+=55;paint();break
   case 'ArrowDown':y-=55;paint();break
   default:return // Keep the dialog's native Escape, Enter and Tab handling.
  }
  e.preventDefault()
 }
 stage.onwheel=e=>{
  e.preventDefault()
  magnify(Math.exp(-e.deltaY*(e.deltaMode ? .05 : .002)),e.clientX,e.clientY)
 }
 stage.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return
  stage.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  if(pointers.size===2)tap=null
  else if(tap&&e.timeStamp-tap.timeStamp<330&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<20){
   if(zoom>1)reset()
   else magnify(2.75,e.clientX,e.clientY)
   tap=null
  }else tap=e
 }
 stage.onpointermove=e=>{
  const last=pointers.get(e.pointerId)
  if(!last)return
  pointers.set(e.pointerId,e)
  const dx=e.clientX-last.clientX,dy=e.clientY-last.clientY
  if(tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>5)tap=null
  if(pointers.size===1){x+=dx;y+=dy;paint();return}
  const other=[...pointers.values()].find(p=>p!==e)
  const distance=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
  magnify(distance(e)/distance(last),(last.clientX+other.clientX)/2,(last.clientY+other.clientY)/2,dx/2,dy/2)
 }
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId)
 new ResizeObserver(paint).observe(stage)
 root.onclose=()=>{pointers.clear();tap=null}
 return select
}

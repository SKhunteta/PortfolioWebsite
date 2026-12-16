import {layerFrame,layerPolygon} from './layerTransform.js'

const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
const controls=[
 ['move','Move','M2 10h16M10 2v16M5 7l-3 3 3 3m10-6 3 3-3 3M7 5l3-3 3 3m-6 10 3 3 3-3'],
 ['turn','Turn','M17 10a7 7 0 1 1-2-5L17 7m0-5v5h-5'],
 ['size','Size','M3 12v5h5m4-14h5v5M3 17 17 3']
]

// The view can face either side of the street, or orbit to any angle.
// Invert the local screen basis at the selected floor, not at street level.
export function screenAxes(project,x,y,z){
 const [u,v]=project(x,y,z),[a,b]=project(x+1,y,z),[c,d]=project(x,y,z+1)
 const det=(a-u)*(d-v)-(b-v)*(c-u)
 return (dx,dy)=>Math.abs(det)<.01?[0,0]:
  [(dx*(d-v)-dy*(c-u))/det,(dy*(a-u)-dx*(b-v))/det]
}
export function transformFloor(layer,from,tool,dx,dy,axes,p){
 if(tool==='turn')layer.angle=clamp(Math.round(from.angle+dx/2),-360,360)
 else if(tool==='size'){
  const size=clamp(Math.round((from.size??1)*100+(dx-dy)/2),50,100)
  if(size===100)delete layer.size
  else layer.size=size/100
 }else{
  const [x,z]=axes(dx,dy)
  const shift=(v,n)=>clamp(Math.round(v*20),-Math.min(120,Math.floor(n*7)),Math.min(120,Math.floor(n*7)))/20
  layer.x=shift(from.x+x,p.w)
  layer.z=shift(from.z+z,p.d)
 }
}

// Draw only the outside edges of occupied bays. Interior courtyards remain
// visible, including when a lower floor is under a larger one.
function perimeter(p,l){
 const frame=layerFrame(p,l),edges=[]
 for(let i=0;i<36;i++){
  if(!l.cells[i])continue
  const poly=layerPolygon(p,l,i,frame)
  const neighbors=[i-6,i%6===5?-1:i+1,i+6,i%6?i-1:-1]
  neighbors.forEach((n,k)=>{if(!l.cells[n])edges.push([poly[k],poly[(k+1)%4]])})
 }
 return edges
}
export function mountHandles(dialog,pad,p,project,{begin,refresh,commit}){
 const root=document.createElement('div')
 root.className='floorHandles'
 root.innerHTML='<svg aria-hidden="true"><path/></svg><div class="grips" role="group" aria-label="Drag to shape this floor">'+
  controls.map(([key,title,d])=>'<button type="button" data-grip="'+key+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+d+'"/></svg>'+title+'</button>').join('')+
  '<div class="gripReadout"></div></div>'
 root.hidden=true
 pad.after(root)
 const section=dialog.querySelector('section'),bar=root.querySelector('.grips')
 const outline=root.querySelector('path'),readout=bar.querySelector('.gripReadout')
 let current,height,edges,gesture,frame=0,last=''
 function draw(){
  if(!current||!dialog.isConnected)return
  frame=requestAnimationFrame(draw)
  const {x,z}=layerFrame(p,current)
  const [cx,cy,depth]=project(x,height,z)
  const r=section.getBoundingClientRect()
  const right=r.left<2?innerWidth:r.left,base=r.left<2?r.top:innerHeight
  const signature=[cx,cy,depth,...project(x+1,height,z),...project(x,height,z+1),right,base].map(n=>Math.round(n*100)).join('/')
  if(signature===last)return
  last=signature
  const point=([a,b])=>{
   const [u,v,d]=project(a,height,b)
   return d>.1&&Number.isFinite(u+v)?[Math.round(u),Math.round(v)]:null
  }
  let path=''
  for(const [a,b] of edges){
   const u=point(a),v=point(b)
   if(u&&v)path+='M'+u+'L'+v
  }
  outline.setAttribute('d',path)
  if(gesture)return
  const left=clamp(depth>0?cx:right/2,bar.offsetWidth/2+6,right-bar.offsetWidth/2-6)
  const top=clamp(depth>0?cy+32:base/2,68,base-bar.offsetHeight-10)
  bar.style.transform='translate('+Math.round(left-bar.offsetWidth/2)+'px,'+Math.round(top)+'px)'
 }
 function change(tool,from,dx,dy,axes){
  transformFloor(current,from,tool,dx,dy,axes,p)
  refresh()
 }
 function finish(e){
  if(!gesture||gesture.id!==e.pointerId)return
  const {before,button}=gesture
  gesture=null;last=''
  button.classList.remove('grabbing')
  commit(before)
 }
 bar.onpointerdown=e=>{
  const button=e.target.closest('button')
  if(!button||!current||gesture||e.button!==0)return
  button.focus({preventScroll:true})
  const before=begin()
  gesture={id:e.pointerId,button,before,from:{...current},x:e.clientX,y:e.clientY,
   axes:screenAxes(project,current.x,height,current.z)}
  button.classList.add('grabbing')
  button.setPointerCapture(e.pointerId)
 }
 bar.onpointermove=e=>{
  if(!gesture||gesture.id!==e.pointerId||!current)return
  const {button,from,axes,x,y}=gesture
  change(button.dataset.grip,from,e.clientX-x,e.clientY-y,axes)
 }
 bar.onpointerup=bar.onlostpointercapture=bar.onpointercancel=finish
 bar.onkeydown=e=>{
  const tool=e.target.dataset.grip
  if(!tool||gesture||!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const right=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
  const down=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
  const before=begin(),step=e.shiftKey?10:2
  change(tool,{...current},step*(tool==='move'?right:right-down),tool==='move'?step*down:0,
   screenAxes(project,current.x,height,current.z))
  commit(before)
 }
 return (layer,level)=>{
  current=layer
  root.hidden=!current
  if(!current){cancelAnimationFrame(frame);frame=0;return}
  height=4.2+level*3.18
  edges=perimeter(p,current)
  const pct=Math.round((current.size??1)*100)
  readout.textContent=gesture?.button.dataset.grip==='move'?
   'X '+current.x+' m · Z '+current.z+' m':'Floor '+level+' · '+current.angle+'° · '+pct+'%'
  for(const button of bar.querySelectorAll('button')){
   const tool=button.dataset.grip
   const hint=tool==='move'?'Drag across the lot':tool==='turn'?'Drag left or right':'Drag left to shrink or right to grow'
   button.title=hint+' or use arrow keys'
   button.setAttribute('aria-label',button.textContent+' floor '+level+'. '+button.title)
  }
  last=''
  if(!frame)frame=requestAnimationFrame(draw)
 }
}

import {dragX,dragY} from './cameraDrag.js'
import {places,localToWorld,drawTerrain} from './atlasGeo.js'
import {coastAddress,drawDetail,drawDetailLabels} from './atlasDetail.js'
import {layers,drawLayers,inspectLand} from './atlasLayers.js'
import {transitionScale,closestTown,wheelFactor} from './atlasZoom.js'
import {projectPlanner} from './atlasProjects.js'
import {alerts,linkAction,drawLinks} from './settlementPanel.js'
import {address,linkPath} from './settlementLinks.js'
import {settlementPanel,settlementAction} from './atlasSettlement.js'
import {surveyForest,inside,width,length,region,regions,classes,key} from './longwater.js'
import {feedbackButton} from './feedback.js'

const {max,min,abs,round,hypot}=Math
const clamp=(n,a,b)=>max(a,min(b,n))
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(id,title,cls='')=>'<button type="button" data-atlas="'+id+'" class="'+cls+'">'+title+'</button>'
const distance=n=>n<1000?round(n)+' m':n/1000+' km'
const forestPlace=p=>['project','pin','site','settlement','building','landing'].includes(p.kind)
const same=(a,b)=>a&&b&&a.x===b.x&&a.z===b.z
const layerChoices=new WeakMap()
const spanX=width*1000,spanZ=length*1000

// Keep world metres throughout. Drag, pinch, wheel and keyboard use one projection.
export function viewport(){
 const v={w:1,h:1,x:spanX/2,z:spanZ/2,scale:1}
 v.project=(x,z)=>[v.w/2+(x-v.x)*v.scale,v.h/2+(z-v.z)*v.scale]
 v.point=(u,vv)=>({x:v.x+(u-v.w/2)/v.scale,z:v.z+(vv-v.h/2)/v.scale})
 v.fit=(points,padding=.75)=>{
  const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
  v.x=(min(...xs)+max(...xs))/2;v.z=(min(...zs)+max(...zs))/2
  v.scale=padding*min(v.w/max(320,max(...xs)-min(...xs)),v.h/max(320,max(...zs)-min(...zs)))
 }
 v.zoom=(ratio,u,vv)=>{
  const p=v.point(u,vv)
  v.scale*=ratio
  v.x=p.x-(u-v.w/2)/v.scale
  v.z=p.z-(vv-v.h/2)/v.scale
 }
 return v
}

export function showAtlas(root,s,options,api){
 root.innerHTML='<section class="atlasSheet"><canvas tabindex="0" aria-label="Interactive atlas. Arrow keys pan, plus and minus zoom. Enter selects the centre."></canvas>'+
  '<div class="atlasRange">'+button('all','Territory')+button('sound','Sound')+button('here','Locate me')+'</div>'+
  '<div class="atlasCompass" aria-hidden="true">N<svg viewBox="0 0 24 32"><path fill="#f6e5bd" d="M12 1 3 29 12 24Z"/><path fill="#85b8b6" d="M12 1 21 29 12 24Z"/></svg></div>'+
  '<div class="atlasMeasure"></div><div class="atlasZoom"><button data-atlas="plus" aria-label="Zoom in">+</button><button data-atlas="minus" aria-label="Zoom out">−</button></div>'+
  '<div class="atlasNotice" role="status"></div></section>'+
  '<aside><div class="atlasHeading"><div><small></small><h2>World atlas</h2></div>'+feedbackButton+
  '<button class="atlasClose" aria-label="Close atlas" data-atlas="exit" autofocus>×</button></div>'+
  '<div class="atlasTabs">'+button('explore','Explore')+button('layers','Layers')+button('projects','Build')+'</div>'+
  '<div class="atlasPanel"></div></aside>'
 const q=t=>root.querySelector(t),canvas=q('canvas'),ctx=canvas.getContext('2d'),panel=q('.atlasPanel')
 const year=q('.atlasHeading small'),notice=q('.atlasNotice')
 const enabled=new Set(layerChoices.get(s)||options.enabled||['transport'])
 layerChoices.set(s,enabled)
 const v=Object.assign(viewport(),{enabled,coords:api.coords,planFor:api.planFor,detailCache:new Map(),redraw,metrics:api.metrics})
 const here=localToWorld(api.town,api.pos.x,api.pos.z)
 let all=places(s),selected=options.selected||all.find(p=>p.town===(options.focus??api.town))
 let choice={},mode='explore',planner,frame=0,active=true,markers=[],features=[],parcels=[],timer
 const pointers=new Map()
 const goal=()=>transitionScale(innerHeight,innerWidth)
 const minScale=()=>min(v.w/spanX,v.h/spanZ)*.86
 function tell(text){
  clearTimeout(timer);notice.textContent=text||''
  timer=setTimeout(()=>notice.textContent='',5500)
 }
 function close(){
  if(!active)return
  active=false;observer.disconnect();cancelAnimationFrame(frame);clearTimeout(timer)
  root.close();root.innerHTML=''
  root.onclick=root.onchange=root.oncancel=root.onkeydown=null
  api.leave()
 }
 function navigate(fn,...args){close();fn(...args)}
 function snapshot(){
  return {x:v.x,z:v.z,scale:v.scale,selected,enabled:[...enabled]}
 }
 function forest(p,enter,page='explore'){
  const state=snapshot()
  navigate(api.forest,{atlasPoint:{x:p.x,z:p.z},enter,page},()=>api.resume(state))
 }
 function updateWorld(message){
  const error=api.commit(message)
  all=places(s);v.detailCache.clear();enabled.add('development')
  tell(error||message)
 }
 function townAt(p){
  return forestPlace(p)?null:p.town??closestTown(all,p.x,p.z)
 }
 function enter(p){
  if(!inside(p.x,p.z))return tell('Choose a point inside the survey.')
  const index=coastAddress(p.x,p.z)
  if(index!=null&&!all.some(a=>forestPlace(a)&&hypot(a.x-p.x,a.z-p.z)<40))return navigate(api.coast,index,false)
  if(all.some(a=>forestPlace(a)&&hypot(a.x-p.x,a.z-p.z)<34))return forest(p,true)
  const id=townAt(p)
  if(id!=null)return navigate(api.camera,id,p.x,p.z)
  forest(p,true)
 }
 function resize(){
  const dpr=min(2,devicePixelRatio||1)
  v.w=canvas.clientWidth;v.h=canvas.clientHeight
  canvas.width=round(v.w*dpr);canvas.height=round(v.h*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  redraw()
 }
 function constrain(){
  v.x=clamp(v.x,0,spanX-1);v.z=clamp(v.z,0,spanZ-1)
  v.scale=clamp(v.scale,minScale(),goal())
 }
 function redraw(){
  if(active&&!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
 }
 function focus(p,scale){
  v.x=p.x;v.z=p.z;v.scale=scale
  constrain();redraw()
 }
 function range(id){
  if(id==='here'){
   if(!planner)select(all.find(p=>p.town===api.town))
   return focus(here,goal()*.54)
  }
  if(id==='all')focus({x:spanX/2,z:spanZ/2},minScale())
  else{
   v.fit(all.filter(p=>p.kind==='town'&&p.town<8),.66)
   constrain();redraw()
  }
 }
 function zoom(ratio,u=v.w/2,y=v.h/2){
  const before=v.scale
  v.zoom(clamp(before*ratio,minScale(),goal())/before,u,y)
  constrain()
  if(ratio>1&&before*ratio>goal()&&mode==='explore'&&inside(v.x,v.z))return enter(v)
  redraw()
 }
 function draw(){
  if(!active||!v.w||!v.h)return
  constrain()
  ctx.save()
  ctx.fillStyle='#163746';ctx.fillRect(0,0,v.w,v.h)
  drawTerrain(ctx,v,s)
  ctx.restore()
  ctx.save();parcels=drawDetail(ctx,v,s,all)||[];ctx.restore()
  ctx.save();features=drawLayers(ctx,v,s,enabled,all)||[];ctx.restore()
  drawLinks(ctx,v,s.longwater,mode==='explore'?choice.path:null)
  markers=drawLabels(ctx,v,all,selected,here)
  drawDetailLabels(ctx,v,parcels,markers)
  if(mode!=='explore')planner?.draw(ctx,v)
  const raw=min(105,v.w*.26)/v.scale,base=10**Math.floor(Math.log10(raw))
  const unit=base*(raw/base>=5?5:raw/base>=2?2:1)
  const bar=q('.atlasMeasure')
  bar.style.width=unit*v.scale+'px';bar.textContent=distance(unit)
 }
 function optionsFor(list){
  return list.map(p=>'<option value="'+escape(p.id)+'"'+(selected?.id===p.id?' selected':'')+'>'+escape(p.name)+'</option>').join('')
 }
 function destinations(){
  let html='<select aria-label="Find a place" id="atlasFind"><option value="">Find a place…</option>'
  for(const [kind,name] of [['town','Towns & districts'],['landing','Settlement sites'],['settlement','Settlements'],['site','Longwater'],['project','Projects'],['pin','Pins']]){
   const list=all.filter(p=>p.kind===kind)
   if(list.length)html+='<optgroup label="'+name+'">'+optionsFor(list)+'</optgroup>'
  }
  const find=html+'</select>'
  if(selected?.kind!=='town')return find
  return '<div class="atlasTravel">'+find+'<button type="button" class="primary" data-atlas="visit" aria-label="Go to '+escape(selected.name)+'">'+
   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 21 3l-7 18-3-8z"/></svg>Go</button></div>'
 }
 function facts(p){
  const details=new Set([p.label,p.tip,p.detail])
  for(const f of features){
   if(f.route&&p!==f)continue
   if(same(f,p)||(p.town!=null&&p.town===f.town&&p.lot!=null&&f.lot===p.lot))details.add(f.detail)
  }
  if(p.town==null)details.add(inspectLand(s,enabled,p.x,p.z))
  return [...details].filter(Boolean).map(d=>'<p>'+escape(d)+'</p>').join('')
 }
 function info(){
  const p=selected
  if(!p)return '<p>Tap a place or a patch of terrain to inspect it.</p>'
  if(p.coast!=null)return '<small>Route 1 · Block '+(1+Math.floor(p.coast/8))+'</small><h2>'+escape(p.name)+'</h2>'+
   facts(p)+button('address','Develop this address','primary')+button('verge','Walk here')+
   '<p>Coast Road compresses the journey to 3.07 km. Addresses follow the same order from the Quay to Port Ellis.</p>'
  const height=round(surveyForest().height(p.x,p.z)),town=townAt(p)
  const city=town!=null,zone=surveyForest().zone[key(p.x,p.z)]
  const label=city?(town>=8?'Longwater':'Alderton Sound'):p.kind==='settlement'?'Settlement':height<0?'Open water':classes[zone]||'Shoreline'
  let html='<small>'+label+'</small><h2>'+escape(p.name||(city?all.find(a=>a.town===town).name:regions[region(p.x,p.z)][0]))+'</h2>'
  html+='<div class="atlasCoord">'+(p.x/1000).toFixed(2)+' E · '+(p.z/1000).toFixed(2)+' S'+(city?'':' · '+height+' m')+'</div>'
  if(p.kind==='town')html+=button('detail','Street plan')
  else html+='<div class="atlasPair">'+button('visit',city?'Walk here':height<0?'Kayak here':'Explore in 3D','primary')+button('detail',city?'Street plan':'Zoom here')+'</div>'
  if(city&&town<8&&p.lot!=null)html+=button('inspect','Inspect property')
  if(city&&town>=2&&town<8&&!p.name)html+=button('preview','Preview a building here')
  if(city&&town<8)html+=button('local','Plan streets & rail')
  if(!city)html+=button('land','Survey land & forest')
  if(city&&(town===0||town>=5))html+=button(town>=8?'north':'ferry',town>=8?'Marine Highway & flights':'Ferry services')
  html+=facts(p)
  if(!city)html+=settlementPanel(s,p,choice)
  if(p.kind==='settlement')html+=button('start','Draw local infrastructure')
  return html
 }
 function render(reset=false){
  year.textContent=api.date+' · $'+Math.floor(s.cash).toLocaleString('en-US')+'k'
  q('[data-atlas=layers]').textContent='Layers'+(enabled.size?' · '+enabled.size:'')
  for(const b of root.querySelectorAll('.atlasTabs button'))b.setAttribute('aria-pressed',b.dataset.atlas===mode)
  q('[data-atlas=projects]').textContent=planner?'Route':'Build'
  if(mode==='projects')panel.innerHTML=planner?planner.panel():
   '<small>Regional planning</small><h2>Develop the territory</h2><p>Draw roads, rail, trails and power lines. Review the terrain, cost and clearing before funding.</p>'+
   alerts(s.longwater)+button('settle','Start a settlement','primary')+button('route','Draw infrastructure')+button('regional','Manage the network')+
   '<hr><small>At the selected point</small><p>'+escape(selected?.name||'Survey point')+'</p>'+
   button('start','Start a route here')+button('land','Land use & forestry')
  else if(mode==='layers')panel.innerHTML='<small>Map layers</small>'+layers.map(l=>
   '<button data-layer="'+l.id+'" aria-pressed="'+enabled.has(l.id)+'" style="--swatch:'+l.color+'">'+l.name+'</button>'+
   (enabled.has(l.id)?'<p>'+escape(l.legend)+'</p>':'')).join('')+button('clear','Clear layers')
  else panel.innerHTML=destinations()+info()+'<hr><small>Regional tools</small>'+alerts(s.longwater)+button('settle','Start a settlement')+
   button('regional','Manage the network')+
   '<p>Pan or pinch to explore. Zoom all the way in to enter a town or the wilderness. The clock pauses while the atlas is open.</p>'
  if(reset)panel.scrollTop=0
 }
 function select(p,center=false){
  choice={};selected=p;mode='explore'
  if(center)focus(p,min(goal()*.64,p.kind==='town'?.95:p.kind==='settlement'?.65:.25))
  render(true);draw()
 }
 function pick(x,y){
  const point=v.point(x,y)
  if(planner&&mode==='projects')return planner.tap(point)
  const label=markers.find(m=>x>=m.x&&x<=m.right&&y>=m.y&&y<=m.bottom)
  let hit=label?.place,dist=Infinity
  if(!hit)for(const p of [...all,...parcels,...features]){
   if(p.route&&hit&&!hit.route)continue
   const d=hypot(point.x-p.x,point.z-p.z)*v.scale
   if(d<(p.radius||14)&&d<dist){hit=p;dist=d}
  }
  // Give the labels a finger-sized target without stealing taps from a closer pin.
  if(mode==='explore'&&(!hit||hit.route)){
   let best=12
   for(const m of markers){
    const d=hypot(max(0,m.x-x,x-m.right),max(0,m.y-y,y-m.bottom))
    if(d<best){best=d;hit=m.place}
   }
  }
  if(!hit||hit.route){
   const index=coastAddress(point.x,point.z)
   if(index!=null&&v.scale>.1)hit={...point,coast:index,name:'Coast Road'}
  }
  if(!hit&&!inside(point.x,point.z))return tell('Choose a point inside the survey.')
  if(hit&&hit.id&&selected?.id===hit.id&&v.scale<.2)return select(hit,true)
  select(hit||point)
 }
 function startPlanner(p){
  mode='projects'
  planner=projectPlanner(s,{
   refresh(){redraw();render()},
   commit:updateWorld,
   end(){planner=null;mode='explore';draw();render(true)},
   fit(points){v.fit(points);redraw()},
   regional:(link,style)=>navigate(api.regional,link,style)
  },p)
  render(true);redraw()
 }
 function settlement(id){
  const f=s.longwater,p=selected||v
  const scroll=()=>panel.querySelector('.atlasLinks')?.scrollIntoView({block:'start'})
  if(id.startsWith('go-')){
   const target=all.find(q=>address(q)===id.slice(3)&&forestPlace(q))
   if(target){
    select(target,true)
    if(panel.querySelector('[data-settlement=found]'))panel.querySelector('[data-settlement-name]').scrollIntoView({block:'start'})
    else scroll()
   }
   return
  }
  if(id==='more'){choice={add:true};render();scroll();return draw()}
  if(id.startsWith('fit')){
   const path=id==='fit'?choice.path:linkPath(f.links[+id.split('-')[1]],f)
   if(path){v.fit(path,.72);draw()}
   return
  }
  if(id.startsWith('calendar-')){
   const days=f.links[+id.split('-')[1]].due-s.day
   if(days>0)return navigate(api.advance,days,p)
   return
  }
  if(/^(fund|resume-|pause-|frequency-)/.test(id)){
   const result=linkAction(s,p,id,choice)
   if(!result.changed)return tell(result.message)
   updateWorld(result.message)
   select(all.find(q=>forestPlace(q)&&same(q,p))||p,true)
   scroll()
   return
  }
  const result=settlementAction(s,selected||v,id,panel)
  if(result.changed)updateWorld(result.message)
  else tell(result.message)
  if(result.point){
   if(id==='find')enabled.add('development')
   select(result.point,true)
   if(id==='find'){
    scroll()
    if(choice.path){v.fit(choice.path,.72);draw()}
   }
  }
 }
 function choose(id){
  const p=selected||v,town=townAt(p)
  switch(id){
   case 'exit':return close()
   case 'address':case 'verge':return navigate(api.coast,p.coast,id==='address')
   case 'all':case 'sound':case 'here':return range(id)
   case 'plus':case 'minus':return zoom(id==='plus'?2:.5)
   case 'projects':case 'layers':case 'explore':mode=id;draw();break
   case 'clear':enabled.clear();break
   case 'settle':return settlement('find')
   case 'route':return startPlanner()
   case 'start':return startPlanner(p)
   case 'detail':return select(p,true)
   case 'visit':return town==null?forest(p,true):navigate(api.visit,town,p.x,p.z)
   case 'inspect':return navigate(api.inspect,town,p.lot,p.x,p.z)
   case 'preview':return navigate(api.preview,town,p.x,p.z)
   case 'local':return navigate(api.region,town,'local')
   case 'regional':return navigate(api.region,town!=null&&town<8?town:5,'network')
   case 'north':return navigate(api.north)
   case 'ferry':return navigate(api.region,town,'ferries')
   case 'land':return forest(p,false,'build')
  }
  render(true);redraw()
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {atlas,layer,project,settlement:id}=b.dataset
  if(layer){
   if(!enabled.delete(layer))enabled.add(layer)
   render();redraw();q('[data-layer="'+layer+'"]').focus({preventScroll:true})
  }else if(project)planner?.click(project)
  else if(id)settlement(id)
  else if(atlas)choose(atlas)
 }
 root.onchange=e=>{
  const el=e.target
  if(el.matches('[data-link-source],[data-link-mode]')){
   choice={source:q('[data-link-source]').value,mode:q('[data-link-mode]').value,add:true}
   render()
   if(choice.path)v.fit(choice.path,.72)
   draw()
   return
  }
  if(el.id==='atlasFind'&&el.value)select(all.find(p=>p.id===el.value),true)
  if(el.dataset.projectOption)planner?.click(el.dataset.projectOption+':'+el.value)
 }
 root.oncancel=e=>{e.preventDefault();close()}
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.target.matches('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='+'||e.key==='=')zoom(1.6)
  else if(e.key==='-')zoom(1/1.6)
  else if(e.key==='Enter'&&e.target===canvas)pick(v.w/2,v.h/2)
  else if(e.key.startsWith('Arrow')&&e.target===canvas){
   v.x+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*70/v.scale
   v.z+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*70/v.scale
   redraw()
  }else return
  e.preventDefault()
 }
 canvas.onwheel=e=>{
  e.preventDefault()
  zoom(1/wheelFactor(e,v.h),e.offsetX,e.offsetY)
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.offsetX,y:e.offsetY,d:0})
  if(pointers.size>1)for(const p of pointers.values())p.d=100
 }
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=dragX(e.offsetX-p.x),dy=dragY(e.offsetY-p.y)
  p.d+=hypot(dx,dy)
  const other=[...pointers.values()].find(a=>a!==p)
  if(other){
   const before=hypot(other.x-p.x,other.y-p.y)
   const after=hypot(other.x-e.offsetX,other.y-e.offsetY)
   v.x-=dx/2/v.scale;v.z-=dy/2/v.scale
   if(min(before,after)>4)zoom(after/before,(other.x+e.offsetX)/2,(other.y+e.offsetY)/2)
  }else{
   v.x-=dx/v.scale;v.z-=dy/v.scale;redraw()
  }
  p.x=e.offsetX;p.y=e.offsetY
 }
 canvas.onpointerup=e=>{
  const p=pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if(p&&p.d<7)pick(e.offsetX,e.offsetY)
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 const observer=new ResizeObserver(resize)
 root.classList.toggle('atlasFromCamera',!!options.fromCamera)
 root.showModal();resize();observer.observe(canvas)
 if(options.scale){
  focus(options,options.scale)
  if(!options.selected){
   const id=closestTown(all,v.x,v.z)
   selected=all.find(p=>forestPlace(p)&&hypot(p.x-v.x,p.z-v.z)<34)||all.find(p=>p.town===id)||{x:v.x,z:v.z}
  }else selected=all.find(p=>same(p,selected))||selected
 }else if(options.focus!=null||api.town>=8)focus(selected,.7)
 else range('sound')
 render();draw()
 if(options.settle)settlement('find')
 if(options.connection)(panel.querySelector('[data-settlement-name]')||panel.querySelector('.atlasLinks'))?.scrollIntoView({block:'start'})
}

// Give selected places first choice of label position. Every drawn label is a tap target.
function drawLabels(g,v,all,selected,here){
 const boxes=[],dots=[]
 const rank=p=>same(selected,p)?-1:p.kind==='town'?(p.town===1?4:0):p.kind==='settlement'?1:p.kind==='site'?2:3
 g.save()
 g.textBaseline='middle';g.lineJoin='round';g.textAlign='left'
 for(const p of all.slice().sort((a,b)=>rank(a)-rank(b))){
  const [x,y]=v.project(p.x,p.z)
  if(x<0||x>v.w||y<0||y>v.h)continue
  const chosen=same(p,selected),town=p.kind==='town',site=p.kind==='site'
  if((town&&v.scale>.65)||(!chosen&&p.town===1&&v.scale<.39))continue
  if(!chosen&&(dots.some(a=>hypot(a.x-x,a.y-y)<10)||boxes.some(b=>x>b.x-4&&x<b.right+4&&y>b.y-4&&y<b.bottom+4)))continue
  dots.push({x,y})
  const color=chosen?'#ffce79':site?'#a5dbb8':town?'#fff0c8':'#ebaa75'
  const r=chosen?6:town?4.5:3.5
  g.fillStyle=color;g.strokeStyle='#0e2931';g.lineWidth=2
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke()
  if(chosen){g.strokeStyle=color;g.lineWidth=1.5;g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.stroke()}
  g.font=town?'600 13px system-ui':'500 12px system-ui'
  const label=p.id==='listening'?'Listening Station':p.name.length>26?p.name.slice(0,25)+'…':p.name
  const w=g.measureText(label).width+10
  for(const [u,t] of [[x+9,y],[x-9-w,y],[x-w/2,y-20],[x-w/2,y+20]]){
   if(u<3||u+w>v.w-3||t<14||t>v.h-15||t<66&&u<300||t>v.h-62&&u+w>v.w-115)continue
   if(dots.some(d=>d.x>u-6&&d.x<u+w+6&&abs(d.y-t)<13))continue
   if(boxes.some(b=>b.x<u+w+3&&b.right>u-3&&b.y<t+11&&b.bottom>t-11))continue
   boxes.push({place:p,x:u,right:u+w,y:t-11,bottom:t+11})
   g.lineWidth=4;g.strokeStyle='#0b222bd9';g.fillStyle=color
   g.strokeText(label,u+5,t);g.fillText(label,u+5,t)
   break
  }
 }
 for(const p of [here,selected]){
  if(!p||p===selected&&all.some(a=>same(a,p)))continue
  const [x,y]=v.project(p.x,p.z)
  g.beginPath();g.arc(x,y,5,0,Math.PI*2)
  g.fillStyle=p===here?'#2ec6ff':'#ffba55';g.fill()
  g.lineWidth=2;g.strokeStyle='white';g.stroke()
 }
 g.restore()
 return boxes
}

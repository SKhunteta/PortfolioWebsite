import {walkCode,walkHint} from './walkControls.js'
import {dragX,lookY} from './cameraDrag.js'
// A room is ten metres wide. Both the walk mesh and the masonry use the same
// connections, so the survey plan, open doorways and collisions stay in sync.
const step = 14, radius = 5, halfGate = 1.85, eye = 1.62
const {sin,cos,abs,min,max,floor,PI} = Math
const clamp = (x,a,b)=>min(b,max(a,x))
export const rooms = [
 ['shaft',0,0,'Shaft No. 2','Brass depth gauge','The cage sits at 600 feet. Beyond the last lamp, two rails end at a clean cut in the rock. “One blast only. No echo.” The shift boss signed the board in September 1898.'],
 ['breach',0,-1,'The Breach','The last wooden brace','On this side of the brace you can count the blows of a pick. On the other, your light slides over a single black surface. A pencilled arrow on the timber reads “Little fellow came this way.”'],
 ['gallery',0,-2,'The Gallery','Open compartments','The same shallow cradle repeats all along the walls. Hundreds of sockets. Pip drifts toward one and fits it exactly, right down to the gap for the antenna.'],
 ['reservoir',-1,-2,'The Reservoir','Light under water','A drowned survey line hangs over the rim. There’s a lamp under every ripple, far too deep for a miner to have put it there. In the reflection, Pip’s eyes turn amber.'],
 ['archive',-1,-3,'The Archive','A coast without roads','A line moves across the slab. Pip traces the two forks of the creek and the outline of the Sound. The glacier reaches the coast here. No one can translate the marks along its edge.'],
 ['workshop',1,-2,'The Workshop','Assembly jig','A cradle swivels between the arms. One socket could seat a Pip. Another fits the optical housing on a forest ranger. Someone in 1938 took a tracing of both and left the carbon paper behind.'],
 ['door',1,-3,'The Sealed Door','A broken chalk line','The expedition drew a chalk stripe across the join. The marks no longer line up. The door has moved since 1938. There is no handle, and Pip finds no way through.'],
 ['heart',0,-3,'The Heart','The pulse','Two bands turn in opposite directions. Each time they align, the sender keys the same three letters. Pip answers once, then waits. There’s something in the light between the bands.']
].map(([id,col,row,name,label,text])=>({id,x:col*step,z:row*step,name,label,text}))
const directions = [[0,-1],[1,0],[0,1],[-1,0]]
const neighbor = (r,dx,dz)=>rooms.find(q=>q.x===r.x+step*dx&&q.z===r.z+step*dz)
const passages = []
for(const r of rooms) for(const [dx,dz] of directions.slice(0,2)){
 const q=neighbor(r,dx,dz)
 if(q) passages.push({x:(q.x+r.x)/2,z:(q.z+r.z)/2,w:dx?3:halfGate,h:dz?3:halfGate})
}
const obstacles = [
 [-14,-28,3.54,2.15],[-14,-43.7,3,.67],[14,-29.35,2.8,1.26],
 [14,-46.5,4,.6],[0,-43.5,1.92,1.92]
]
export const roomAt = (x,z)=>rooms.find(r=>abs(x-r.x)<=radius&&abs(z-r.z)<=radius)
export function canStand(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 if(abs(x)>3.17&&abs(x)<4.55&&[3.1,0,-3.1,-11.7].some(k=>abs(z-k)<.54))return false
 if(abs(z+15)<.62&&abs(x)>1.68&&abs(x)<4.96)return false
 const inside=rooms.some(r=>abs(x-r.x)<4.39&&abs(z-r.z)<4.39)||
  passages.some(p=>abs(x-p.x)<p.w-.24&&abs(z-p.z)<p.h-.24)
 return inside&&!obstacles.some(([u,v,w,d])=>abs(x-u)<w+.25&&abs(z-v)<d+.25)
}
const ids = list=>rooms.filter(r=>Array.isArray(list)&&list.includes(r.id)).map(r=>r.id)
export function restore(raw){
 const valid=canStand(raw?.x,raw?.z)
 const read=ids(raw?.read),visited=ids([...ids(raw?.visited),...read])
 return {x:valid?raw.x:0,z:valid?raw.z:3.9,angle:valid&&Number.isFinite(raw.angle)?raw.angle%(PI*2):0,visited,read}
}
const landing = r=>({x:r.x,z:r.z+3.85,angle:0})
const brass=0xb78047, ivory=0xffeac3, teal=0x75efef, amber=0xffba59, dark=0x09151f
function tint(rgb,f){
 return clamp((rgb>>16)*f,0,255)<<16|clamp((rgb>>8&255)*f,0,255)<<8|clamp((rgb&255)*f,0,255)
}

// Small solid meshes. A packed colour per face keeps the renderer independent
// of WebGL and of the city's own mesh and memory budgets.
function mesh(){
 const faces=[]
 function box(x,y,z,w,h,d,c){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2
  const a=[l,b,n],j=[r,b,n],k=[r,b,f],m=[l,b,f],p=[l,t,n],q=[r,t,n],s=[r,t,f],u=[l,t,f]
  faces.push([c,m,k,s,u],[tint(c,.9),j,a,p,q],[tint(c,.76),a,m,u,p],[tint(c,.82),k,j,q,s],
   [tint(c,1.18),p,u,s,q],[tint(c,.52),a,j,k,m])
 }
 function ring(x,y,z,r,thick,c,angle=0,count=32,skew=0){
  function point(i,size){
   const a=angle+i*PI*2/count
   return [x+size*cos(a)*cos(skew),y+size*sin(a),z+size*cos(a)*sin(skew)]
  }
  for(let i=0;i<count;i++)faces.push([tint(c,i%4===3?.59:1),point(i,r),point(i+1,r),point(i+1,r-thick),point(i,r-thick)])
 }
 function shell(x,y,z,r,c){
  function point(i,j){
   const a=i*PI/6,b=j*PI/8-PI/2
   return [x+r*cos(a)*cos(b),y+r*sin(b),z+r*sin(a)*cos(b)]
  }
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
   const color=tint(c,.62+.052*j+.12*sin(i*PI/6))
   faces.push([color,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)])
  }
 }
 return {faces,box,ring,shell}
}
function architecture(r){
 const {x,z,id}=r,old=id==='shaft',gap=id==='breach',room=mesh()
 const {box,ring}=room
 const floorColor=old?0x755240:gap?0x374146:0x224350
 box(x,5.63,z,10,.22,10,old?0x4c3024:0x182d39)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  box(x+i*2,-.09,z+j*2,1.97,.18,1.97,tint(floorColor,1.06-.043*(i*i+j*j)+.055*cos(i*5+j*7)))
 }
 box(x,-.29,z,10,.2,10,dark)
 for(const [dx,dz] of directions){
  const gate=neighbor(r,dx,dz),u=abs(dx),v=abs(dz)
  const part=(across,depth,y,w,h,d,c)=>box(x+dx*depth+dz*across,y,z+dz*depth-dx*across,u*d+v*w,h,v*d+u*w,c)
  const timber=old||gap&&dz>0
  for(const sign of [-1,1]){
   const span=gate?radius-halfGate:radius
   part(sign*(radius-span/2),5.12,2.75,span,5.5,.24,timber?0x593527:0x122733)
   if(gate){
    part(sign*(halfGate+.13),4.9,2.05,.26,4.1,.32,timber?brass:0x386275)
    part(sign*(halfGate+.18),4.72,2,.055,3.8,.06,timber?amber:teal)
   }
   for(let i=0;i<3;i++){
    const q=sign*(4.5-i)
    part(q,4.93,2.7,.96,5.4,.1,tint(timber?0x75452d:0x254455,.8+.15*sin(i*26)))
    if(id==='gallery'){
     for(let j=0;j<5;j++){
      part(q,4.84,.66+j, .8,.78,.1,dark)
      part(q,4.76,.28+j,.68,.065,.27,0x488193)
      part(q+.21,4.61,.29+j,.13,.035,.04,(j+i)%4?teal:brass)
     }
    }else{
     part(q,4.82,timber?2.65:1.1,.08,timber?5.28:2,.12,timber?0x44291b:0x33808e)
     if(!timber)part(q,4.76,3.9,.05,1.4,.04,0x5494a2)
    }
   }
   part(sign*3.45,4.62,.12,3.04,.07,.1,timber?brass:teal)
  }
  if(gate){
   part(0,5,4.82,3.7,1.42,.25,timber?0x603422:0x223947)
   part(0,4.73,4.17,4.3,.22,.3,timber?brass:0x468692)
   part(0,4.56,4.13,2.15,.045,.06,timber?ivory:teal)
   if(dx>0||dz<0){
    part(0,7,-.11,3.7,.22,4.04,floorColor)
    part(0,7,4.2,3.7,.26,4.02,dark)
    for(const sign of [-1,1]){
     part(sign*1.95,7,2.08,.2,4.16,4.02,timber?0x553125:0x23414c)
     part(sign*1.77,7,.23,.16,.085,4.02,timber?amber:teal)
    }
   }
  }
 }
 if(old||gap){
  for(let j=0;j<(old?12:6);j++){
   box(0,.05,z+4.46-j*.81,2.3,.1,.24,tint(0x996b3c,.78+.09*cos(j)))
  }
  for(const i of [-1,1])box(i*.74,.11,z+(gap?2.56:0),.095,.12,gap?4.8:10,0x94969a)
  if(old)for(const i of [-1,1])box(i*.74,.11,-7,.095,.12,4,0x94969a)
  for(const k of old?[-3.1,0,3.1]:[2.3]){
   for(const i of [-1,1]){
    box(x+i*3.97,2.42,z+k,.45,4.84,.46,0x9d5b33)
    box(x+i*3.97,.6,z+k,.54,.14,.58,0x473626)
    box(x+i*3.9,4,z+k,1.19,.43,.47,0x714126)
    box(x+i*3.63,2.35,z+k,.36,.65,.36,amber)
    box(x+i*3.63,2.38,z+k,.38,.37,.38,ivory)
   }
   box(x,4.6,z+k,8.42,.44,.47,0xb37a47)
   box(x,4.31,z+k,8.46,.11,.49,0x6e4025)
   box(x,4,z+k,.035,.65,.04,dark)
   box(x,3.63,z+k,.6,.16,.35,brass)
   box(x,3.51,z+k,.43,.14,.26,ivory)
  }
  if(gap)for(const i of [-1,1]){
   for(let j=0;j<10;j++){
    const a=i*(2+j*.29),h=3+.9*sin(j*2.43)
    box(a,h/2,z-1,.32,h,.53,0x101b25)
    box(a,h,z-1,.31,.038,.6,teal)
   }
   box(i*2.3,2.1,z-1,.085,4.2,.72,teal)
  }
 }else if(id==='reservoir'){
  box(x,.24,z,6.86,.48,3.9,0x136684)
  for(const i of [-1,1]){
   box(x,.3,z+i*2.05,7.08,.6,.2,0x3b6574)
   box(x+i*3.45,.3,z,.2,.6,4.29,0x5897a2)
   for(let j=0;j<8;j++)box(x+i*(2.1+j*.32),1.2,z-4.66,.31,2.62+sin(2*j),.5,0x457f86)
  }
 }else if(id==='archive'){
  box(x,2.4,z-1.7,5.8,4.2,.5,dark)
  for(let j=0;j<44;j++){
   const h=2.4+.64*sin(.23*j)+.25*cos(.99*j)
   box(x-2.58+j*.12,h,z-1.42,.114,.09,.06,teal)
   for(let k=0;k<4;k++)if(cos(j+23*k)>.05)box(x-2.58+j*.12,.64+k*.14,z-1.42,.1,.08,.06,brass)
  }
  for(const i of [-1,1])box(x+2.82*i,2.4,z-1.41,.06,4,.04,teal)
 }else if(id==='workshop'){
  box(x,.44,z-1.35,5.45,.88,2.42,0x405769)
  box(x,1.1,z-1.35,3.1,.44,1.88,0x182735)
  for(const i of [-1,1]){
   box(x+i*2.4,1.85,z-1.35,.41,2.2,.8,0x849297)
   box(x+i*1.75,2.8,z-1.35,1.7,.36,.5,brass)
   box(x+i*.96,2.55,z-1.35,.12,.82,.2,ivory)
  }
  ring(x,1.93,z-1.27,.66,.22,ivory)
  ring(x,1.93,z-1.21,.45,.05,teal)
 }else if(id==='door'){
  box(x,2.65,z-4.51,7.9,5.3,.61,dark)
  for(const size of [2.5,2.15,1.85,1.56,.66])ring(x,2.6,z-4.17,size,.13,size===2.15?brass:0x467587)
  box(x,2.6,z-4.14,.04,5.12,.03,amber)
  for(const i of [-1,1])box(x+i*.37,1.84+i*.11,z-4.11,.69,.055,.04,ivory)
 }else if(id==='heart'){
  for(let j=0;j<4;j++)box(x,.09+.18*j,z-1.5,3.81-.7*j,.18,3.81-.7*j,j===2?teal:0x356371)
  room.shell(x,2.38,z-1.5,.54,ivory)
  box(x,2.38,z-1,.62,.44,.11,dark)
  box(x,2.38,z-1,.76,.31,.11,dark)
  for(const i of [-1,1]){
   box(x+i*.13,2.38,z-.93,.064,.25,.06,amber)
   room.shell(x+i*.52,2.38,z-1.5,.123,brass)
  }
  box(x,3.04,z-1.5,.04,.36,.06,brass)
  room.shell(x,3.23,z-1.5,.091,amber)
 }
 return room.faces
}

// Clip against the near plane before projecting. Interpolate reciprocal depth
// in screen space, so a rotating ring can move behind and in front of a core.
function renderer(canvas){
 const g=canvas.getContext('2d',{alpha:false})
 let w,h,pixels,depth,image,focus,mid,sa,ca,player
 const cache=new Map()
 function polygon(poly,color){
  const corners=poly.map(([x,y,z])=>[w/2+x*focus/z,mid-y*focus/z,1/z])
  let y0=h,y1=0
  for(const v of corners){y0=min(y0,v[1]);y1=max(y1,v[1])}
  for(let y=max(0,Math.ceil(y0));y<min(h,y1);y++){
   let l=Infinity,r=-Infinity,near=0,far=0
   let a=corners.at(-1)
   for(let j=0;j<corners.length;j++){
    const b=corners[j]
    if((a[1]<=y)!==(b[1]<=y)){
     const t=(y-a[1])/(b[1]-a[1]),x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2])
     if(x<l){l=x;near=z}
     if(x>r){r=x;far=z}
    }
    a=b
   }
   if(r<=l)continue
   const start=max(0,Math.ceil(l)),end=min(w,Math.ceil(r)),dz=(far-near)/(r-l)
   let z=near+(start-l)*dz
   for(let i=y*w+start,stop=y*w+end;i<stop;i++,z+=dz){
    if(z<=depth[i])continue
    depth[i]=z
    const k=i*4
    pixels[k]=color>>16;pixels[k+1]=color>>8&255;pixels[k+2]=color&255
   }
  }
 }
 function face([color,...points]){
  const view=[]
  let near=0,left=0,right=0,top=0,bottom=0
  for(const point of points){
   const dx=point[0]-player.x,dz=point[2]-player.z
   const u=dx*ca+dz*sa,v=point[1]-eye,d=dx*sa-dz*ca
   if(d<.06)near++
   if(u*focus< -w*d/2)left++
   if(u*focus> w*d/2)right++
   if(v*focus>mid*d)top++
   if(v*focus<(mid-h)*d)bottom++
   view.push([u,v,d])
  }
  if(near===4||left===4||right===4||top===4||bottom===4)return
  if(!near)return polygon(view,color)
  const clipped=[]
  let a=view.at(-1)
  for(const b of view){
   if((a[2]<.06)!==(b[2]<.06)){
    const t=(.06-a[2])/(b[2]-a[2])
    clipped.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.06])
   }
   if(b[2]>=.06)clipped.push(b)
   a=b
  }
  polygon(clipped,color)
 }
 return (p,pitch,t)=>{
  const ratio=canvas.clientWidth/max(1,canvas.clientHeight)
  const width=clamp(Math.round(Math.sqrt(145000*ratio)),228,650)
  const height=clamp(Math.round(width/ratio),150,550)
  if(w!==width||h!==height){
   w=canvas.width=width;h=canvas.height=height
   image=g.createImageData(w,h);pixels=image.data;depth=new Float32Array(w*h)
  }
  player=p;focus=min(.77*w,.86*h);mid=h*.49+pitch*focus
  sa=sin(p.angle);ca=cos(p.angle)
  depth.fill(0)
  for(const r of rooms){
   const dx=r.x-p.x,dz=r.z-p.z
   const forward=dx*sa-dz*ca,lateral=abs(dx*ca+dz*sa)
   if(forward< -10||lateral-10>(forward+10)*w/(2*focus))continue
   if(!cache.has(r))cache.set(r,architecture(r))
   for(const f of cache.get(r))face(f)
   const extra=mesh()
   if(r.id==='heart'){
    extra.ring(0,2.38,-43.5,1.46,.11,teal,t,32,.88*sin(t))
    extra.ring(0,2.38,-43.5,1.15,.075,amber,-t,32,-1.1*sin(t))
   }
   if(r.id==='reservoir'){
    for(let j=0;j<40;j++)extra.box(-14+3*sin(24*j+.27*t),.51,-29.8+j*.09,.42+.16*cos(t+j),.012,.035,j%3?teal:ivory)
   }
   if(r.id==='archive')extra.box(-14,2.5+1.4*sin(t*.82),-43.34,5.36,.025,.05,ivory)
   for(const f of extra.faces)face(f)
  }
  // Headlamp falloff, distant mineral haze, cool reflected light near the rim.
  for(let y=0,i=0;y<h;y++){
   const v=(y/h-.5)**2
   for(let x=0;x<w;x++,i++){
    const k=i*4,d=depth[i],a=d/(d+.046),light=(1.16-.72*(v+(x/w-.5)**2))*a
    pixels[k]=pixels[k]*light+6*(1-a)
    pixels[k+1]=pixels[k+1]*light+25*(1-a)
    pixels[k+2]=pixels[k+2]*light+34*(1-a)
    pixels[k+3]=255
   }
  }
  g.putImageData(image,0,0)
 }
}

export function enter(root,ctx){
 const {m,save,exit,contact}=ctx
 const p=m.mine=restore(m.mine)
 root.innerHTML=`<div class="mm" tabindex="-1" role="region" aria-label="Shaft No. 2">
 <canvas aria-label="Mine passage. Drag to look around. Use the survey to visit any room."></canvas>
 <div class="mmBar"><div aria-live="polite"><small>Last Chance · 600 ft</small><strong></strong></div>
 <button data-act="plan">Survey</button><button data-act="leave">Surface</button></div>
 <div class="mmPad" aria-label="Movement">
 <button data-move="ArrowLeft" aria-label="Turn left">↶</button><button data-move="KeyW" aria-label="Walk forward">▲</button><button data-move="ArrowRight" aria-label="Turn right">↷</button>
 <button data-move="KeyA" aria-label="Step left">‹</button><button data-move="KeyS" aria-label="Walk back">▼</button><button data-move="KeyD" aria-label="Step right">›</button></div>
 <div class="mmInspect"><button data-act="read"></button></div>
 <div class="mmHelp">Drag to look · ${walkHint()} to walk${walkCode("KeyE")==="KeyE"?" · E to inspect":""}${walkCode("KeyM")==="KeyM"?" · M for survey":""}</div>
 <section class="mmCard" hidden aria-label="Field notes"></section></div>`
 const mine=root.firstElementChild
 const get=q=>mine.querySelector(q)
 const canvas=get('canvas'),draw=renderer(canvas),card=get('.mmCard'),inspect=get('[data-act=read]')
 const keys=new Set(),abort=new AbortController()
 const on=(el,name,fn,capture=false)=>el.addEventListener(name,fn,{capture,signal:abort.signal})
 let current=null,raf,drag,pitch=0,last=0,previous=-Infinity,dirty=false,lastSave=0,done=false
 const flush=()=>{if(dirty){dirty=false;save()}}
 const clear=()=>{keys.clear();drag=null}
 const cleanup=()=>{if(!done){done=true;abort.abort();cancelAnimationFrame(raf);clear();flush()}}
 const update=()=>{
  const r=roomAt(p.x,p.z)
  if(current===r)return
  current=r
  if(r&&!p.visited.includes(r.id)){p.visited.push(r.id);dirty=true;flush()}
  get('.mmBar strong').textContent=r?r.name:'Connecting passage'
  inspect.textContent=r?r.label:'Open survey'
  inspect.classList.toggle('mmBetween',!r)
 }
 function hide(){
  clear();card.hidden=true;card.replaceChildren()
  mine.classList.remove('mmOpen');mine.focus({preventScroll:true})
 }
 function show(html){
  clear()
  mine.classList.add('mmOpen');card.hidden=false
  card.innerHTML='<button data-act="close" class="mmClose">Back</button>'+html
  card.scrollTop=0;card.querySelector('button').focus({preventScroll:true})
 }
 function plan(){
  show('<small>Visitor survey</small><h2>Level 600</h2><p>Visit any room or follow the passages on foot. A tick marks a note you’ve read.</p><div class="mmPlan">'+
   rooms.map((r,i)=>'<button style="grid-column:'+(r.x/step+2)+';grid-row:'+(r.z/step+4)+'" data-act="go'+i+'" '+(r===current?'aria-current="location"':'')+'>'+r.name+(p.read.includes(r.id)?' ✓':'')+'</button>').join('')+
   '</div><p>'+p.read.length+' of 8 notes · Your place is saved when you surface.</p>')
 }
 function action(id){
  if(done)return
  if(id==='leave'){cleanup();exit();return}
  if(id==='close')return hide()
  if(id==='plan'||id==='read'&&!current)return plan()
  if(/^go[0-7]$/.test(id)){
   Object.assign(p,landing(rooms[Number(id.slice(2))]));pitch=0;dirty=true;update();flush();hide();return
  }
  if(id==='contact'&&current?.id==='heart'&&!card.hidden){cleanup();contact();return}
  if(id==='read'&&current){
   const r=current
   if(!p.read.includes(r.id)){p.read.push(r.id);dirty=true;flush()}
   const paths=directions.map(([dx,dz],i)=>{
    const q=neighbor(r,dx,dz)
    return q?'<button data-act="go'+rooms.indexOf(q)+'">'+['North','East','South','West'][i]+' · '+q.name+'</button>':''
   }).join('')
   show('<small>'+r.name+'</small><h2>'+r.label+'</h2><p>'+r.text+'</p>'+
    (r.id==='heart'?'<button class="mmGold" data-act="contact">Listen with Pip</button>':'')+
    '<small>Connected passages</small><div class="mmPaths">'+paths+'</div>')
  }
 }
 on(mine,'click',e=>{
  const b=e.target.closest('button')
  if(b?.dataset.act)action(b.dataset.act)
  if(b?.dataset.move&&e.detail===0){keys.add(b.dataset.move);move(.13);keys.delete(b.dataset.move)}
 })
 on(mine,'pointerdown',e=>{
  if(!card.hidden)return
  const b=e.target.closest('[data-move]')
  if(b){keys.add(b.dataset.move);b.setPointerCapture(e.pointerId);move(.05)}
  if(e.target===canvas){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}}
 })
 on(mine,'lostpointercapture',e=>{
  keys.delete(e.target.dataset.move)
  if(drag?.id===e.pointerId)drag=null
 })
 on(canvas,'pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  p.angle+=dragX(drag.x-e.clientX)*.006
  pitch=clamp(pitch+lookY(e.clientY-drag.y,e.pointerType)*.004,-.48,.54)
  drag.x=e.clientX;drag.y=e.clientY;dirty=true
 })
 on(window,'blur',()=>{clear();flush()})
 on(window,'pagehide',flush)
 on(window,'keydown',e=>{
  e.stopPropagation()
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)action(card.hidden?'leave':'close');return}
  if(!card.hidden)return
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  const code=walkCode(e.code)
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(code)){
   e.preventDefault();keys.add(code)
  }
  if(!e.repeat&&code==='KeyM')plan()
  if(!e.repeat&&code==='KeyE')action('read')
 },true)
 on(window,'keyup',e=>{keys.delete(walkCode(e.code));e.stopPropagation()},true)
 function move(dt){
  const turn=keys.has('ArrowRight')-keys.has('ArrowLeft')
  const forward=(keys.has('KeyW')||keys.has('ArrowUp'))-(keys.has('KeyS')||keys.has('ArrowDown'))
  const right=keys.has('KeyD')-keys.has('KeyA')
  if(!turn&&!forward&&!right)return
  p.angle=(p.angle+turn*dt*1.95)%(PI*2)
  const d=dt*4.25/max(1,Math.hypot(forward,right))
  const x=p.x+d*(sin(p.angle)*forward+cos(p.angle)*right),z=p.z+d*(-cos(p.angle)*forward+sin(p.angle)*right)
  if(canStand(x,p.z))p.x=x
  if(canStand(p.x,z))p.z=z
  dirty=true;update()
 }
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let lastView
 function frame(t){
  if(done)return
  if(t-previous>=32&&card.hidden){
   move(min(.075,(t-last)/1000))
   const view=[p.x,p.z,p.angle,pitch,canvas.clientWidth,canvas.clientHeight].join('/')
   // A stationary scene can sleep unless there are animated machines in view.
   if(view!==lastView||(!still&&p.z< -16))draw(p,pitch,still?1:t/1000)
   lastView=view
   previous=last=t
  }
  if(t-lastSave>4000){lastSave=t;flush()}
  raf=requestAnimationFrame(frame)
 }
 update();mine.focus({preventScroll:true})
 raf=requestAnimationFrame(frame)
 return cleanup
}

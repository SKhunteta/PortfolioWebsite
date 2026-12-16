import {dragX,dragY} from './cameraDrag.js'
import {station} from './listening.js'
import {lastChance,traces,inTown,spruceSpan,districts,mileposts} from './lastChance.js'
import {portsNorth} from './northernRoutes.js'
import {surveyForest,width,length,colors,hash,inside,clamp} from './longwater.js'
import {isCut,pieces,workPoint} from './forestFootprint.js'
const {floor,abs,min,max,hypot}=Math
const raster=[]
function relief(zones){
 const {zone,h}=surveyForest(),c=document.createElement('canvas')
 c.width=width*4;c.height=length*4
 const g=c.getContext('2d'),pixels=g.createImageData(c.width,c.height)
 const palette=colors.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)))
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
  const k=floor(j/4)*width+floor(i/4),y=h[k],v=zone[k]
  const tone=clamp((h[k+1]-h[k-1]+h[k+width]-h[k-width])*.00054,-.4,.42)||0
  const f=1+tone+(hash(i,j)-.5)*.14
  const rgb=v===-1?[18,49+max(0,19+y*.06),63+max(0,26+y*.08)]:zones?palette[v]:
   y>1450?[212,228,231]:y>1000?[129,148,148]:y>700?[96,125,111]:y<18?[154,158,122]:
   (j>1008&&j<1388&&i<520)?[95,116,79]:[53,94,77]
  const a=(j*c.width+i)*4
  for(let b=0;b<3;b++)pixels.data[a+b]=rgb[b]*f
  pixels.data[a+3]=255
 }
 g.putImageData(pixels,0,0)
 return c
}
// At parcel scale render a local survey from the same height sampler as the
// renderer. Contours get finer as the player zooms in on a building site.
function detail(g,w,h,scale,inverse,land){
 const {height,zone}=surveyForest()
 const c=document.createElement('canvas')
 c.width=Math.ceil(w/3);c.height=Math.ceil(h/3)
 const pen=c.getContext('2d'),pixels=pen.createImageData(c.width,c.height)
 const palette=colors.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)))
 const step=scale>.33?5:scale>.08?10:scale>.03?25:50
 const row=new Float32Array(c.width)
 for(let j=0;j<c.height;j++){
  let west=0
  for(let i=0;i<c.width;i++){
   const {x,z}=inverse(i*3+1.5,j*3+1.5),y=height(x,z),k=(j*c.width+i)*4
   if(!inside(x,z))continue
   const v=zone[floor(z/1000)*width+floor(x/1000)]
   const rgb=y<0?[21,67+max(0,29+y),81+max(0,35+y)]:land&&v>=0?palette[v]:
    y>1450?[201,222,224]:y>1050?[135,150,138]:y<4?[152,154,105]:[61,104,83]
   const contour=y>0&&j&&i&&(floor(y/step)!==floor(west/step)||floor(y/step)!==floor(row[i]/step))
   const shade=clamp((i&&j?(y*2-west-row[i])*scale*.31:0)+1,.68,1.3)*(contour?.77:1)
   row[i]=west=y
   for(let b=0;b<3;b++)pixels.data[k+b]=rgb[b]*shade
   pixels.data[k+3]=255
  }
 }
 pen.putImageData(pixels,0,0);g.imageSmoothingEnabled=true
 g.drawImage(c,0,0,c.width*3,c.height*3)
}
export function atlas(canvas,f,select){
 const g=canvas.getContext('2d'),{sites,gates}=surveyForest()
 let w,h,scale,offset=0,zoom=1,x=width*500,z=length*500,targets=[],current,overlay=false,spread=0
 const fingers=new Map()
 const project=p=>[w/2+(p.x-x)*scale,h/2+offset+(p.z-z)*scale]
 const inverse=(a,b)=>({x:x+(a-w/2)/scale,z:z+(b-h/2-offset)/scale})
 let preview=null
 function draw(p=current,land=overlay,proposal=preview){
  preview=proposal
  current=p;overlay=land
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  const d=min(2,window.devicePixelRatio||1)
  canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0)
  offset=h<620?25:0
  scale=zoom*min(w/(width*1060),(h-offset*2)/(length*1050))
  x=clamp(x,0,width*1000);z=clamp(z,0,length*1000)
  const [a,b]=project({x:0,z:0})
  const W=width*1000*scale,H=length*1000*scale
  g.fillStyle='#102930';g.fillRect(0,0,w,h)
  g.imageSmoothingEnabled=!land
  if(zoom>14)detail(g,w,h,scale,inverse,land)
  else g.drawImage(raster[+land]??=relief(land),a,b,W,H)
  g.strokeStyle='#b7deda44';g.strokeRect(a,b,W,H)
  targets=[]
  function mark(q,label,color,align=1,dy=0,style=''){
   const [u,v]=project(q)
   if(u<0||u>w||v<0||v>h)return
   targets.push({q,u,v})
   g.lineWidth=2;g.strokeStyle='#152429';g.fillStyle=color
   g.beginPath();g.arc(u,v,style==='town'?4:5.5,0,7);g.fill();g.stroke()
   if(!label)return
   g.font=style==='town'?'bold 12px Arial':(w<500?'14':'16')+'px Georgia'
   const l=g.measureText(label).width
   if(u+l+16>w)align=-1
   if(u-l<10&&align<0)align=1
   g.textAlign=align===1?'left':'right';g.lineJoin='round';g.lineWidth=4
   g.strokeStyle='#102428dc';g.strokeText(label,u+align*11,v+dy+5)
   g.fillStyle='#fff8e5';g.fillText(label,u+align*11,v+dy+5)
  }
  if(zoom<7)sites.forEach((s,i)=>mark(s,s.name,'#f6d69f',[0,2,5,6].includes(i)?-1:1,i===0?0:i===6?-10:i===3?10:0))
  else{
   sites.forEach(s=>mark(s,s.label,'#f6d69f'))
   gates.forEach((s,i)=>s&&mark(s,s.name,'#cee6f9',i>=6?-1:1,0,'town'))
  }
  if(!land)mark(station,zoom<2?'':'Listening station','#91e1bd',-1,0,'town')
  if(!land)for(const q of portsNorth)mark(q,q.name,'#ffc64d',1,0,'town')
  if(!land){
   if(scale>.12){
    g.strokeStyle='#dca85e';g.lineWidth=3
    g.beginPath();g.moveTo(...project(districts[0]));g.lineTo(...project(spruceSpan));g.stroke()
    for(const q of [...mileposts,districts[0],spruceSpan])mark(q,q.name,'#9bdcca',1,0,'town')
    for(const t of traces.slice(1))mark(t,scale>.24?t.name:'','#f0b575',t.metres===124||t.metres===284?-1:1,0,'town')
   }
   mark(lastChance,'Last Chance','#f0b575',-1,zoom===1?-8:0)
  }
  for(const q of [...f.pins,...f.projects])mark(q,zoom>22?q.name:'',q.use==null?'#87dfdd':'#ffa96e',1,0,'town')
  function corridor(q,planned){
   if(!q?.points?.length)return
   const ink=planned?q.error?'#ff9e7d':'#fff1ac':q.retired!=null||q.planted!=null?'#a7e7a9':!q.open?'#ff975a':isCut(q)?'#e2ad77':q.type==='single'||q.type==='double'?'#90eff2':'#f7e4cb'
   g.save()
   g.strokeStyle=ink;g.fillStyle=ink;g.lineCap='round'
   if(!q.error&&isCut(q)){
    const [u,v]=project(q.points[0]),r=max(4,scale*32)
    g.globalAlpha=.55;g.fillRect(u-r,v-r,r*2,r*2)
    g.globalAlpha=1;g.strokeRect(u-r,v-r,r*2,r*2)
   }else{
    for(const bore of [false,true]){
     const list=q.error?[]:pieces(q),r=list[0]?.r||2
     g.lineWidth=max(planned?3:2,r*scale*2)
     g.setLineDash(bore?[4,6]:[]);g.globalAlpha=bore?.6:.92
     g.beginPath()
     if(q.error&&!bore)q.points.forEach((pt,i)=>i?g.lineTo(...project(pt)):g.moveTo(...project(pt)))
     let last=null
     for(const s of list){
      if(!!s.bore!==bore){last=null;continue}
      if(!last)g.moveTo(...project(s.a))
      g.lineTo(...project(s.b));last=s
     }
     g.stroke()
    }
    if(planned)for(const pt of q.points){
     g.globalAlpha=1;g.beginPath();g.arc(...project(pt),5,0,7);g.fill()
    }
   }
   g.restore()
   if(!planned&&zoom>6)mark(workPoint(q),zoom>32?q.name:'',ink,1,0,'town')
  }
  for(const work of f.works||[])corridor(work,false)
  corridor(preview,true)
  if(f.last)mark(f.last,'','#75cbff')
  if(p){
   const [u,v]=project(p)
   g.lineWidth=2;g.strokeStyle='#fff1bd';g.beginPath();g.arc(u,v,11,0,7);g.stroke()
   if(zoom>60&&(land||scale<=.12||!inTown(p.x,p.z))){
    const [ax,ay]=project({x:floor(p.x/1000)*1000,z:floor(p.z/1000)*1000})
    g.strokeRect(ax,ay,scale*1000,scale*1000)
    if(land)g.strokeRect(u-32*scale,v-32*scale,64*scale,64*scale)
   }
  }
  const m=[100000,50000,20000,10000,5000,2000,1000,500,200,100,50].find(d=>d*scale<100)||20
  g.fillStyle='#102126ce';g.fillRect(12,h-48,m*scale+22,36)
  g.fillStyle='#eee4cc';g.fillRect(22,h-23,m*scale,2)
  g.textAlign='left';g.font='12px Arial';g.fillText(m>=1000?m/1000+' km':m+' m',22,h-29)
 }
 function magnify(factor,a=w/2,b=h/2+offset){
  const p=inverse(a,b),next=clamp(zoom*factor,1,800)
  x=p.x+(x-p.x)*zoom/next;z=p.z+(z-p.z)*zoom/next;zoom=next
  if(zoom===1){x=width*500;z=length*500}
  draw()
 }
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.offsetX,y:e.offsetY,t:0});spread=0
 }
 canvas.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return
  const dx=e.offsetX-p.x,dy=e.offsetY-p.y
  p.x+=dx;p.y+=dy;p.t+=abs(dx)+abs(dy)
  if(fingers.size>1){
   const [u,v]=[...fingers.values()],n=hypot(u.x-v.x,u.y-v.y)
   u.t=v.t=50
   if(spread)magnify(n/spread,(u.x+v.x)/2,(u.y+v.y)/2)
   spread=n;return
  }
  if(p.t>4){x-=dragX(dx)/scale;z-=dragY(dy)/scale;draw()}
 }
 canvas.onpointercancel=e=>fingers.delete(e.pointerId)
 canvas.onpointerup=e=>{
  const finger=fingers.get(e.pointerId);fingers.delete(e.pointerId)
  if(!finger||finger.t>6)return
  const u=e.offsetX,v=e.offsetY
  const hit=targets.map(t=>({...t,d:hypot(t.u-u,t.v-v)})).sort((a,b)=>a.d-b.d)[0]
  const p=hit?.d<13?hit.q:inverse(u,v)
  if(inside(p.x,p.z))select(p)
 }
 return {draw,magnify,fit(p){x=width*500;z=length*500;zoom=1;draw(p)},focus(p,k){x=p.x;z=p.z;zoom=k;draw(p)}}
}

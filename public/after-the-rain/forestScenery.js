import {pieces,isCut,footprint,workPoint,lerp,dist,facilities} from './forestFootprint.js'
import {surveyForest,hash} from './longwater.js'
import * as T from './three.js'
const {hypot,abs,cos,sin,atan2,ceil,PI,max,min,floor}=Math

// Both renderers use the same grades, including the level pad at each end.
// Index only surface sections, so the canopy stays intact over tunnels.
export function settlementRoads(f){
 const {height}=surveyForest(),tiles=new Map(),grades=new Map()
 for(const w of f.works||[]){
  if(!w.access||w.retired!=null)continue
  const {from,to}=w.access
  function level(p){
   for(const end of [from,to])if(dist(end,p)<=30)return height(end.x,end.z)
   return height(p.x,p.z)
  }
  for(const s of pieces(w)){
   if(s.bore)continue
   const a=level(s.a),b=level(s.b)
   const line={s,a,b,dx:(s.b.x-s.a.x)/s.length,dz:(s.b.z-s.a.z)/s.length}
   grades.set(s,line)
   const extent=s.length/2+s.r+18
   for(let i=floor((s.m.x-extent)/128);i<=floor((s.m.x+extent)/128);i++)
    for(let j=floor((s.m.z-extent)/128);j<=floor((s.m.z+extent)/128);j++){
     const key=i+2048*j
     if(!tiles.has(key))tiles.set(key,[])
     tiles.get(key).push(line)
    }
  }
 }
 function nearby(x,z,size){
  if(!grades.size)return false
  for(let i=x;i<x+size;i+=128)for(let j=z;j<z+size;j+=128)if(tiles.has(i/128+2048*(j/128)))return true
  return false
 }
 // Cut or fill every terrain vertex
 // within a diagonal of the asphalt, even when a hill crosses the verge.
 function sample(x,z,margin=0){
  const lines=tiles.get(floor(x/128)+2048*floor(z/128))
  if(!lines)return
  let result
  for(const {s,a,b,dx,dz} of lines){
   const u=x-s.a.x,v=z-s.a.z,d=u*dx+v*dz
   if(d< -margin||d>s.length+margin)continue
   const t=d/s.length
   const width=s.approach?s.widthA+(s.widthB-s.widthA)*max(0,min(1,t)):facilities.road[1]*.72
   if(abs(u*dz-v*dx)>width*.5+margin)continue
   // A margin may cross the end of an approach. Keep that overlap
   // flush with the building pad instead of extending the grade uphill.
   const y=s.approach&&t<0&&dist(s.site,s.a)<=30?a:
    s.approach&&t>1&&dist(s.site,s.b)<=30?b:a+(b-a)*t
   if(result===undefined||y<result)result=y
  }
  return result
 }
 return {grades,nearby,sample}
}

// Draw each piece on the terrain once, even across a tile boundary.
// Distant tiles keep a simple strip. Nearby tiles carry ties, paint and piers.
export function forestScenery(f,{cube,timber,stone,scene,cars=[]}){
 const {height}=surveyForest(),at=footprint(f),roads=settlementRoads(f)
 const list=f.works.filter(w=>w.retired==null).map(w=>{
  const all=pieces(w)
  return {w,all,center:workPoint(w)}
 })
 function draw(put,x,z,size,flight){
  const contains=p=>p.x>=x&&p.z>=z&&p.x<x+size&&p.z<z+size
  const close=size<=256&&!flight
  for(const {w,all,center} of list){
   if(isCut(w)){
    if(!contains(center)||size>2048)continue
    const {x:u,z:v}=center
    if(f.day-w.day<365*8)for(let i=0;i<Math.min(w.trees,64);i++){
     const a=u+58*(hash(i,u)-.5),b=v+58*(hash(i,v,17)-.5),y=height(a,b)
     put(timber,0x674626,a,y+.13,b,.35,.64,.35)
     put(timber,0xe1b779,a,y+.46,b,.22,.04,.22)
    }
    continue
   }
   for(const [i,s] of all.entries()){
    if(s.bore||!contains(s.m))continue
    const rail=w.type==='single'||w.type==='double',power=w.type==='power',path=w.type==='cycle'||w.type==='trail'
    const angle=atan2(s.b.x-s.a.x,s.b.z-s.a.z),deck=w.style===3&&w.open?8:0
    const width=w.type==='estate'?8:w.type==='airstrip'?38:Math.min(26,facilities[w.type][1]*.72)
    const grade=roads.grades.get(s)
    // Use finer strips where the road narrows. Keep the painted dashes
    // at the original five-metre spacing through the transition.
    const steps=s.approach&&close?6:1
    const count=close||s.approach?ceil(s.length/5)*steps:1
    for(let k=0;k<count;k++){
     const a=lerp(s.a,s.b,k/count),b=lerp(s.a,s.b,(k+1)/count),m=lerp(a,b,.5)
     const h0=grade?grade.a+(grade.b-grade.a)*k/count:height(a.x,a.z)
     const h1=grade?grade.a+(grade.b-grade.a)*(k+1)/count:height(b.x,b.z)
     const h=(h0+h1)/2+deck
     const span=s.approach?s.widthA+(s.widthB-s.widthA)*(k+.5)/count:width
     const length=hypot(h1-h0,s.length/count),tilt=-atan2(h1-h0,s.length/count)
     function strip(dx,dy,wide,thick,long,color){
      put(cube,color,m.x+dx*cos(angle),h+dy,m.z-dx*sin(angle),wide,thick,long,tilt,angle,0)
     }
     if(power&&w.open){
      if(!k){
       put(timber,0x906843,a.x,h0+6.7,a.z,.25,14,.25)
       put(cube,0x504638,a.x,h0+13,a.z,6,.2,.3,0,angle)
      }
      for(const j of [-2,0,2])strip(j,13,.08,.08,length+.1,0x25272d)
      continue
     }
     strip(0,-.1,span,.6,length+.32,!w.open?0x967251:rail?0x766e62:path?0xb49971:0x474d4d)
     if(!w.open||!close)continue
     if(deck&&!k)put(cube,0x929b97,a.x,h0+3.75,a.z,4,8.3,1.3,0,angle)
     if(rail){
      for(const offset of w.type==='double'?[-2.6,2.6]:[0]){
       strip(offset,.24,3.4,.1,.25,0x43382a)
       for(const j of [-.8,.8])strip(offset+j,.34,.13,.19,length+.14,0xb7b5a6)
      }
     }else if(!path&&span>=7){
      if(steps===1||k%steps>0&&k%steps<5)strip(0,.23,.17,.04,steps===1?length*.68:length+.04,0xecd490)
      for(const j of [-1,1]){
       strip(j*(span/2-.42),.23,.14,.04,length+.1,0xe9e6d3)
       if(width>18)strip(j*width*.25,.23,.14,.04,length*.64,0xe9e6d3)
       if(deck)strip(j*width*.5,.64,.26,.9,length+.1,0x9dadae)
       if(w.type==='estate'&&k===0){
        const u=m.x+32*j,v=m.z
        put(cube,0xad7551,u,height(u,v)+2,v,12,5,9)
        put(cube,0x35423f,u,height(u,v)+4.9,v,14,.8,11)
       }
      }
     }
    }
    if(!all[i-1]?.bore&&!all[i+1]?.bore||!close)continue
    const end=all[i-1]?.bore?s.a:s.b
    put(cube,0x252a29,end.x,height(end.x,end.z)+2.6,end.z,width,5.2,.7,0,angle)
    put(cube,0x979c93,end.x,height(end.x,end.z)+5.5,end.z,width+1.3,.65,1,0,angle)
   }
  }
 }
 // One mobile rig follows the nearest active site. Geometry and materials
 // are shared across sites so a long-running game does not accumulate crews.
 const sites=list.filter(q=>!q.w.open)
 const rig=new T.Group(),arm=new T.Group(),crew=new T.Group(),mats=new Map()
 if(sites.length)scene.add(rig)
 function part(parent,g,x,y,z,w,h,d,col){
  if(!mats.has(col))mats.set(col,new T.MeshLambertMaterial({color:col}))
  const mesh=new T.Mesh(g,mats.get(col));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
  return mesh
 }
 if(sites.length){
  const box=(...args)=>part(rig,cube,...args)
  for(const i of [-1,1]){
   box(i*1.09,.44,0,.65,.84,4.2,0x252d2d)
   for(let j=-2;j<3;j++)part(rig,timber,1.42*i,.47,j*.8,.34,.09,.34,0x655e53).rotation.z=PI/2
  }
  box(0,1.21,0,2.75,.82,3.4,0xe49a39);box(-.58,2.36,.56,1.3,1.6,1.85,0x365057)
  box(-.58,3.22,.56,1.53,.16,2.08,0xf6bd56)
  box(.8,2,-.6,.48,1.03,1.46,0x72532b)
  for(let i=0;i<9;i++)box(-1.39,1.26,-1.61+i*.13,.04,.42,.065,0x433a33)
  rig.add(arm);arm.position.set(.76,2.4,-.5)
  part(arm,cube,.92,1.25,0,.5,3.55,.56,0xffb036).rotation.z=-.65
  part(arm,cube,3.1,1.93,0,.39,3.05,.48,0xe59431).rotation.z=1.16
  part(arm,timber,4.58,.69,0,.07,1.55,.07,0x303837)
  for(const i of [-1,1])part(arm,cube,4.58+i*.3,-.42,0,.14,1,.6,0x3b3e3a).rotation.z=.46*i
  part(arm,timber,4.58,-.63,0,.29,5,.29,0x885636).rotation.x=PI/2
  for(let i=0;i<8;i++){
   const a=i%4,b=Math.floor(i/4)
   part(rig,timber,-4.8+a*.61,.3+b*.59,-2,.33,6,.33,i%2?0x84512f:0x634431).rotation.x=PI/2
   part(rig,timber,-4.8+a*.61,.3+b*.59,1,.24,.06,.24,0xe3b379).rotation.x=PI/2
  }
  rig.add(crew)
  for(const i of [-1,1]){
   part(crew,cube,i*.126,.44,0,.21,.86,.25,0x353f44)
   part(crew,cube,i*.31,1.16,0,.14,.61,.22,0xba753e)
  }
  part(crew,cube,0,1.14,0,.49,.71,.32,0xff6c28)
  part(crew,cube,0,1.08,0,.51,.08,.33,0xfff3ad)
  part(crew,stone,0,1.68,0,.19,.22,.2,0xab704f)
  part(crew,timber,0,1.88,0,.27,.16,.27,0xffd348)
 }
 // Use existing autonomous EV registrations for the regional road view.
 const movers=[],pods=cars.filter(c=>c.owner===null&&c.ev&&!c.repairDays)
 for(const {w,all} of list){
  if(!w.open||!w.link||w.link[0]==='e')continue
  const train=w.link[0]==='r',total=all.reduce((n,s)=>n+s.length,0)
  let start=0
  for(const s of all){s.from=start;start+=s.length}
  for(let i=0;i<(train?1:3);i++){
   const car=train?null:pods.shift()
   if(!train&&!car)break
   const body=new T.Group()
   if(car)body.userData.id=car.id
   const box=(...v)=>part(body,cube,...v)
   if(train)for(const z of [-12,0,12]){
    box(0,1.64,z,3,2.8,11.8,0xb4c9b9)
    box(0,2,z,3.04,1.05,11.86,0x244c51)
    box(0,.71,z,3.08,.74,11.92,0x326257)
    for(let j=-5;j<=5;j+=2)box(0,2,z+j,3.09,.98,.08,0xd4d8ca)
   }else{
    box(0,.71,0,1.9,.82,4.28,i===1?0xa54429:0xe6dfcb)
    box(0,1.33,-.11,1.78,.55,2.9,0x284450)
    box(0,1.67,-.11,1.79,.15,2.76,0xbec9c3)
    box(0,1.83,0,.43,.19,.49,0x6dc8bb)
    box(0,.61,2.15,1.3,.08,.03,0x65ffce)
    for(const k of [-1,1])for(const j of [-1,1])
     part(body,timber,j*.94,.4,k*1.36,.4,.24,.4,0x202425).rotation.z=PI/2
   }
   scene.add(body)
   movers.push({body,train,total,all,dir:i===1?-1:1,offset:(i-1)*42})
  }
 }
 function animate(p,time){
  for(const {body,train,total,all,dir,offset} of movers){
   const m=(total*.5+dir*time*(train?21:15)+offset+total)%total
   let l=0,r=all.length-1
   while(l<r){const mid=(l+r+1)>>1;if(all[mid].from>m)r=mid-1;else l=mid}
   const s=all[l]
   body.visible=!s.bore&&dist(s.m,p)<420
   if(!body.visible)continue
   const a=atan2(s.b.x-s.a.x,s.b.z-s.a.z),v=lerp(s.a,s.b,(m-s.from)/s.length),lane=train?0:dir*3
   const pitch=atan2(height(s.b.x,s.b.z)-height(s.a.x,s.a.z),s.length)
   body.position.set(v.x-lane*cos(a),height(v.x,v.z)+(s.w.style===3?8:0)+.31,v.z+lane*sin(a))
   body.rotation.set(-dir*pitch,a+(dir<0?PI:0),0,'YXZ')
  }
  if(!sites.length)return
  const q=sites.find(q=>dist(p,q.center)<160)
  rig.visible=!!q
  if(!rig.visible)return
  const {x,z}=q.center
  rig.position.set(x,height(x,z),z)
  arm.rotation.y=sin(time*.45)*.54;arm.rotation.z=.1*sin(time*.9)
  const a=sin(time*.45)*2-2
  crew.position.set(a,height(x+a,z+3)-height(x,z),3)
  crew.rotation.y=cos(time*.45)>0?1.5:-1.5
 }
 return {at,roads,draw,animate,dispose(){scene.remove(rig);for(const {body} of movers)scene.remove(body);for(const m of mats.values())m.dispose()}}
}

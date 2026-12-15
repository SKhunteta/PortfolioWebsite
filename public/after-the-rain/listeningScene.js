import * as T from './three.js'
import {station,shift} from './listening.js'

// The cabin, instrument piers and people share the same level patch of ground.
// All the fixed beams and siding use a single batch per material.
export function listeningScene({scene,cube,geo,hold,height,winter,textures}){
 const root=new T.Group(),fixed=new Map(),materials=new Map()
 const iron=0x394b4d,cedar=0x90543d,trim=0xe3d5af,rust=0xb66039
 root.position.set(station.x,height(station.x,station.z),station.z);scene.add(root)
 function paint(color,lit=false){
  const key=lit?-color:color
  if(!materials.has(key))materials.set(key,hold(lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,side:T.DoubleSide})))
  return materials.get(key)
 }
 function part(group,geometry,material,x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(geometry,material)
  o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o
 }
 function box(x,y,z,w,h,d,color,angle=0,lit=false){
  const m=paint(color,lit),a=new T.Object3D()
  a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.x=angle;a.updateMatrix()
  if(!fixed.has(m))fixed.set(m,[])
  fixed.get(m).push(a.matrix)
 }
 const columns=[]
 // Parabolic bowls, rolled rims, tripod feed horns and weathered steel yokes.
 const profile=Array.from({length:13},(_,i)=>new T.Vector2(i/2,i*i/80))
 const bowl=geo(new T.LatheGeometry(profile,40)),rim=geo(new T.TorusGeometry(6,.085,6,48))
 const rod=geo(new T.CylinderGeometry(1,1,1,8))
 function brace(parent,a,b,r,color){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5)
  const beam=part(parent,rod,paint(color),mid.x,mid.y,mid.z,r,u.distanceTo(v),r)
  beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
 }
 for(const side of [-1,1]){
  const x=side*9,z=side*2-8,h=side>0?8.5:10.5
  box(x,.25,z,4,.6,4,0x797b72)
  box(x,h/2,z,1.65,h,1.65,iron)
  for(const i of [-1,1])for(const j of [-1,1])
   brace(root,[x+1.8*i,.45,z+1.8*j],[x+.6*i,h-.8,z+.6*j],.13,rust)
  for(let y=1;y<h-1;y+=.55)box(x,y,z+.92,.64,.06,.22,trim)
  const dish=new T.Group()
  dish.position.set(x,h,z);root.add(dish);columns.push(dish)
  part(dish,bowl,paint(0xd3dbd7),0,0,0)
  part(dish,rim,paint(iron),0,1.8,0).rotation.x=Math.PI/2
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6,u=Math.sin(a),v=Math.cos(a)
   for(let j=0;j<3;j++)brace(dish,[2*j*u,j*j*.2-.12,2*j*v],[2*(j+1)*u,(j+1)**2*.2-.12,2*(j+1)*v],.057,iron)
   if(k%4===0)brace(dish,[5.8*u,1.7,5.8*v],[0,4.9,0],.062,iron)
  }
  part(dish,rod,paint(rust),0,4.8,0,.38,.82,.38)
  part(dish,rod,paint(0xffc373,true),0,5.22,0,.19,.13,.19)
 }
 // Cedar siding, clerestory, porch, public reel deck and picnic table.
 box(0,1.65,-4,9,3.4,6,cedar)
 for(let i=-18;i<=18;i++)box(i*.24,1.64,-.99,.046,3.35,.06,0x69392c)
 for(const side of [-1,1]){
  box(0,3.98,-4+side*1.99,10,.22,4.42,winter?0xc6d4ce:iron,side*.34)
  box(side*2.78,1.94,-.92,2.9,1.62,.16,trim)
  for(const j of [-1,0,1])box(side*2.78+j*.88,1.94,-.81,.79,1.43,.09,0xf1bb76,0,true)
  box(side*2.78,1.9,-.73,2.75,.072,.08,iron)
  box(side*4.25,1.41,1.08,.17,2.82,.17,cedar)
 }
 for(let j=0;j<7;j++)box(0,3.4+.19*j,-4,9,.2,7.5-j*1.08,cedar)
 box(0,1.22,-.89,1.62,2.52,.22,iron)
 box(.55,1.09,-.7,.11,.11,.18,trim)
 box(0,2.97,.14,9.7,.18,2.7,iron,.13)
 box(0,.04,.11,9.5,.16,2.75,0x9c7656)
 box(0,2.81,.95,2.2,.055,.18,0xffda90,0,true)
 box(-2.7,.72,.75,1.65,1.2,.66,iron)
 box(-2.7,1.42,.76,1.52,.6,.52,trim)
 for(const x of [-3.07,-2.33])part(root,rod,paint(iron),x,1.43,1.05,.24,.09,.24).rotation.x=Math.PI/2
 for(const j of [-1,1]){
  box(5.9,.42,2.8+j*.72,2.5,.1,.37,cedar)
  box(5.9+j*.82,.36,2.8,.12,.76,1.72,iron)
 }
 box(5.9,.79,2.8,2.6,.11,.93,cedar)
 const sign=document.createElement('canvas');sign.width=768;sign.height=84
 const ink=sign.getContext('2d')
 ink.fillStyle='#203d39';ink.fillRect(0,0,768,84);ink.fillStyle='#ffe9b6';ink.textAlign='center'
 ink.font='bold 36px sans-serif';ink.fillText('LONGWATER   /   LISTENING STATION',384,55)
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;textures.push(tex)
 part(root,geo(new T.PlaneGeometry(6,.66)),hold(new T.MeshBasicMaterial({map:tex})),0,2.87,1.52)
 const batches=[]
 for(const [m,list] of fixed){
  const batch=new T.InstancedMesh(cube,m,list.length)
  list.forEach((matrix,i)=>batch.setMatrixAt(i,matrix))
  root.add(batch);batches.push(batch)
 }
 // The forestry shuttle waits at the turnout for both people. Run the
 // commute once per shift, with the doors facing the house.
 const bus=new T.Group()
 root.add(bus)
 function van(x,y,z,w,h,d,color,lit=false){part(bus,cube,paint(color,lit),x,y,z,w,h,d)}
 van(0,.78,0,2,.9,4.6,0x366259)
 van(0,1.59,0,1.92,.8,4.3,0x273e43)
 van(0,2.03,0,2.04,.13,4.47,trim)
 for(const k of [-1,1]){
  van(k,.99,0,.05,.13,4.58,trim)
  van(k*.65,.81,2.31,.35,.21,.05,0xffdea1,true)
  for(const j of [-1,1])part(bus,rod,paint(0x1c2929),k*.93,.39,j*1.48,.38,.27,.38).rotation.z=Math.PI/2
  for(const z of [-2,-.8,1,2])van(k*.98,1.58,z,.07,.9,.12,trim)
 }
 van(1.05,1.06,0,.08,1.64,1.24,iron)
 function scientist(i){
  const body=new T.Group(),limbs=[],coat=paint(i?0xb45535:0x327682),skin=paint(i?0xb07852:0xe6b785)
  root.add(body)
  part(body,cube,coat,0,1.05,0,.46,.68,.32)
  part(body,cube,skin,0,1.55,0,.32,.33,.31)
  part(body,cube,paint(0xe2aa45),0,1.74,0,.37,.16,.37)
  for(const side of [-1,1]){
   part(body,cube,paint(iron),side*.08,1.58,.161,.042,.04,.015)
   const arm=new T.Group(),leg=new T.Group(),knee=new T.Group()
   arm.position.set(side*.29,1.32,0);leg.position.set(side*.12,.76,0)
   body.add(arm,leg);leg.add(knee);knee.position.y=-.35;limbs.push({arm,leg,knee,side})
   part(arm,cube,coat,0,-.25,0,.15,.55,.2)
   part(arm,cube,skin,0,-.55,0,.13,.14,.16)
   part(leg,cube,paint(iron),0,-.17,0,.19,.36,.23)
   part(knee,cube,paint(iron),0,-.17,0,.19,.36,.23)
   part(knee,cube,paint(0x292525),0,-.34,.045,.21,.14,.32)
  }
  const cup=part(limbs[1].arm,rod,paint(trim),0,-.57,.1,.094,.2,.094)
  return (phase,t,elapsed)=>{
   const lunch=phase==='lunch',commute=phase==='arrival'||phase==='departure'
   body.visible=phase!=='night';cup.visible=lunch
   const stride=Math.sin(t*5+i)
   if(commute){
    const u=(elapsed-i*1.35)/10
    body.visible=u>=0&&u<1
    const p=phase==='arrival'?1-u:u
    body.position.set(-7.9*p*p,Math.max(0,.12-p),.05+9.95*p)
    body.rotation.y=(phase==='arrival'?Math.PI:0)-Math.atan(1.59*p)
   }else if(lunch){
    body.position.set(5.6+i*.8,0,3.52);body.rotation.y=Math.PI+(i?1:-1)*.39
   }else{
    body.position.set(i?-8.7:-2.6,i?0:.12,i?-8.45:1.45);body.rotation.y=Math.PI
   }
   for(const {arm,leg,knee,side} of limbs){
    knee.rotation.x=lunch?1.28:0
    leg.rotation.x=lunch?-1.28:commute?side*.48*stride:0
    arm.rotation.x=commute?-side*.42*stride:lunch?side>0?-1.3-.59*Math.sin(t*1.6+i):-.6:-1.25+.21*Math.sin(t*2+side)
   }
   if(lunch)body.position.y=-.31
  }
 }
 const crew=[scientist(0),scientist(1)]
 let lastShift,start
 return {hide(){root.visible=false},draw(t,hour){
  root.visible=true
  columns.forEach((dish,i)=>dish.rotation.set(.81+.18*Math.cos(t*.096+i),i?-.54:.53+.2*Math.sin(t*.08),0,'YXZ'))
  const phase=shift(hour)
  if(phase!==lastShift){lastShift=phase;start=t}
  const elapsed=t-start
  bus.visible=(phase==='arrival'||phase==='departure')&&elapsed<17
  const drive=Math.max(0,elapsed-12)
  if(bus.visible){
   const z=10+drive*drive*.8
   bus.position.set(-9,height(station.x-9,station.z+z)-root.position.y,z)
  }
  for(const animate of crew)animate(phase,t,elapsed)
 },dispose(){for(const batch of batches)batch.dispose()}}
}

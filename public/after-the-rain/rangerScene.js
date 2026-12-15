import * as T from './three.js'
import {ease,pointOnTrail} from './forestRangers.js'
const {sin,cos,PI,hypot,max,min,sqrt}=Math
const enamel=0xf5e6c3,rubber=0x233237,graphite=0x405157,brass=0xedaa43,glass=0x12282f
const fur=0xb67648,bark=0x64442c
// Three small instance buffers, shared by every ranger and its field equipment.
// All animation is local to the trail so the far north retains sub-metre detail.
export function rangerScene({scene,cube,geo,hold,ground}){
 const group=new T.Group()
 scene.add(group)
 const sphere=geo(new T.SphereGeometry(.5,12,9))
 const matte=hold(new T.MeshLambertMaterial()),bright=hold(new T.MeshBasicMaterial())
 function batch(shape,mat,n){
  const mesh=new T.InstancedMesh(shape,mat,n)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(mesh)
  return mesh
 }
 const boxes=batch(cube,matte,100),round=batch(sphere,matte,128),lights=batch(sphere,bright,12)
 const dummy=new T.Object3D(),tint=new T.Color(),up=new T.Vector3(0,1,0),axis=new T.Vector3()
 let ox=0,oy=0,oz=0,sa=0,ca=1
 function frame(x,y,z,a){ox=x-group.position.x;oy=y-group.position.y;oz=z-group.position.z;sa=sin(a);ca=cos(a)}
 function add(mesh,x,y,z,w,h,d,color,pitch=0,yaw=0,roll=0,beam=false){
  dummy.position.set(ox+ca*x+sa*z,oy+y,oz+ca*z-sa*x)
  dummy.scale.set(w,h,d)
  if(beam)dummy.quaternion.setFromUnitVectors(up,axis.normalize())
  else dummy.rotation.set(pitch,Math.atan2(sa,ca)+yaw,roll,'YXZ')
  dummy.updateMatrix()
  const i=mesh.count++
  mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.set(color))
 }
 const box=(...p)=>add(boxes,...p),oval=(...p)=>add(round,...p),glow=(...p)=>add(lights,...p)
 function link(x,y,z,u,v,w,r,color){
  const a=u-x,b=v-y,c=w-z
  axis.set(ca*a+sa*c,b,ca*c-sa*a)
  add(boxes,x+a/2,y+b/2,z+c/2,r,hypot(a,b,c),r,color,0,0,0,true)
 }
 function nest(y,t){
  // Braided sticks and a wren that bobs and turns its head independently.
  oval(0,y,-.39,.69,.15,.65,bark)
  for(let i=0;i<13;i++){
   const a=i*2*PI/13
   box(.29*sin(a),y+.066+(i%2)*.03,-.39+.26*cos(a),.26,.064,.072,i%2?0xc38d55:0x966335,.2,a,.21)
  }
  const turn=sin(t*1.6)*.08
  oval(0,y+.19,-.39,.27,.28,.37,0xaa784a)
  oval(0,y+.2,-.28,.23,.23,.18,enamel)
  box(0,y+.29,-.59,.119,.26,.057,bark,-.54)
  const h=y+.35+.024*sin(4*t)
  oval(turn,h,-.27,.213,.204,.21,bark)
  for(const k of [-1,1]){
   oval(k*.12,y+.19,-.43,.064,.17,.24,bark,.43)
   oval(turn+k*.07,h+.023,-.194,.04,.04,.04,glass)
  }
  box(turn,h-.021,-.133,.048,.039,.11,brass)
 }
 function machine(q,t){
  const {x,z,a,stride,action,distance,r}=q
  const y=ground(x,z)
  frame(x,y,z,a)
  const gait=distance*PI/.66
  const work=q.task===2
  const h=1.27+q.lift+.035*cos(gait*2)*stride-.24*action+.012*sin(t*2.6)
  for(const side of [-1,1])for(const end of [-1,1]){
   // Opposite feet swing together. Solve each knee against the height of
   // its own boot, keeping the lower link clear of the other leg.
   const phase=gait+(side===end?0:PI)
   const fx=side*.57,fz=end*.64+.305*cos(phase)*stride
   const fy=ground(x+fx*cos(a)+fz*sin(a),z+fz*cos(a)-fx*sin(a))-y+.095+.23*max(0,-sin(phase))*stride
   const hip=end*.54,top=h-.035,dy=top-fy,dz=fz-hip
   const span=hypot(dy,dz),offset=end*sqrt(max(.005,.71**2-span**2/4))/span
   const knee=(hip+fz)/2+dy*offset,ky=(top+fy)/2+dz*offset
   link(fx,top,hip,fx,ky,knee,.19,r.paint)
   link(fx,ky,knee,fx,fy,fz,.127,graphite)
   oval(fx,top,hip,.35,.43,.42,graphite)
   oval(fx+side*.133,top,hip,.115,.27,.27,enamel)
   oval(fx,ky,knee,.26,.246,.246,rubber)
   oval(fx+side*.1,ky,knee,.075,.145,.145,brass)
   box(fx,fy,fz,.253,.163,.347,rubber)
   box(fx,fy+.076,fz,.217,.106,.285,enamel)
  }
  // Rounded weatherproof panniers, rubber seals and reflective stripes.
  box(0,h,-.04,.96,.51,1.55,rubber)
  oval(0,h+.24,-.07,1.13,.68,1.83,r.paint)
  for(const k of [-1,1]){
   if(r.moss){
    for(let i=0;i<5;i++){
     const z=.49-i*.153
     oval(k*.5,h+.413+.02*sin(i*3+k),z,.28,.17,.29,i%2?0x718935:0x91a842)
     oval(k*.603,h+.365,z,.106,.14+.13*cos(i+k)**2,.108,i%2?0xa8bb4d:0x557333)
    }
   }
   box(k*.49,h+.24,-.11,.17,.3,1.29,r.paint)
   box(k*.59,h+.27,-.1,.045,.074,1.19,enamel)
   box(k*.37,h+.5,-.32,.07,.09,.92,graphite)
   box(k*.4,h+.14,-.812,.12,.21,.068,brass)
   for(let i=0;i<3;i++)box(k*.59,h+.165,-.52+i*.111,.049,.074,.046,glass)
  }
  if(r.nest)nest(h+.56,t)
  else{
   box(0,h+.55,-.31,.61,.23,.73,graphite)
   for(let i=-1;i<=1;i++)box(i*.177,h+.68,-.31,.11,.043,.61,0x719899)
  }
  const look=.075*sin(t*1.7)+action*(work?.37:0)
  const head=h+.33+.045*sin(t*2)-action*(work?.37:.14)
  link(0,h,.58,look,head,.99,.31,graphite)
  // Swivel the visor, eyes and shell together towards the animal.
  frame(x+look*cos(a)+.965*sin(a),y,z+.965*cos(a)-look*sin(a),a+(work?.89*action:0))
  oval(0,head,0,.98,.75,.88,enamel)
  oval(0,head,.226,.84,.592,.533,glass)
  const blink=t%5.9<.14?.022:.155
  for(const k of [-1,1]){
   glow(k*.161,head-.061*action,.469,.091,blink,.052,0x9ffbe1)
   oval(k*.456,head,-.012,.13,.284,.29,r.paint)
  }
  box(0,head+.277,.171,.746,.068,.47,r.paint,.08)
  frame(x,y,z,a)
  glow(-.38,h+.55,.27,.093,.095,.093,q.idle?0xffc463:0x9ffbe1)
  if(q.idle&&!work){
   const pull=q.task===1&&!q.cycle
   const reach=ease(q.elapsed/2.5)*ease((5.8-q.elapsed)/2.25)
   const low=h-.12-(h-.23)*reach
   link(0,h-.12,.68,0,low,1.35,.084,graphite)
   if(pull){
    for(const k of [-1,1])link(0,low,1.35,k*.109,low-.085,1.35,.051,brass)
   }else{
    box(0,low,1.35,.145,.2,.15,brass)
    box(0,low-.139,1.35,.053,.103,.055,graphite)
   }
  }
 }
 function fieldwork(q,t){
  const {site,r,cycle,task,elapsed}=q
  const stop=j=>pointOnTrail(r,site,((j-r.first+3)%3)*2*PI/3)
  // The weed is pulled only once per outing. Later visits inspect the roots.
  const plant=stop(1),x=plant.x+1.35*sin(plant.a),z=plant.z+1.35*cos(plant.a)
  const pulled=cycle>0||((task-r.first+3)%3)>(1-r.first+3)%3||task===1&&elapsed>5.65
  if(!pulled){
   const lift=task===1?ease((elapsed-3.5)/2.15):0
   frame(x,ground(x,z)+lift*.8,z,plant.a)
   for(let i=-1;i<=1;i++){
    const size=.51+.13*cos(i*2)
    link(i*.024,0,0,i*.142,size,0,.027,0x477637)
    oval(i*.139,size,0,.148,.158,.149,0xe677a2)
    oval(i*.119,.242,0,.32,.096,.102,0x63933e,0,i*.7,i*.6)
   }
   if(lift>0)oval(0,-.035,0,.15,.19,.12,bark)
  }
  const target=stop(2),a=target.a
  const dx=target.x+2.02*cos(a)+1.51*sin(a),dz=target.z+1.51*cos(a)-2.02*sin(a)
  frame(dx,ground(dx,dz),dz,a+.22)
  const check=task===2?q.action:0
  const y=.61+.012*sin(t*3)
  oval(0,y,0,.9,.51,.42,fur)
  oval(-.36,y+.21+.07*check,.06,.257,.53,.239,fur,0,0,.44)
  const head=y+.48+.07*check
  oval(-.52,head,.08,.34,.249,.25,fur)
  oval(-.67,head-.044,.08,.152,.135,.166,enamel)
  oval(-.75,head-.014,.08,.074,.064,.09,rubber)
  oval(.43,y+.126,0,.18,.24,.13,enamel,0,0,-.71)
  for(const k of [-1,1]){
   oval(-.48,head+.145,.078+k*.104,.098,.196,.081,fur,k*(.6+.23*sin(t*3)))
   oval(-.569,head+.03,.08+k*.109,.056,.062,.046,glass)
   for(const e of [-1,1]){
    const u=k*.267,v=e*.12
    box(u,.297,v,.078,.59,.078,bark)
    box(u,.041,v,.102,.082,.094,rubber)
    if(k===-1&&e===1)box(u,.217,v,.109,.153,.103,enamel)
   }
   for(let i=-1;i<=1;i++)oval(i*.121,y+.108,.182*k,.055,.06,.044,enamel)
  }
 }
 return {hide(){group.visible=false},draw(q,t){
  group.visible=true
  group.position.set(q.site.x,ground(q.site.x,q.site.z),q.site.z)
  for(const m of group.children)m.count=0
  // Move the origin only once. Instance transforms stay in local metres.
  machine(q,t);fieldwork(q,t)
  for(const m of group.children){
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 },dispose(){for(const m of group.children)m.dispose()}}
}

import {drawBunker} from './chanceBunker.js'
import {span} from './spruceSpan.js'
import {furnish,landscape} from './chanceScenery.js'
import * as T from './three.js'
import {lastChance,buildings,bunker,inTown} from './lastChance.js'
import {hash} from './longwater.js'

const {PI,abs}=Math
const dark=0x48382d,iron=0x493d38,beam=0x74513b,wood=0x987858,rust=0x874932
// Each structure belongs to one terrain tile. The forest renderer batches
// timbers, masonry and vegetation with its own instances and releases signs.
export function drawLastChance({group,put,cube,stone,cone,winter,height},x,z,size){
 if(!inTown(x+size/2,z+size/2,size/2))return
 const X=lastChance.x,Z=lastChance.z
 let Y=height(X,Z)
 const owns=(u,v)=>u>=x&&u<x+size&&v>=z&&v<z+size
 const near=size<=256
 const snow=winter?0xe4edee:0x475344
 const box=(u,h,v,w,d,l,color,rx=0,ry=0,rz=0)=>put(cube,color,u,Y+h,v,w,d,l,rx,ry,rz)
 function paint(label,u,h,v,w,d,yaw=0,stencil=false){
  if(!near||!label)return
  const c=document.createElement('canvas');c.width=768;c.height=128
  const g=c.getContext('2d')
  g.fillStyle=stencil?'#333e35':'#473e32';g.fillRect(0,0,768,128)
  g.fillStyle=g.strokeStyle='#e2c38c';g.lineWidth=4;g.strokeRect(7,7,754,114)
  g.textAlign='center';g.font=stencil?'bold 95px monospace':'bold 81px Georgia,serif';g.fillText(label,384,92,710)
  for(let j=0;j<1700;j++){
   g.fillStyle=j%2?'#221b1455':'#d9bc8540'
   g.fillRect(hash(j,2)*768,hash(j,5)*128,hash(j,7)*35,hash(j,6)*3)
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:tex}))
  sign.position.set(u,Y+h,v);sign.rotation.y=yaw;sign.userData.sign=true;group.add(sign)
 }
 // A worn wagon track, scattered sleepers, and a derelict tramway to the mill.
 for(let m=-12;m<=420;m+=4){
  const v=Z-m
  if(!owns(X,v))continue
  const r=hash(m,11)
  for(const i of [-1,1]){
   box(X+i*1.03,.008,v,.8+r*.34,.04,4,winter?0xc4cecc:r>.6?0x967c57:0x806c51)
   if(m>=300)box(X+i*.68,.16,v,.09,.11,4,rust)
   if(!near)continue
   if(m<156)for(let j=0;j<8;j++){
    const a=hash(m+i,j)
    if(a<.14)continue
    box(X+i*5.68,.085,v+j*.5-1.75,2.58,.17,.47,winter?0xc9d4d1:a>.5?wood:0x826447,0,(a-.5)*.1,(r-.5)*.09)
   }
   for(let j=0;j<5;j++){
    const a=hash(m+j,i),u=X+i*(2.3+a*2),t=v+hash(m,j)*4-2
    put(stone,winter?0xf1f5f5:0x6a6754,u,Y,t,.14+r*.24,.08+a*.12,.22)
    if(!winter&&r>.42){
     for(const k of [-1,1])put(cone,0x788644,u+.09*k,Y+.22,t,.08,.66,.09,0,0,k*.4)
     if(a>.7)put(cone,0xc36f96,u,Y+.51,t,.06,.41,.06)
    }
   }
  }
  if(m>=300)for(let j=0;j<4;j++)if(hash(m,j)>.16)box(X,.045,v+j-1.5,2.2,.13,.23,beam,0,(r-.5)*.08)
  if(m%32===0&&m<356){
   const u=X+4.45
   box(u,2.98,v,.24,6.45,.24,beam,0,0,r*.14)
   box(u-r*.36,5.5,v,2.1,.16,.16,dark,0,0,r*.14)
   for(const i of [-1,1])box(u-r*.36+i*.72,5.69,v,.15,.29,.15,0x71908a)
  }
 }
 if(owns(X,Z)){
  for(const i of [-1,1]){
   box(X+i*3.53,2.4,Z-8,.41,5,.41,beam,0,0,.025*i)
   box(X+i*3.01,3.54,Z-8,.22,1.85,.22,wood,0,0,i*.79)
  }
  box(X,4.36,Z-8,8.3,1.27,.36,beam)
  box(X,5.05,Z-8,8.6,.19,.69,snow)
  paint('L A S T   C H A N C E',X,4.36,Z-7.74,7.94,1.16)
 }
 const rock=(x,y,z,w,h,d,c)=>put(stone,c,x,Y+y,z,w,h,d)
 const fir=(x,y,z,w,h,d,c)=>put(cone,c,x,Y+y,z,w,h,d,0,PI/4)
 Y=0
 if(z<=Z-458&&z+size>Z-560)span({owns,box,rock,fir,near,winter,paint})
 landscape({box,rock,fir,paint,owns,winter,near,minM:Z-z-size,maxM:Z-z,setLevel:h=>{Y=h}})
 for(const b of buildings){
  const {x:u,z:v,w,side:s,floors,sign,color}=b
  if(!owns(u,v))continue
  Y=height(u,v)
  if(b===bunker){drawBunker({b,box,rock,paint,winter,near});continue}
  const face=u-s*4,H=floors*3.44
  box(u,.08,v,8,.35,w,winter&&!floors?snow:dark)
  if(winter&&(!floors||b.m===-68||b.m===321))for(let j=0;j<9;j++)rock(u+s*2,.29,v-w*.32+j*w*.08,1.2,.41,.85,snow)
  if(!floors){
   // Exposed sill, fallen rafters and the chimney that outlasted the cabin.
   box(u+s*2,2.15,v+2,1.1,4.5,1.2,0x705449)
   for(let j=0;j<12;j++){
    const r=hash(v,j)
    box(u+2.4-r*5,.4+r*.36,v+(hash(j,v)-.5)*w,4,.22,.45,j%3?beam:snow,r*.32,r*2,r*.38)
   }
   continue
  }
  // The street door is open. Retain the upper floors as a weathertight shell.
  if(floors>1)box(u,H/2+1.72,v,8,H-3.44,w,color)
  box(u+s*4,1.73,v,.19,3.5,w,color)
  for(const k of [-1,1]){
   box(u,1.73,v+k*w/2,8,3.5,.17,color)
   box(face,1.73,v+k*(w+1.95)/4,.19,3.5,(w-1.95)/2,color)
  }
  box(face,3.09,v,.22,.8,2.01,color)
  if(b.m!==-68&&b.m!==321)box(u,3.47,v,8,.17,w,dark)
  if(near)furnish({b,box,paint,rock,fir,winter})
  // Roof ridges follow the road. A few sheds have lost the back slope.
  const rise=sign==='STAMP MILL'?2.6:sign==='SCHOOL'?1.64:.8+hash(v,51)*.97
  const roof=winter?snow:hash(v,12)<.28?0x754535:0x394742
  for(const i of [-1,1]){
   if(i===s&&(hash(v,15)<.21||b.m===-68||b.m===321))continue
   box(u+i*2.16,H+rise*.46,v,Math.hypot(4.6,rise),.23,w+.75,roof,0,0,-i*Math.atan(rise/4.32))
  }
  if(b.m!==-68&&b.m!==321)for(let j=0;j<7;j++)box(u,H+(j+.5)*rise/7,v,8*(1-j/7),rise/7,w,j%3?color:beam)
  box(face,H+.2,v,.27,1.66,w+.22,color)
  box(face,H+1.05,v,.57,.2,w+.55,snow)
  box(u+s*2,H+1,v+w*.32,.76,2.6,.81,0x695047)
  if(sign==='SCHOOL'){
   box(u,5.44,v,2,2,2,wood)
   box(u-s*1.02,5.58,v,.05,1.22,1.44,dark)
   put(cone,snow,u,Y+7.25,v,2,1.9,2,0,PI/4)
  }
  if(!near)continue
  // Clapboards change tone with age. Some of the old false fronts have
  // slipped, leaving black gaps between the painted boards.
  for(let j=0;j<H/.32;j++){
   const r=hash(v,j)
   if(j>=9)box(face-s*.12,j*.32+.16,v,.12,.303,w,r<.08?beam:color)
   box(u,j*.32+.16,v+w/2,8.02,.29,.11,r<.17?wood:r>.84?beam:color)
  }
  for(const k of [-1,1]){
   box(face-s*.1,H/2,v+k*(w/2-.09),.3,H,.22,wood)
   box(u,H/2,v+k*(w/2+.07),.2,H,.17,dark)
   for(let level=0;level<floors;level++){
    const y=level*3.44+1.97,t=v+k*w*.29
    box(face-s*.16,y,t,.15,1.88,2.16,wood)
    box(face-s*.26,y,t,.09,1.62,1.91,0x162528)
    box(face-s*.31,y,t,.09,1.67,.09,beam)
    box(face-s*.31,y,t,.09,.09,1.96,beam)
    if(hash(v+k,level)>.32)box(face-s*.4,y,t,.11,.23,2.56,wood,k*.46)
    box(u+k*2,y,v+w/2+.13,1.56,1.65,.12,0x242928)
    box(u+k*2,y,v+w/2+.26,2.15,.24,.11,wood,0,0,k*.46)
   }
  }
  // Saplings in the gaps between shops and moss along the eaves.
  for(let j=0;j<12;j++){
   const a=hash(v,j),b=hash(j,v)
   if(a>.41)put(stone,winter?0xd4dfdd:0x546336,u+3.92-a*8,Y+.39*b,v+w/2+.24,.93,.72*b+.27,.85)
   if(b>.56)put(stone,winter?0xe0e7e9:0x546636,face-s*.18,Y+H+.99,v+(a-.5)*w,.42,.28,.82)
  }
  if(hash(v,24)>.35)for(let j=0;j<3;j++){
   const h=hash(v,43)*3.2+1
   put(cone,winter?0xafc7c1:0x284e3e,face,Y+h*(.52+j*.17),v+w/2+1,h*(.33-j*.064),h*.77,h*(.33-j*.064))
  }
  for(const k of [-1,1])box(face-s*.12,1.4,v+k,.28,2.8,.17,wood)
  box(face-s*.16,2.74,v,.27,.21,2.21,wood)
  if(b.m===-68||b.m===321||b.m===180){
   const dx=u+s*2.16
   box(dx,6,v-2,.83,13,.84,beam)
   for(let j=0;j<5;j++)fir(dx,7+j*1.36,v-2,5-j*.71,5.77,5-j*.71,winter?0xd1dedd:0x25503a)
   for(let j=0;j<6;j++)box(dx-s*1.45,.38,v-2+.41*j,3.72,.22,.24,beam,0,j*.29,.07)
  }
  if(sign){
   box(face-s*.2,H+.36,v,.25,1.12,w*.86,dark)
   paint(sign,face-s*.35,H+.36,v,w*.84,1.07,-s*PI/2)
  }
  if(floors===2||sign==='STAMP MILL'){
   for(const j of [-1,-.5,.5,1])box(face-s*2.22,1.62,v+j*w*.47,.2,3.54,.2,dark,j*.065)
   box(face-s*1.16,3.32,v,2.66,.25,w,snow,0,0,s*.13)
  }
 }
 Y=height(X,Z)
 const end=Z-400
 if(owns(X,end)){
  // No. 2. Cross-braced timber bents behind the stranded ore car.
  for(const i of [-1,1])for(const j of [-1,1]){
   box(X+3*i,7,end-9+2.4*j,.58,15,.58,beam,0,0,i*.119)
   for(const h of [3.6,10.3]){
    box(X,h,end-9+2.4*j,.3,9,.32,wood,0,0,i*.78)
    box(X+3*i,h,end-9,.28,8,.27,dark,j*.63)
   }
  }
  for(const h of [7,14])box(X,h,end-9,7.3,.55,6,beam)
  box(X,15.2,end-9,5,2.3,5,rust)
  box(X,16.5,end-9,6,.34,6,snow)
  box(X,1.03,end-3,1.84,1.28,2.46,rust)
  box(X,1.71,end-3,2,.16,2.6,iron)
  for(const i of [-1,1]){
   box(X+i*.74,1.05,end-1.74,.12,1.19,.09,iron)
   for(const h of [.68,1.4])put(stone,0x867165,X+i*.74,Y+h,end-1.68,.041,.041,.04)
  }
  box(X+.38,1.29,end-1.71,.32,.45,.035,0xcfa45a,0,0,.22)
  box(X+.43,1.56,end-1.7,.03,.25,.04,dark,0,0,.22)
  for(const i of [-1,1])for(const j of [-1,1])put(stone,iron,X+i*.68,Y+.47,end-3+j*.77,.18,.34,.34)
  paint('No. 2',X,15.15,end-6.47,3.9,1.38)
 }
}

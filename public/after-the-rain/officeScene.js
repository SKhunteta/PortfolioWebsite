import {desks,ellisOffice,officeWalls} from './workplaces.js'

const trim=0x233d47,oak=0xc8935d,paper=0xe7dbc1
// Align the raised floors with the existing 3.18 m apartment storeys.
export function officeRoom(w,d,{box,flat,wood},level=0){
 const y=level?4.2+(level-1)*3.18:.06,h=level?3.18:4
 const put=(x,b,z,W,H,D,col,m=9,t=0)=>box(x,y+b,z,W,H,D,col,m,t)
 flat(0,y,0,w,d,0x947660,9,wood,4,4)
 put(0,h-.08,0,w,.16,d,0xc4b597)
 put(0,h/2,-d/2+.1,w,h,.2,0x386063)
 for(const k of [-1,1]){
  put(k*(w/2-.09),h/2,0,.18,h,d,0xc28758,9,wood)
  put(k*w*.26,h-.21,0,.18,.08,d*.73,0xffecc7,1)
 }
 if(level){
  put(0,.26,d/2,w,.52,.16,trim)
  for(let i=-2;i<=2;i++)put(i*w/5,1.79,d/2,.085,2.7,.14,trim)
 }
 // Higher floors keep the same seats and sight lines without repeating
 // hundreds of small book, leaf and keyboard meshes up a 24-storey tower.
 if(level>2){
  for(const {u,v,side} of desks(w,d)){
   put(u-side*.72,.72,v,.84,.09,1.79,oak)
   put(u-side*.72,1.08,v,.07,.62,.8,trim)
   put(u,.45,v,.56,.1,.56,trim)
  }
  return
 }
 for(const k of [-1,1]){
  put(k*w*.18,.62,-d/2+.42,w*.18,1.24,.5,trim)
  for(let i=-4;i<=4;i++)put(k*w*.18+i*w*.017,1.43,-d/2+.42,w*.014,.38,.32,[oak,paper,0x789e90][(i+4)%3])
 }
 // Break up long sightlines down the aisle with a wool runner,
 // wall storage and potted evergreens outside the chair clearances.
 const rug=level?0x355763:w<10?0x974a39:0x436969
 flat(0,y+.008,0,w*.23,d*.89,rug,9)
 for(const k of [-1,1]){
  flat(k*w*.103,y+.012,0,.035,d*.86,0xd7bd89,9)
  for(const j of [-1,1]){
   const x=k*(w/2-.51),z=j*(d*.16)
   put(x,.32,z,.49,.64,.49,0xab603b)
   put(x,.61,z,.54,.12,.54,0xd28654)
   for(let n=0;n<7;n++){
    const h=.66+.38*Math.sin(5*n)
    put(x+.18*Math.cos(n),.65+h/2,z+.18*Math.sin(n),.14,h,.15,n%2?0x427252:0x639051)
   }
  }
  const edge=k*(w/2-.28)
  put(edge,1.61,0,.25,2.72,d*.22,trim)
  for(let j=0;j<4;j++){
   put(edge,.47+j*.66,0,.4,.085,d*.22,oak)
   for(let n=-4;n<=4;n++)put(edge-k*.06,.71+j*.66,n*d*.021,.23,.37+(n%2)*.11,d*.017,[0xb45736,0x628c8a,0xecc790,0xf2dacf][(n+4+j)%4])
  }
 }
 // Pinboard with district plans and pinned notes.
 put(0,1.95,-d/2+.23,w*.34,1.36,.07,0xcca66e)
 for(let j=-1;j<=1;j++){
  put(j*w*.099,1.97,-d/2+.28,w*.089,.98,.02,paper)
  for(let k=0;k<4;k++)put(j*w*.099,2.27-k*.19,-d/2+.3,w*(.05+.013*((k+j+1)%3)),.07,.02,k===2?0xc57553:0x4c807e)
 }
 for(const {u,v,side:s} of desks(w,d)){
  const x=u-.72*s
  put(x,.72,v,.84,.09,1.79,oak,9,wood)
  for(const k of [-1,1])put(x,.34,v+k*.76,.68,.68,.06,trim)
  put(x,.91,v,.08,.36,.08,trim)
  put(x,1.15,v,.074,.49,.8,trim)
  put(x+s*.041,1.15,v,.014,.43,.74,0x225373)
  for(let j=0;j<5;j++)put(x+s*.05,1.3-j*.066,v,.01,.034,.31+.073*(j%4),j===0?0xf4ab6e:0x96dced,1)
  put(u-.43*s,.78,v,.16,.026,.45,trim)
  put(x,.86,v+.62,.14,.18,.14,0xf0ddbc)
  put(x,.954,v+.62,.103,.008,.1,0x583826)
  put(u,.45,v,.56,.1,.56,trim)
  put(u+.26*s,.79,v,.085,.67,.55,0x426771)
  put(u,.23,v,.08,.45,.08,trim)
  put(u,.05,v,.5,.07,.5,trim)
 }
}

export function portOffice(api){
 const {box,wall,facade,sign,block,landmark,win,end}=api
 const r=ellisOffice,{x,z,w,d,angle}=r
 landmark(r.name,x+d/2+1,z)
 facade(x,z,angle,()=>{
  officeRoom(w,d,api)
  box(0,5.69,0,w,3.4,d,0x44635f)
  box(0,7.5,0,w+.48,.28,d+.48,trim)
  for(const k of [-1,1]){
   box(k*w/3,.22,d/2,w/3,.44,.12,trim)
   for(const u of [w/6,w/2])box(k*u,1.82,d/2,.13,3.64,.16,trim)
   wall(k*1.8,5.73,d/2+.04,3.23,2.34,0xffffff,2,win[1],.25,.124)
   box(k*1.8,5.73,d/2+.07,.09,2.36,.11,trim)
  }
  box(0,3.22,d/2+.4,w+.36,.17,1.32,trim)
  sign(0,3.94,d/2+.25,w,.81,'ELLIS   /   PORT OFFICE','#173e41','#ffdfa0',true)
 })
 for(const b of officeWalls(r))block(...b)
 end()
}

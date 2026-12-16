import {active,frontage,groundCount,signs} from './premises.js'
import {lotFrame} from './plots.js'
import {siteX,siteZ} from './quay.js'
import {walkLegs,walkBody,hoodProgress} from './streetlife.js'

const {PI,sin,cos,hypot,atan2,min}=Math
const covers=[0x943d34,0x28605a,0xe3ad4c,0x364b69,0xf5d5a2]
export const spruce={x:-25,z:-14,w:13,d:10,angle:-PI/2,sx:1,sz:1}

// A publishing office can share the Books sign, but isn't a retail shop.
export function bookseller(p,town){
 if(!frontage(p,town))return null
 const count=groundCount(p)
 const tenant=p.tenants?.find((b,i)=>i<count&&active(b)&&(b.k===1||b.k===24))
 return tenant||(p.shop===1&&!signs(p).length?p:null)
}

// Bake the same origin and scale as the facade. Only quarter turns are legal.
export function bookRoom(p,coord){
 if(coord)return {x:siteX(coord,p),z:siteZ(coord,p),angle:coord.angle,w:p.w,d:p.d,sx:1,sz:1,y:.065}
 const {width:w,depth:d,center,scaleX:sx,scaleZ:sz}=lotFrame(p),angle=p.r*PI/2
 return {x:p.x-center*sz*sin(angle),z:p.z-center*sz*cos(angle),angle,w,d,sx,sz,y:.139}
}
export function bookWalls({x,z,angle,w,d,sx,sz},walls=bookFixtures(w,d)){
 const c=cos(angle),s=sin(angle),a=Math.abs(c),b=Math.abs(s)
 for(const k of [-1,1])walls.push([k*w/2,0,.38,d/2],[k*w/3,d/2,w/6,.22])
 return walls.map(([u,v,h,l])=>[x+u*sx*c+v*sz*s,z+v*sz*c-u*sx*s,
  h*sx*a+l*sz*b,l*sz*a+h*sx*b])
}
export function inBookRoom({x,z,angle,w,d,sx,sz},pos){
 const u=pos.x-x,v=pos.z-z,c=cos(angle),s=sin(angle)
 return Math.abs(u*c-v*s)<w*sx/2&&Math.abs(v*c+u*s)<d*sz/2
}

// Two low tables leave a clear path from the door to the till.
function displayTables(w,d,box,wood){
 for(const side of [-1,1]){
  const x=side*w*.21,z=d/2-2
  box(x,.48,z,w*.21,.84,.75,0x80452a,9,wood)
  box(x,.91,z,w*.23,.09,.84,0xd3985c,9,wood)
  for(let j=-3;j<=3;j++){
   const u=x+j*w*.031,h=.075*(2+(j+4)%3)
   box(u,.955+h/2,z,.32,h,.44,0xffeaca,9)
   box(u,.96+h,z,.35,.024,.46,covers[(j+5+side)%5],9)
   box(u,.955+h/2,z+.23,.35,h,.025,covers[(j+5+side)%5],9)
  }
 }
}

export function openBook({quad,end}){
 // Spine sits just inside the walker's right hand.
 for(const k of [-1,1]){
  quad([0,0,0],[k*.19,.052,0],[k*.19,.18,.2],[0,.128,.2],0x8c352b,9)
  quad([0,.009,0],[k*.18,.058,0],[k*.18,.18,.19],[0,.131,.19],0xffebc7,9)
 }
 return end(0,0,0,0,false)
}

const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u*u*(3-2*u)
// Each stop gives local x, z, the direction to face, and seconds to linger.
// Turn in place at either end of a pause. Stride follows distance travelled.
export function browse(stops,time,speed,sx=1,sz=1){
 let period=0
 for(const [i,[x,z,,wait]] of stops.entries()){
  const [u,v]=stops[(i+1)%stops.length]
  period+=wait+hypot((u-x)*sx,(v-z)*sz)/speed
 }
 time%=period
 for(const [i,[x,z,facing,wait]] of stops.entries()){
  const [u,v]=stops[(i+1)%stops.length],angle=atan2((u-x)*sx,(v-z)*sz)
  if(time<wait){
   const [a,b]=stops[(i+stops.length-1)%stops.length]
   const look=facing+.09*sin(time*1.7+i)
   const heading=time<.6?turn(atan2((x-a)*sx,(z-b)*sz),look,time/.6):turn(look,angle,1-min(1,(wait-time)/.6))
   return {x,z,heading,phase:0,walking:false}
  }
  time-=wait
  const length=hypot((u-x)*sx,(v-z)*sz),distance=time*speed
  if(distance<length)return {x:x+(u-x)*distance/length,z:z+(v-z)*distance/length,heading:angle,phase:distance*5,walking:true}
  time-=length/speed
 }
}

// Independent aisles keep browsers apart even in the smallest 11 × 10 shop.
const layouts=new Map()
export function shopRoutes(w,d){
 const key=w+'x'+d
 if(layouts.has(key))return layouts.get(key)
 const front=d/2,back=1.94-front
 const routes=[]
 for(const k of [-1,1]){
  const side=k*(w/2-1.19),table=k*w*.21
  routes.push([[side,front-2,-k*PI/2,k<0?4:6],[side,0,k*PI/2,3],
   [side,back,PI,3],[table,back,PI,5],[side,back,PI,1.3]])
  // One customer comes from the pavement, browses and returns through the door.
  routes.push(k<0?[
   [w*.18,front+2.5,PI,2],[0,front+2.5,PI,1.3],[0,front-3.2,PI,1.2],
   [-w*.15,front-3.2,-.45,5],[-w*.08,.4,PI,3],[0,.4,0,1.3],[0,front+2.5,PI/2,1.3]
  ]:[[w*.15,front-3.2,.45,3],[w*.08,.4,PI,4]])
 }
 // Bookseller stays on the far side of the counter.
 routes.push([[-w*.19,-2.21,0,4],[w*.19,-2.21,0,6]])
 layouts.set(key,routes)
 return routes
}

const millRoutes=[
 [[-3.3,-8.1,PI,5],[-.8,-8.1,PI,3],[-2.9,-2,-PI/2,3]],
 [[3,12.6,PI,2],[0,12.6,PI,1.3],[0,-3,PI/2,3],[0,-8,PI,6],[0,12.6,PI/2,1.3]]
]
export function bookshopActors({x,z,angle,w,d,sx=1,sz=1,y:floor},id,t,minute,pos,actors,push,mill=false){
 if(minute<480||minute>=1320||hypot(pos.x-x,pos.z-z,pos.y-1)>34)return
 const routes=mill?millRoutes:shopRoutes(w,d),c=cos(angle),s=sin(angle)
 routes.forEach((route,i)=>{
  if(i===3&&(minute<630||minute>=1200))return
  const p=actors.people[(id*7+i*5)%actors.people.length]
  const q=browse(route,t+id*2.1+i*7.3,.77+(i*3%5)*.083,sx,sz)
  const X=x+q.x*sx*c+q.z*sz*s,Z=z+q.z*sz*c-q.x*sx*s,a=angle+q.heading
  const distance=hypot(X-pos.x,Z-pos.z,pos.y-1)
  if(distance<.9)return
  const close=distance<21,y=floor??(mill?.035:.065),lift=.023*Math.abs(sin(q.phase))
  walkBody(p,close,push,X,y+lift,Z,a,hoodProgress(((mill?10:d/2)-q.z)*sz))
  walkLegs(p,close,push,X,y,Z,a,q.phase,q.walking)
  const reading=i===0||i===3||i===1&&!q.walking&&q.z<(mill?0:d/2-1)
  if(close&&reading)push(actors.book,X+.13*cos(a)+.25*sin(a),y+p.grip+lift,Z+.25*cos(a)-.13*sin(a),a)
 })
}

// Common fittings in front of the rear shelves, including the low sales desk.
export function bookCounter(w,d,box,wood){
 displayTables(w,d,box,wood)
 for(const k of [-1,1]){
  const x=k*(w/2-.43)
  box(x,1.29,0,.17,2.54,2.38,0x63361f,9)
  for(let row=0;row<5;row++){
   box(x,.42+row*.44,0,.43,.05,2.4,0xd3985c,9)
   for(let i=-6;i<=6;i++){
    const h=.23+(i+row+6)%4*.045
    box(x-k*.11,.445+row*.44+h/2,i*.17,.19,h,.15,covers[(6+i+row*2)%5],9)
   }
  }
 }
 box(0,.56,-1,w*.58,1.12,1.1,0xb3743d,9,wood)
 box(0,1.15,-1,w*.6,.1,1.24,0x513628)
 box(w*.17,1.39,-1,.53,.38,.19,0x343239,9)
 box(w*.17,1.39,-.89,.45,.29,.04,0xffdb9e,9)
 for(let i=-3;i<=1;i++)for(let j=0;j<3+(i+3)%3;j++)
  box(i*.49,1.24+j*.08,-.88,.38,.074,.5,covers[(j+i+4)%5],9)
}

// The counter and displays face along the local +Z axis.
export function bookFixtures(w,d){
 const fixtures=[[0,-1,w*.3,.62],[0,-d/2+.6,w/2,.55]]
 for(const k of [-1,1])fixtures.push([k*w*.21,d/2-2,w*.115,.42],[k*(w/2-.43),0,.22,1.2])
 return fixtures
}

export function spruceRoom({box,wood,flat,pole}){
 const {w,d}=spruce
 flat(0,.062,0,w,d,0xbc8a65,9,wood,3,3)
 box(0,1.56,-4.88,w,3.12,.24,0x70412e,9,wood)
 for(const k of [-1,1]){
  box(k*6.36,1.56,0,.28,3.12,d,0xb57654,9,wood)
  pole(k*2.7,2.84,1,.07,.6,0x362923)
  pole(k*2.7,2.54,1,.72,.16,0xffdfab,1)
 }
 for(let j=0;j<5;j++){
  box(0,.4+j*.45,-4.28,12,.06,.72,0xc68a53,9)
  for(let i=-26;i<=26;i++){
   const h=.22+((i+27)*7+j)%5*.04
   box(i*.22,.43+j*.45+h/2,-4.23,.2,h,.38,covers[(i+30+3*j)%5],9)
  }
 }
 bookCounter(w,d,box,wood)
}

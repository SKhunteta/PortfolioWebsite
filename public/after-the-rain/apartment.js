import {display} from './lanternScene.js'
import {packagedFood,regionalFood} from './regionalFood.js'
import {paletteFor,furnish} from './furnish.js'
import {styleFor} from './home.js'
import {envelope,apartmentBays} from './apartmentEntry.js'
import {catAt} from './cats.js'
import {corner} from './architecture.js'
// Position the furnished room at the selected frontage in site-local metres.
// Design previews default to the corner. Windows look onto the live scene.
const {min,max,sin,cos}=Math
export function apartment(p,site,floor,side,town=0,unit=null,home=styleFor(floor*7+side)){
 const layered=!!p.plan?.layers
 // The room is a furnished cutaway. Anchor its window on the selected pane
 // rather than the projection of the tallest bay in the column.
 // The preview and its household record must refer to the same bay.
 if(layered&&!unit)unit=apartmentBays(p,site,floor,side).find(b=>b.cat)
 let {w,d,a,x,z}=envelope(p,site,layered?0:side)
 if(unit?.pane){
  const pane=unit.pane
  x+=cos(a)*pane.x+sin(a)*pane.z
  z+=cos(a)*pane.z-sin(a)*pane.x
  a+=pane.a
  if(side%2)[w,d]=[d,w]
 }
 const X=min(4,w/2),Z=min(4.3,d/2),c=cos(a),s=sin(a)
 const [right,front]=p.plan&&!layered?corner(p.plan,floor,side):[1,1]
 const u=unit?.pane?0:unit?unit.u*(1-2*X/w):w*(right-.5)-X
 const v=unit?.pane?-Z:unit?unit.v-Z:d*(front-.5)-Z
 x+=c*u+s*v;z+=c*v-s*u
 const y=4.2+(site?0:.074)+3.18*(floor-1)
 const blocks=[]
 const sill=p.style===3?.12:.46
 const cat=(!unit||unit.cat)&&catAt(site||p,floor,side,town,unit?.frontOnly)
 if(cat){
  // Smaller flats lack a clear lane between the furniture. Give those
  // cats the window seat too, clear of the curtain and the Window shortcut.
  if(X<3.85||Z<3.6)cat.perched=true
  if(cat.perched)Object.assign(cat,{u:-min(.88,X-1.42),v:Z-.49,y:sill+.13})
  else cat.y=.003
 }
 function world(u,v){return [x+c*u+s*v,z+c*v-s*u]}
 function step(pos,dx,dz){
  let u=c*(pos.x-x)-s*(pos.z-z),v=s*(pos.x-x)+c*(pos.z-z)
  const clear=(l,t)=>Math.abs(l)<X-.34&&Math.abs(t)<Z-.34&&!blocks.some(([i,j,r,b])=>Math.abs(l-i)<r+.21&&Math.abs(t-j)<b+.21)
  const U=u+c*dx-s*dz,V=v+s*dx+c*dz
  if(clear(U,v))u=U
  if(clear(u,V))v=V
  ;[pos.x,pos.z]=world(u,v)
 }
 const bays=max(2,Math.round(2*X*(p.bays||6)/w))
 // Stand in front of clear glass, avoiding the planter, curtains and perch.
 let windowU=X/(2*bays)
 if(unit){
  let best=Infinity
  for(let i=0;i<2*bays;i++){
   const target=X*((i+.5)/bays-1),gap=Math.abs(target-(unit.pane?0:unit.u-u))
   if(target<-X+.94||target>X-1.16||cat?.perched&&Math.abs(target-cat.u)<.7)continue
   if(gap<best){windowU=target;best=gap}
  }
 }
 const [fabric,accent,wool,timber,wall,linen]=paletteFor(home)
 const food=regionalFood[home.seed%regionalFood.length]
 function draw({facade,box,pole,ball,flat,end,wood,concrete,sign,keepsake}){
  const oak=0xe9d8be,slate=0x222b2c,cream=0xe9dfcb,brown=0x6c4029,brass=0xcc9353
  const B=(i,h,j,w,H,d,k,t=0,m=9)=>box(i,h+y,j,w,H,d,k,m,t,2.55)
  const O=(i,h,j,w,H,k,m=9)=>pole(i,h+y,j,w,H,k,m)
  const L=(i,h,j,w,H,d,k,r=0)=>ball(i,h+y,j,w,H,d,k,9,r)
  const solid=(i,j,w,d)=>blocks.push([i,j,w/2,d/2])
  blocks.length=0
  facade(x,z,a,()=>{
   flat(0,y,0,2*X,2*Z,[0xc7cbd0,0xf7ddb3,0x99806b,0xd8b996][home.palette%4],9,wood,X*.69,Z*.56)
   B(0,3,0,X*2,.14,Z*2,0xffe4c0)
   B(-X,1.5,0,.14,3,2*Z,wall,concrete)
   B(0,1.5,-Z,X*2,3,.16,wall,concrete)
   for(const j of [-1,1])B(0,.062,Z*j,2*X,.124,.24,brown)
   if(cat?.perched){
    const {u,v}=cat
    solid(u,v,.94,.68)
    for(const j of [-1,1])B(u+j*.34,sill/2,v,.065,sill,.57,brown)
    B(u,sill+.033,v,.94,.066,.68,oak,wood)
    B(u,sill+.098,v,.88,.064,.63,accent)
   }
   if(unit&&!unit.corner)B(X,1.5,0,.14,3,2*Z,wall,concrete)
   for(const axis of unit&&!unit.corner?[0]:[0,1]){
    const r=axis?Z:X,f=axis?X:Z
    const frame=(u,h,v,w,H,d,k,t=0)=>axis?B(v,h,u,d,H,w,k,t):B(u,h,v,w,H,d,k,t)
    frame(0,sill/2,f,2*r,sill,.22,0xad9681)
    frame(0,sill,f-.04,2*r,.065,.39,oak,wood)
    frame(0,2.83,f,2*r,.22,.3,0xb99c7c)
    for(const h of [sill+.05,2.69,2.27])frame(0,h,f,2*r,.056,.13,slate)
    const n=max(2,Math.round(2*r*(p.bays||6)/(axis?d:w)))
    for(let j=0;j<=n;j++){
     let u=(2*j/n-1)*r,b=2*r/n*[.32,.13,.19,.025][p.style]
     frame(u,1.55,f,b+.06,2.43,.14,slate)
     if(p.style!==3)frame(u,1.48,f-.08,b,2.88,.16,p.style===1?oak:cream,p.style===1?wood:concrete)
     if(j<n)frame(u+r/n,1.58,f,.042,2.27,.08,slate)
    }
    if(home.seed%3===0){
     for(let j=0;j<8;j++)frame(0,2.72-j*.076,f-.22,2*r,.054,.089,timber)
     frame(-r+.23,2.14,f-.25,.016,1.17,.017,brass)
    }else{
     for(const edge of home.seed%3===1?[-1]:[-1,1]){
      for(let j=0;j<9;j++)frame(edge*(r-.2-j*.067),1.47,f-.26+.024*(j%2),.075,2.86,.094,j%2?fabric:linen)
      frame(edge*(r-.48),1.22,f-.336,.63,.084,.045,accent)
     }
    }
   }
   // Galley, terrazzo worktop, brushed metal pulls, under-cabinet lighting.
   solid(-X+1.18,-Z+.36,2.36,.72)
   for(let k=0;k<4;k++){
    let i=-X+.4+k*.565
    B(i,.47,-Z+.38,.557,.81,.6,fabric)
    B(i,.79,-Z+.69,.24,.021,.034,brass)
    B(i,2.26,-Z+.27,.556,.98,.42,home.palette%2?linen:timber)
   }
   B(-X+1.25,.915,-Z+.4,2.34,.074,.68,cream,concrete)
   B(-X+1.25,1.757,-Z+.42,2.23,.025,.037,0xffcc86,0,1)
   B(-X+.75,.951,-Z+.4,.83,.02,.4,slate)
   O(-X+.73,1.1,-Z+.22,.045,.29,brass)
   B(-X+.73,1.24,-Z+.32,.045,.045,.24,brass)
   packagedFood(food,-X+1.4,y+.952,-Z+.4,{box,sign})
   if(!home.second)for(let j=1;j<3;j++)O(-X+1.53+j*.24,1.06,-Z+.4,.168,.22,[brown,cream,slate][j])
   // A family bunk, single or double. Keep the central entry clear.
   const bx=X-1.14,bw=home.people===1?1.21:1.65,bunk=home.kids>0
   solid(bx,-Z+1.2,bw,2.27)
   for(let i=0;i<=(bunk?1:0);i++){
    const h=i*1.27
    B(bx,h+.326,-Z+1.18,bw,.22,2.11,timber)
    B(bx,h+.518,-Z+1.18,bw-.06,.2,2.06,linen)
    B(bx,h+.63,-Z+1.47,bw-.01,.18,1.55,i?accent:wool)
    B(bx,h+.745,-Z+1.97,bw,.056,.47,fabric)
    for(const j of bw<1.4?[0]:[-1,1])L(bx+j*.38,h+.69,-Z+.44,.76,.21,.47,linen)
   }
   for(const j of [-1,1])for(const k of [-1,1])
    B(bx+j*(bw/2-.04),bunk?1.11:.124,-Z+1.18+k*1.01,.085,bunk?2.22:.248,.085,timber)
   if(bunk){
    B(bx,2.187,-Z+2.208,bw,.115,.06,timber)
    for(let j=0;j<7;j++)B(bx-.39,.19+j*.239,-Z+2.285,.47,.057,.087,timber)
    for(const j of [-1,1])B(bx-.39+j*.24,.89,-Z+2.285,.057,1.78,.087,timber)
   }else if(home.partition===0){
    solid(X-.87,-Z+2.56,1.74,.17)
    for(let j=0;j<15;j++)B(X-.13-j*.113,1.46,-Z+2.56,.061,2.91,.134,oak,wood)
   }else if(home.partition===1){
    solid(bx,-Z+2.47,bw,.32)
    B(bx,.5,-Z+2.47,bw,1,.32,fabric)
    B(bx,1.04,-Z+2.47,bw+.046,.08,.36,timber)
    for(let j=0;j<4;j++)B(bx+.092*j,1.22,-Z+2.47,.08,.28,.19,j%2?linen:accent)
   }
   if(X>3){
    B(.15,1.07,-Z+.102,.96,2.14,.088,slate)
    B(.15,1.045,-Z+.162,.87,2.09,.075,oak,wood)
    B(.45,1,-Z+.23,.135,.035,.062,brass)
   }
   if(keepsake)display({B,L,Z},keepsake)
   furnish(home,{X,Z,B,O,L,solid,corner:!unit||unit.corner})
  })
  const mesh=end()
  mesh.base=true
  return mesh
 }
 return {x,y,z,a,X,Z,world,draw,step,windowU,cat,home,food}
}

import {envelope} from './apartmentEntry.js'
import {catAt} from './cats.js'
import {corner} from './architecture.js'
// Position the furnished room at the selected frontage in site-local metres.
// Design previews default to the corner. Windows look onto the live scene.
const {min,max,sin,cos}=Math
export function apartment(p,site,floor,side,town=0,unit=null){
 let {w,d,a,x,z}=envelope(p,site,side)
 const X=min(4,w/2),Z=min(4.3,d/2),c=cos(a),s=sin(a)
 const [right,front]=p.plan?corner(p.plan,floor,side):[1,1]
 const u=unit?unit.u*(1-2*X/w):w*(right-.5)-X,v=unit?unit.v-Z:d*(front-.5)-Z
 x+=c*u+s*v;z+=c*v-s*u
 const y=4.2+(site?0:.074)+3.18*(floor-1)
 const blocks=[]
 const sill=p.style===3?.12:.46
 const cat=(!unit||unit.cat)&&catAt(site||p,floor,side,town)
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
   const target=X*((i+.5)/bays-1),gap=Math.abs(target-(unit.u-u))
   if(target<-X+.94||target>X-1.16||cat?.perched&&Math.abs(target-cat.u)<.7)continue
   if(gap<best){windowU=target;best=gap}
  }
 }
 const scheme=unit?(floor+side+Math.round(unit.u*10)+1000)%4:0
 function draw({facade,box,pole,ball,flat,end,wood,concrete}){
  const oak=0xe9d8be,slate=0x222b2c,cream=0xe9dfcb,brown=0x6c4029,brass=0xcc9353
  const B=(i,h,j,w,H,d,k,t=0,m=9)=>box(i,h+y,j,w,H,d,k,m,t,2.55)
  const O=(i,h,j,w,H,k,m=9)=>pole(i,h+y,j,w,H,k,m)
  const L=(i,h,j,w,H,d,k,r=0)=>ball(i,h+y,j,w,H,d,k,9,r)
  const solid=(i,j,w,d)=>blocks.push([i,j,w/2,d/2])
  blocks.length=0
  facade(x,z,a,()=>{
   flat(0,y,0,2*X,2*Z,0xc7cbd0,9,wood,X*.69,Z*.56)
   B(0,3,0,X*2,.14,Z*2,0xffe4c0)
   B(-X,1.5,0,.14,3,2*Z,0xb0a493,concrete)
   B(0,1.5,-Z,X*2,3,.16,0xe5d9c3,concrete)
   for(const j of [-1,1])B(0,.062,Z*j,2*X,.124,.24,brown)
   if(cat?.perched){
    const {u,v}=cat
    solid(u,v,.94,.68)
    for(const j of [-1,1])B(u+j*.34,sill/2,v,.065,sill,.57,brown)
    B(u,sill+.033,v,.94,.066,.68,oak,wood)
    B(u,sill+.098,v,.88,.064,.63,0xc67a51)
   }
   if(unit&&!unit.corner)B(X,1.5,0,.14,3,2*Z,0xe5d9c3,concrete)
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
    for(let j=0;j<9;j++)frame(-r+.2+j*.067,1.47,f-.26+.024*(j%2),.075,2.86,.094,j%2?0xb1a693:0xe5d9be)
   }
   // Galley, terrazzo worktop, brushed metal pulls, under-cabinet lighting.
   solid(-X+1.18,-Z+.36,2.36,.72)
   for(let k=0;k<4;k++){
    let i=-X+.4+k*.565
    B(i,.47,-Z+.38,.557,.81,.6,0x596361)
    B(i,.79,-Z+.69,.24,.021,.034,brass)
    B(i,2.26,-Z+.27,.556,.98,.42,oak,wood)
   }
   B(-X+1.25,.915,-Z+.4,2.34,.074,.68,cream,concrete)
   B(-X+1.25,1.757,-Z+.42,2.23,.025,.037,0xffcc86,0,1)
   B(-X+.75,.951,-Z+.4,.83,.02,.4,slate)
   O(-X+.73,1.1,-Z+.22,.045,.29,brass)
   B(-X+.73,1.24,-Z+.32,.045,.045,.24,brass)
   for(let j=0;j<3;j++)O(-X+1.53+j*.24,1.06,-Z+.4,.168,.22,[brown,cream,slate][j])
   const lounge=Z*.32
   // Wool rug, low-profile sofa and its shadow.
   B(-X+1.86,.013,lounge,3.29,.02,2.69,[0x924e3c,0x435870,0x4d6b5f,0x95622f][scheme])
   for(let j of [-1,1])for(let k=0;k<4;k++)B(-X+1.86,.027,lounge+j*(1.11+.058*k),3.29,.004,.023,k===1?0xcba375:0x6b3930)
   const sx=-X+.73
   solid(sx,lounge,1.02,2.26)
   B(sx,.04,lounge,1.09,.04,2.35,0x452e26)
   B(sx,.23,lounge,1,.23,2.25,0x2e4947)
   B(sx-.39,.64,lounge,.26,.69,2.25,0x44615c)
   for(const j of [-1,1]){
    B(sx+.09,.425,lounge+j*.5,.77,.165,.974,[0x597772,0x9d674d,0x656981,0x53647c][scheme])
    B(sx,.49,lounge+j*1.06,1.01,.4,.142,0x425d58)
    L(sx-.113,.71,lounge+j*.7,.27,.49,.54,j<0?0xd29456:cream,.36)
   }
   const tx=-X+2.1
   solid(tx,lounge,.79,1.05)
   O(tx,.23,lounge,.32,.4,brown)
   O(tx,.452,lounge,1.03,.075,0xc68f63)
   B(tx,.51,lounge+.16,.28,.036,.32,cream)
   B(tx,.535,lounge+.16,.29,.015,.32,0x214649)
   O(tx,.557,lounge-.18,.107,.14,cream);O(tx,.629,lounge-.18,.086,.006,brown)
   // Reading lamp and paired prints.
   const lx=sx,lz=lounge-1.56
   solid(lx,lz,.32,.32);O(lx,.035,lz,.39,.07,slate);O(lx,.8,lz,.031,1.53,brass);O(lx,1.54,lz,.44,.36,0xffd898,1)
   for(const j of [-1,1]){
    const v=lounge+j*.46
    B(-X+.12,1.8,v,.086,1.12,.8,brown)
    B(-X+.17,1.8,v,.02,1.06,.74,cream)
    B(-X+.19,1.8,v,.02,.85,.53,j>0?0x426163:0xc77c50)
    L(-X+.21,1.94,v,.018,.32,.32,0xf7d39d)
    for(let k=0;k<4;k++)B(-X+.21+k*.006,1.395+k*.055,v,.012,.038,.53,k%2?0x24414c:0x84928b)
   }
   // Sleeping alcove behind an open cedar screen.
   const bx=X-1.14
   solid(bx,-Z+1.2,1.65,2.27)
   B(bx,.257,-Z+1.18,1.66,.36,2.11,oak,wood)
   B(bx,.518,-Z+1.18,1.59,.2,2.06,cream)
   B(bx,.63,-Z+1.47,1.65,.18,1.55,0x99968c)
   B(bx,.745,-Z+1.97,1.67,.056,.47,0x465856)
   for(let j of [-1,1])L(bx+j*.38,.69,-Z+.44,.76,.21,.47,cream)
   solid(X-.87,-Z+2.56,1.74,.17)
   for(let j=0;j<15;j++)B(X-.13-j*.113,1.46,-Z+2.56,.061,2.91,.134,oak,wood)
   if(X>3){
    B(.15,1.07,-Z+.102,.96,2.14,.088,slate)
    B(.15,1.045,-Z+.162,.87,2.09,.075,oak,wood)
    B(.45,1,-Z+.23,.135,.035,.062,brass)
   }
   // Shared work table, open notebook, stools and a pair of cups.
   if(X>3.25&&Z>3.5){
    const u=X-1.55,v=Z-2.18
    solid(u,v,2.06,1.45)
    O(u,.052,v,1.38,.032,0x69432f)
    O(u,.09,v,.6,.064,slate);O(u,.41,v,.12,.63,slate)
    O(u,.754,v,1.28,.076,0xa87249)
    for(const j of [-1,1]){
     for(let i of [-1,1])for(let l of [-1,1])B(u+j*.85+i*.17,.242,v+.15*l,.042,.44,.042,slate)
     B(u+j*.85,.47,v,.47,.064,.45,oak,wood)
     B(u+j*1.06,.75,v,.053,.49,.45,oak,wood)
     B(u+j*.115,.81,v,.222,.027,.285,cream)
     for(let k=0;k<6;k++)B(u+j*.115,.827,v+k*.026-.09,.151,.005,.006,0x807a72)
     O(u+j*.32,.86,v+j*.3,.114,.134,0x32564d)
     O(u+j*.32,.928,v+j*.3,.093,.006,0x38271b)
    }
   }
   // Foliage in a ribbed ceramic planter by the corner glass.
   const i=X-.59,j=Z-.63
   solid(i,j,.59,.59);O(i,.26,j,.5,.52,0xa86847);O(i,.52,j,.54,.09,0xb77556);O(i,.57,j,.45,.04,0x4e3020)
   O(i,1.03,j,.038,1.05,0x505038)
   for(let k=0;k<12;k++)L(i+.16*sin(k*2),.82+k*.076,j+.16*cos(k*2),.173,.58,.224,[0x345448,0x597445,0x294839][k%3],-sin(k*2))
   for(let k=-1;k<=1;k++){
    const h=2.12+k*.16
    O(tx+.21*k,(h+2.98)/2,lounge+k*.26,.014,2.98-h,slate)
    O(tx+.21*k,h,lounge+k*.26,.126,.25,brass)
    L(tx+.21*k,h-.168,lounge+k*.26,.186,.176,.186,0xffe7af)
   }
  })
  end().base=true
 }
 return {x,y,z,a,X,Z,world,draw,step,windowU,cat}
}

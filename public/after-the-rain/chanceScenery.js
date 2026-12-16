import {graves,records} from './chanceArchive.js'
import {lastChance,grade,mileposts,south} from './lastChance.js'
const oak=0x8f6447,ink=0x332e29,brass=0xd5a04b,slate=0x556369,paper=0xe1c8a0
export function furnish({b,box,paint,rock,fir,winter}){
 const {x,z,side:s,w,m}=b
 const part=(u,y,v,a,h,d,c,rx=0,ry=0,rz=0)=>box(x+s*u,y,z+v,a,h,d,c,rx,ry,rz)
 const label=(t,u,y,v,a,h)=>paint(t,x+s*u,y,z+v,a,h,-s*Math.PI/2)
 // Every standing lot has a writing surface facing the entrance.
 for(const i of [-1,1]){
  part(3.15,.66,i*.96,.64,.86,.14,oak)
  part(2.68,.81,i*.54,.68,.28,1.03,0x694534)
  part(2.32,.81,i*.54,.09,.07,.18,brass)
 }
 part(3.05,1.06,0,1.37,.11,2.54,oak)
 part(2.83,1.13,0,.51,.022,.76,paper,0,.14)
 for(let i=0;i<6;i++)part(2.67+i*.06,1.146,0,.016,.008,.34+i*.037,ink)
 part(3.71,2.12,0,.12,1.14,3.64,ink)
 label(b.sign||'CLAIM LEDGER',3.6,2.12,0,3.52,.82)
 for(const i of [-1,1]){
  // Glazed side lights and angled rafters, storage against the far wall.
  part(1,2.78,i*(w/2-.17),4.95,.18,.21,oak)
  for(let j=0;j<3;j++)part(-1.26+j*1.2,.58,i*(w/2-.64),1.07,.69,.83,j%2?slate:oak)
 }
 if(m===196||m===109||m===299||m===-104){
  for(const sign of [-1,1])for(let i=0;i<3;i++){
   const u=i*1.72-2.2,v=sign*2.49
   part(u,.54,v,.5,.54,1.87,oak)
   part(u-.27,.93,v,.12,.68,1.87,0x674734)
   if(m===196){
    part(u+.68,.68,v,.19,.76,1.46,ink);part(u+.68,.99,v,.71,.08,1.82,oak)
    part(u+.68,1.05,v,.47,.02,.65,paper)
   }
  }
  if(m===196){
   part(3.77,1.98,2.95,.1,1.6,2.1,0x254335)
   label('17 + 26 = ?',3.68,2.18,2.95,1.98,.51)
   for(let i=0;i<4;i++)part(3.68,1.69,2.34+.38*i,.073,.56,.3,0x518774,0,0,.17)
  }
 }else if(m===-85){
  part(1.5,1.03,2.9,1.1,1.65,2.94,0x5b3428)
  for(let i=0;i<22;i++){
   part(.76,1.09,1.7+i*.114,.54,.1,.106,paper)
   if(i%7!==2&&i%7!==6)part(.84,1.19,1.75+i*.114,.33,.09,.055,ink)
  }
 }else if(m===84||m===97||m===284||m===235){
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   part(3.4,.52+j*.47,-3.32+i*.29,.65,.43,.264,i%2?oak:slate)
   part(3.06,.52+j*.47,-3.32+i*.29,.06,.08,.14,brass)
  }
 }else if(m===303){
  for(const i of [-1,1]){
   part(2.94,1.36,i*.31,.34,.36,.31,brass)
   part(2.94,1.59,i*.31,.27,.09,.27,ink)
   part(3.65,2.85,i*.72,.065,.78,.066,0x9c4b2b,0,0,i*.29)
  }
  part(2.61,1.3,0,.09,.1,1.36,ink,.14)
 }else if(m===584||m===121){
  for(const i of [-1,0,1])part(.5+.3*i,1.02,2+.34*i,.09,1.59,.08,oak,i*.44,0,-i*.35)
  part(.5,1.95,2,.88,.67,.7,ink)
  rock(.05*s+x,1.95,z+2,.44,.26,.29,brass)
  if(m===584){
   for(let i=0;i<12;i++)part(-3+i*.48,1.13,-4.73,.25,.86,.25,0xb47847)
   part(1,6,1,.18,7,.18,slate)
   part(1,9,1,.16,.1,3,brass)
   for(const i of [-1,1])rock(x+s,9,z+1+i*1.4,.44,.3,.45,slate)
  }
 }else if(m===374||m===383){
  for(let i=0;i<4;i++){
   part(i*1.12-2,1.76,3.15,.43,3.16,.5,slate)
   part(i*1.12-2,.68,3.15,.93,.72,.96,ink)
  }
  part(-.24,2.91,3.15,5,.52,.95,oak)
 }else if(m===-68){
  for(let i=0;i<62;i++){
   const u=3*Math.cos(i*5.17),v=2+Math.sin(i*3)*1.55,h=.38+.22*Math.cos(i)
   part(u,.26+h/2,v,.033,h,.035,0x526c36)
   rock(x+u*s,.26+h,z+v,.082,.09,.089,winter?0xf5f7f7:i%2?0xbc5d94:0xefbd65)
  }
 }else{
  part(-.75,.57,2.06,2.73,.62,1.33,oak)
  part(-.75,.96,2.06,2.62,.17,1.29,m===267?paper:0x6a7960)
  part(.11,1.11,2.06,.55,.16,1.21,paper)
 }
 if(m===145||m===157){
  for(let i=-2;i<=2;i++){
   part(-5.48,1.76,i*1.84,.18,3.6,.2,paper)
   part(-4.83,3.46,i*1.84,1.48,.15,.17,paper,0,0,-s*.45)
  }
  part(-4.96,3.63,0,2.5,.19,8.64,0x384d50)
 }
 if(m===299){
  part(0,8.33,0,3.48,4.25,3.51,oak)
  part(-1.78,9.05,0,.08,1.73,1.77,ink)
  rock(x-s*1.91,9,z,.49,.58,.46,brass)
  fir(x,12.75,z,3.72,5.98,3.72,slate)
  part(0,16.12,0,.24,2,.24,paper);part(0,16.32,0,.22,.22,1.27,paper)
 }
}
// Fixed scenery is divided across the same streaming tiles as the forest.
export function landscape({owns,box,paint,rock,fir,setLevel,winter,near,minM,maxM}){
 const {x:X,z:Z}=lastChance
 const water=winter?0xa7c9cd:0x376976
 const work=(m,u,draw)=>{
  if(!owns(X+u,Z-m))return
  setLevel(grade(m,u))
  const part=(dx,h,d,w,a,l,c,...angles)=>box(X+u+dx,h,Z-m+d,w,a,l,c,...angles)
  draw(part,X+u,Z-m)
 }
 for(let m=Math.max(south,Math.ceil(minM/4)*4);m<=Math.min(maxM,600);m+=4){
  if((m>=-12&&m<=420||m>=492&&m<=528)||!near)continue
  work(m,0,b=>{
   for(const i of [-1,1]){
    b(i*1.04,.049,0,.81,.067,4.06,winter?0xc4cecc:0x83684e,(grade(m+2)-grade(m-2))/4)
    if(m< -100&&m%80===0)b(4.66,2.35,0,.21,4.9,.25,oak,0,0,.13)
   }
  })
 }
 for(const p of mileposts)work(p.m,0,(b,x,z)=>{
  b(3.4,1.2,0,.16,2.44,.19,oak)
  paint(p.name, x+3.4,2.17,z+.14,4,.68)
 })
 work(south,-8,(b,x,z)=>{
  b(0,.06,27,78,.14,54,water)
  for(let i=0;i<28;i++){
   if(i>12&&i<17)continue
   b(-1,.45,.7*i,5.21,.26,.66,oak,0,0,i>15?.27:.012)
   if(i%3===0)for(const k of [-2,2])b(-1+k,.62,.7*i,.34,1.37,.34,ink)
  }
  // Grounded sternwheeler with a listing deck, packet office and wheel.
  b(11,.52,15,7,2.4,23,0x773c2e,0,0,.13)
  b(11,1.88,15,8,.35,24,oak,0,0,.13)
  b(11,3.3,15,5.7,2.93,16,paper,0,0,.13)
  b(11,4.83,15,7.28,.31,17,slate,0,0,.13)
  for(let i=-2;i<=2;i++)b(11+i,3.36+i*.13,6.91,.65,1.42,.11,ink)
  for(let i of [-1,1])b(10.67+i,6.13,13,.77,4.93,.77,ink,0,0,.13)
  for(let i=0;i<10;i++)b(11,2.25+2.08*Math.sin(i*.628),26+2.08*Math.cos(i*.628),6,.23,.74,0xaf5533,-i*.628)
  paint('R O S E',x+11,1.29,z+3.4,4,.67,Math.PI)
 })
 work(62,0,b=>{
  b(-5,.23,0,20,.14,2.98,water)
  b(1,.12,1,7,.21,8,water)
  for(let i=-6;i<=2;i++)b(i,.32,Math.sin(i)*1.35,1.32,.027,.09,0x8ba7a6)
 })
 work(206,0,b=>{
  b(10,.127,5,20,.24,19,water)
  for(let i=0;i<25;i++)b(4+i*.36,.21+.24*Math.sin(i),-4+Math.cos(i)*.46,2.44,.33,.35,oak,0,Math.sin(i),.24)
 })
 work(451,0,b=>{
  for(let i=-6;i<=6;i++){
   if(Math.abs(i)<=1)continue
   b(9,2.94,i*1.52,4.65,.31,1.34,oak)
   for(const s of [-1,1]){
    b(9+s,3.14,i*1.52,.178,.185,1.55,ink)
    b(9+1.5*s,1.21,i*1.52,.33,3.52,.33,oak,0,0,.11*s)
   }
  }
  b(9,.06,0,11,.19,5,water)
 })
 work(528,0,b=>{
  for(let i=-8;i<12;i++)b(5+Math.sin(i*.41)*2.1,.32+Math.max(0,i-4)*.775,-i,3.85,.22,1.32,water,0)
  for(let i of [-1,1])b(2.16,.83,i,.14,2.71,.13,oak)
 })
 work(-139,0,(b,x,z)=>{
  for(let j=0;j<55;j++)rock(x-11+6*Math.sin(35*j),.41,z+11*Math.cos(14*j),2.21,1.34+j%4,3,0x786c59)
  b(-9,3.12,2,.66,6.3,.81,ink,.31)
 })
 for(const g of graves)work(g.m,g.dx,(b,x,z)=>{
  const i=graves.indexOf(g),stone=winter?0xc8d7d2:0x92928b
  const count=i<5?1:i===6?20:i===5?6:3
  for(let k=0;k<count;k++){
   const a=count===1?0:(k%4-1.5)*.88,v=Math.floor(k/4)*1.3-1
   b(a,.09,v+.34,.67,.13,1.15,0x526039)
   if(i<5){
    b(a,.77,v,1.26,1.56,.43,stone)
    rock(x+a,1.54,z+v,.63,.52,.21,stone)
    if(i===3)fir(x,2.58,z+v,1.05,2.76,1.05,stone)
    paint(g.name,x,.97,z+v+.24,1.2,.31)
   }else{
    b(a,.58,v,.18,1.31,.13,oak,0,0,.11*Math.sin(k))
    b(a,.88,v,.71,.13,.12,oak)
   }
   rock(x+a,.21,z+v+.17,.34,.26,.28,winter?paper:0x64733d)
  }
 })
 for(const p of records.filter(r=>r.kind==='1974 plaque'||r.id==='register'))work(p.m,p.dx||3,(b,x,z)=>{
  b(0,.77,0,.18,1.47,.18,ink);b(0,1.54,0,1.86,.74,.14,brass)
  paint(p.id==='register'?'VISITORS':'L. H. S.   1974',x,1.54,z+.085,1.68,.49)
 })
 for(const m of [221,235])work(m,0,b=>{
  for(let j=0;j<4;j++){
   b(18+j*1.27,.25,0,.97,.48,8,oak)
   for(let k=-4;k<4;k++)b(18+j*1.27,.59,k,.6,.42,.48,winter?paper:0x628038,.21,.41)
  }
 })
}

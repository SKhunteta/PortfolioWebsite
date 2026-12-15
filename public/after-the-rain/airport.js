import {drawAirportHotel,inHotel} from './airportHotels.js'
import {bagPose} from './ellisair.js'
// Port Ellis Regional. Coordinates are in the same frame as the harbor,
// so walking from the ferry to a gate never swaps the active district.
const {abs,cos,sin,PI,hypot}=Math
const ink=0x172e38,teal=0x185457,aluminum=0x93a3a5,white=0xeee9df,gold=0xe9ac51,oak=0xc99259,glow=0xffd499
export const places={
 hotel:[-55,-115,-.78,-.1],entry:[-36,-113.1,0,.128], check:[-38,-137.8,-.68,.118], bags:[-25,-138,1.06,.068],
 coffee:[-46.8,-160,-1.13,.1],float:[-55,-151,-PI/2,0],dock:[-102,-98,-1.56,.025],
 gate:[-28,-159,0,.045],stand:[-28,-168.7,.39,.105],deck:[-34,-162,.39,-.155],
 lift:[-19,-155,1.57,.04],longwater:[20,-148,0,.06],
 gate3:[4,-158,0,.06],gate4:[36,-158,0,.06]
}
// The west end steps around the north end of the town road. The freight
// trucks, station sidewalk and approach lights stay outside the concourse.
const eastHall=(x,z)=>x>=-10&&x<=50&&z>=-166&&z<=(x<10?-151:-136)
export function outsidePublicArea(x,z){
 if(z>=-112||eastHall(x,z))return false
 if(z< -166)return z< -177.5||abs(x+28)>2.03
 return x< -71.3||x>4&&z< -135
}
export function covered({x,y,z}){
 return y<7.8&&(inHotel(5,x,z)||eastHall(x,z)||x>=-62&&x<=-10&&z<=-136&&z>=-166||
  x>-57&&x< -15&&z< -130&&z>=-136&&y<5||
  abs(x+66)<2.3&&z>-153&&z< -98&&y<4||
  abs(z+99.87)<3.5&&abs(x+85)<5.6&&y<3.3)
}
export function airportZone(x,z,roof=false){
 if(roof)return 'Observation deck'
 if(x< -72&&abs(z+98)<6)return 'Float A'
 if(eastHall(x,z)){
  if(z< -156)return x<20?'Gate 3 · Mercy Harbor':'Gate 4 · Black Bear'
  if(z> -145&&x<25)return 'Longwater baggage claim'
  return 'Longwater concourse'
 }
 if(inHotel(5,x,z))return 'Runway House'
 if(z> -112||x>4)return ''
 if(z< -166)return 'Gate 2 apron'
 if(x< -62)return 'Floatplane walk'
 if(z> -136)return 'Port Ellis Regional'
 if(x< -45&&z< -154)return 'Tidepool Coffee'
 if(x> -25&&z> -150)return 'Baggage claim'
 if(x< -51&&z<=-148)return 'Gate 1'
 if(x> -20&&z<=-150)return 'Observation lift'
 if(z< -154)return 'Gate 2'
 return 'Departures'
}
export function airportMarks(landmark){
 landmark('Runway House',-55,-115)
 landmark('Port Ellis Regional',-36,-125)
 landmark('Departures',-36,-143)
 landmark('Tidepool Coffee',-46,-157)
 landmark('Gate 2 · Sound flight',-28,-171)
 landmark('Gate 3 · Mercy Harbor',4,-158)
 landmark('Gate 4 · Black Bear',36,-158)
}
export function terminalScene(a){
 const {box,flat,quad,facade,sign,bench,lamp,tree,pole,table,end,wood,concrete,paving,asphalt,block}=a
 const shade=0x324653,ivory=0xf3ebd8
 function beam(x,y,z,X,Y,Z,w,h,c,m=0,tex=0){
  const dx=X-x,dz=Z-z,l=hypot(dx,dz),u=dz*w*.5/l,v=-dx*w*.5/l
  const pt=(i,k,j)=>[i?X+u*k:x+u*k,(i?Y:y)+j*h*.5,i?Z+v*k:z+v*k]
  for(let s of [-1,1]){
   quad(pt(0,s,-1),pt(1,s,-1),pt(1,s,1),pt(0,s,1),c,m,tex,l/4,.3,.77)
   quad(pt(0,1,s),pt(1,1,s),pt(1,-1,s),pt(0,-1,s),c,m,tex,l/4,.4,s===1?1:.85)
  }
 }
 const solid=(x,z,w,d,...top)=>block(x,z,w/2,d/2,...top)
 const plaque=(x,y,z,w,h,text,dir=0,bg='#102938',fg='#fff1ca')=>facade(x,z,dir,()=>{
  box(0,y,-.056,w+.046,h+.044,.08,ink)
  sign(0,y,0,w,h,text,bg,fg)
 })
 // A signed approach along the existing station sidewalk.
 for(let z of [-14,-72,-108]){
  box(-7.63,2.01,z,.078,4.02,.078,ink)
  plaque(-6.53,3.35,z,2.94,.54,'AIRPORT   ↑')
  plaque(-6.53,3.35,z-.131,2.94,.54,'TOWN   ↑',PI)
 }
 plaque(-12,3.1,-117.83,3.28,.61,'←   TERMINAL')
 box(-13.29,1.53,-117.94,.09,3.06,.09,ink)
 // Public waterfront connection and drop-off court.
 flat(-34,.028,-147,76,70,white,5,paving,24,22)
 flat(-33,.055,-122,76,8,white,6,asphalt,11,2)
 for(let i=-61;i<0;i+=5)flat(i,.072,-122,2.4,.12,gold)
 for(let j=-3;j<=3;j++)flat(-36+j*.98,.076,-122,.58,7.8,white)
 for(let z of [-114,-127])for(let x of [-60,-50,-22,-12]){
  if(z===-114&&x<=-50)continue
  box(x,.28,z,4,.52,2,aluminum,0,concrete);box(x,.57,z,3.87,.07,1.88,0x44452a)
  tree(x,z,5.1+sin(x),0,.59);solid(x,z,4,2)
  lamp(x+2.42,z)
 }
 end()
 drawAirportHotel(a,5)
 for(let z=-101;z>=-151;z-=5){
  box(-66,3.76,z,4.84,.18,5.02,teal)
  box(-66,3.59,z,4.5,.14,.26,oak,9,wood)
  for(let k of [-1,1]){
   if(k===1&&z===-151||k===-1&&z===-101)continue
   box(-66+k*2,1.82,z,.16,3.64,.18,ink)
   box(-66+k*1.8,3.5,z,.075,.083,4.91,glow,1)
   solid(-66+k*2,z,.16,.18)
  }
 }
 box(-62,3.75,-151,3.92,.18,4.99,teal)
 plaque(-66,2.94,-109,3.58,.67,'TERMINAL   ↑')
 plaque(-66,2.94,-105,3.54,.64,'FLOAT   A    →',PI)
 plaque(-63,2.85,-151,3.66,.71,'DEPARTURES',-PI/2)
 plaque(-62.84,2.85,-151,3.66,.71,'←  FLOAT A',PI/2)
 for(let z=-117;z>-178;z-=6){
  for(let y of [.5,1.07])box(-71.8,y,z,.07,.066,6.03,ink)
  box(-71.8,.53,z,.1,1.16,.11,ink)
 }
 end()
 // The roof has five shallow timber vaults, with recessed clerestories.
 flat(-36,.099,-151,52,30,0xb1a695,9,concrete,14,9)
 for(let x=-62;x<=-10;x+=4)flat(x,.106,-151,.026,30,0x776b59)
 for(let z=-136;z>=-166;z-=3)flat(-36,.106,z,52,.026,0x776b59)
 for(let z of [-136,-166]){
  const door=z===-136?-36:-28
  for(let x=-62;x< -10;x+=4){
   if(abs(x+2-door)<1)continue
   box(x+2,.28,z,4,.36,.22,shade)
   box(x+2,5.8,z,4.02,1.22,.11,0x648493,3)
   box(x+2,3.84,z,4.01,.11,.19,ink)
   box(x+2,5.16,z,4,.11,.19,ink)
   box(x+2,2,z,.065,3.96,.15,ink)
   box(x+2,1.04,z,4,.074,.14,ink)
   solid(x+2,z,4,.19)
  }
  for(let x=-62;x<=-10;x+=4)box(x,3.46,z,.18,6.87,.25,ink)
  box(door,3.21,z,4.23,.42,.59,teal)
  for(let j of [-1,1])box(door+1.91*j,1.57,z,.11,3.05,.51,aluminum)
  flat(door,.118,z,3.99,2.17,shade)
 }
 for(let x of [-62,-10]){
  for(let i=0;i<6;i++){
   const z=-138.5-i*5
   if(x===-62&&(i===2||i===3)||x===-10&&i===3)continue
   box(x,3.2,z,.17,6.4,4.99,0x6c4930,9,wood)
   for(let j=-3;j<=3;j++)box(x+(x===-10?-.11:.11),3.19,z+j*.69,.1,6.38,.081,oak)
   solid(x,z,.18,5)
  }
 }
 // The west exit cuts through the midpoint of the end wall.
 box(-62,3.2,-147.5,.18,6.4,3,oak,0,wood);solid(-62,-147.5,.18,3)
 box(-62,3.2,-155,.18,6.4,2,oak,0,wood);solid(-62,-155,.18,2)
 end()
 for(let i=0;i<5;i++){
  const x=-62+10.4*i
  for(let j=0;j<8;j++){
   const X=x+j*1.3,y=6.47+1.71*sin(j*PI/8),Y=6.47+1.71*sin((j+1)*PI/8)
   beam(X,y,-151,X+1.3,Y,-151,31.7,.22,0xb48356,9,wood)
   beam(X,y+.17,-151,X+1.3,Y+.17,-151,31.83,.105,0x344c55)
   for(let z of [-135.14,-166.86])beam(X,y,z,X+1.3,Y,z,.19,.59,ink)
  }
  for(let z=-137;z>=-165;z-=7){
   for(let s of [-1,1]){
    const u=x+5.2+s*5.2
    if(s>0&&i!==4||z===-144&&(u< -40&&u> -53||u> -23&&u< -11)||z===-151&&u===-62)continue
    box(u,3.38,z,.29,6.6,.32,0xa36e44,9,wood)
    for(let d of [-1,1])beam(u,4.8,z,u+1.84*d,7.03,z,.22,.28,oak,9,wood)
    solid(u,z,.3,.31)
   }
   box(x+5.2,6.36,z,10.42,.22,.19,0x754323,9,wood)
   for(let d of [-1,1]){
    const u=x+5.2+2.21*d
    box(u,5.73,z,.046,1.3,.04,ink)
    pole(u,4.95,z,.59,.32,ink);pole(u,4.77,z,.51,.15,glow,1)
   }
  }
  for(let d of [-1,1])box(x+5.2+d*4.65,6.57,-151,.081,.085,30.12,glow,1)
  end()
 }
 // Front canopy, kerbside signage and boarded soffit.
 box(-36,4.09,-133,42,.32,6.43,ink)
 for(let j=0;j<14;j++)box(-36,3.91,-130.24-j*.427,41.91,.095,.34,j%4?oak:glow,j%4?9:1,j%4?wood:0)
 for(let x of [-55,-45,-27,-17]){
  box(x,1.98,-130.7,.27,4,.27,teal);solid(x,-130.7,.27,.27)
  for(let k of [-1,1])beam(x,2.68,-130.7,x+k*1.18,3.98,-130.7,.195,.23,teal)
 }
 box(-36,5.34,-134.3,24,2.58,.42,teal)
 plaque(-36,5.33,-134.06,23.81,2.36,'P O R T   E L L I S    /    R E G I O N A L',0,'#103e44')
 plaque(-36,3.18,-135.67,4.14,.57,'DEPARTURES   ↑')
 plaque(-36,3.18,-136.33,4.14,.57,'EXIT   /   TOWN',PI)
 plaque(-36,2.51,-136.33,6.6,.62,'RUNWAY HOUSE   /   AIR SERVICE',PI,'#184943')
 end()
 // Two staffed desks, destination board, queuing lanes.
 box(-46,3.04,-147.45,10.42,5.83,.46,ink)
 const board=['DEPARTURES             GATE','IA  06     BELLHAVEN          1','IA  07     SPRUCE NARROWS    1',
  'EA  21     SOUND LOOP         2','EA   RHV    GLN    ICR       2','LONGWATER    →    GATES  3 + 4']
 board.forEach((text,i)=>plaque(-46,5.36-i*.69,-147.18,9.81,.67,text,0,'#102635',i&&i<5?'#ffe9ae':'#7bdbc8'))
 solid(-46,-147.45,10.42,.46)
 for(let x of [-48.7,-43.3]){
  box(x,.633,-144,4.91,1.08,1.21,0xa36c43,9,wood);box(x,1.21,-144,5.02,.1,1.3,ivory)
  box(x,.61,-143.37,4.14,.61,.08,teal)
  plaque(x,.63,-143.31,3.68,.56,x<-45?'ISLAND   AIR':'ELLIS   AIR',0,'#184943')
  box(x+.86,1.55,-144,.75,.45,.1,ink)
  box(x+.86,1.32,-144,.083,.32,.12,aluminum)
  box(x-.77,1.34,-144,.56,.14,.42,shade)
  solid(x,-144,5,1.32,1.26)
 }
 for(let x of [-51,-46,-41])for(let j=0;j<3;j++){
  pole(x,.58,-142.7+j*1.83,.076,.97,aluminum);pole(x,.14,-142.7+j*1.83,.41,.079,ink)
  if(j<2)box(x,.95,-141.78+j*1.83,.061,.087,1.83,teal)
 }
 for(let x of [-51,-46,-41])solid(x,-140.87,.16,3.66)
 for(let x of [-37,-35])flat(x,.119,-150,.066,25,gold)
 for(let z of [-142,-153]){
  box(-36,4.84,z,8.4,.86,.26,ink)
  for(let x of [-39,-33])box(x,5.85,z,.05,1.54,.05,ink)
  plaque(-36,4.84,z+.15,8.28,.81,z===-142?'←  CHECK IN     •     BAGS  →':'←  GATE 1      GATE 2  ↑')
  plaque(-36,4.84,z-.15,8.28,.81,'↓  BAGGAGE       EXIT  ↑',PI)
 }
 end()
 // Carousel belt and arrivals lane
 function carousel(x,label){
  box(x,.47,-143,9.7,.72,4.21,aluminum)
  box(x,.86,-143,9.68,.1,4.15,0x20282e)
  box(x,1,-143,7.66,.29,2.15,ink)
  for(let i=0;i<29;i++)for(let s of [-1,1])box(x-4.67+i*.333,.918,-143+s*1.57,.023,.018,.99,aluminum)
  plaque(x,3.87,-143,7.36,.85,label+'    /    BAGGAGE CLAIM')
  plaque(x,3.87,-143.15,7.36,.85,label+'    /    ARRIVALS',PI)
  for(let u of [x-3,x+3])box(u,5.25,-143,.06,2.61,.066,ink)
  solid(x,-143,9.7,4.24)
 }
 carousel(-18,'01')
 plaque(-18,3.09,-143,7.36,.64,'RAINHAVEN  /  GLASS NARROWS  /  INLET CROWN',0,'#184943')
 plaque(-18,3.09,-143.15,7.36,.64,'RAINHAVEN  /  GLASS NARROWS  /  INLET CROWN',PI,'#184943')
 // Espresso bar at the end of the west concourse
 box(-55.6,2.21,-155,11.4,4.33,.26,ink);solid(-55.6,-155,11.4,.27)
 plaque(-55.6,3.57,-155.16,10.91,1.25,'T I D E P O O L    /    COFFEE',PI,'#472919')
 plaque(-55.6,3.2,-154.84,8.57,1.04,'←   1    /    ISLAND AIR',0,'#114642')
 box(-55.6,.61,-157.4,10.23,1.07,1.15,0xa36b42,9,wood);solid(-55.6,-157.4,10.23,1.2,1.26)
 box(-55.6,1.19,-157.4,10.38,.14,1.23,ivory)
 for(let x of [-59,-57,-55,-53]){
  box(x,2.13,-155.3,1.69,1.17,.11,0x604129)
  for(let j=0;j<6;j++)box(x,1.8+j*.13,-155.4,j%2?.83:1.35,.032,.05,glow,1)
  box(x,2.98,-155.48,1.48,.04,.04,glow,1)
  pole(x,1.39,-157.6,.15,.25,ivory)
 }
 box(-58,1.54,-157.1,1.71,.53,.64,ink);box(-58,1.82,-157.1,1.79,.11,.7,aluminum)
 for(let x of [-58,-54,-50]){
  table(x,-162.5);solid(x,-162.5,2.1,1)
  pole(x+.22,.94,-162.5,.09,.004,0x4b2e23)
  pole(x-.24,.789,-162.62,.266,.013,ivory)
  pole(x-.24,.83,-162.62,.174,.053,oak)
 }
 end()
 function seatRow(x,z){
  box(x,.41,z,4.46,.13,.31,ink)
  for(let j=-2;j<=2;j++){
   box(x+j*.89,.56,z,.79,.145,.64,teal)
   box(x+j*.89,1,z+.31,.79,.88,.117,teal)
   box(x+j*.89+.39,.75,z,.053,.084,.59,aluminum)
  }
  for(let d of [-1,1])box(x+d*1.58,.29,z,.14,.48,.45,ink)
  solid(x,z,4.53,.76)
 }
 for(let x of [-43,-35,-23])for(let z of [-156,-161.5])seatRow(x,z)
 plaque(-28,3.24,-165.51,5.04,.99,'2    SOUND LOOP')
 plaque(-28,4.22,-165.51,10.7,.84,'2   /   RAINHAVEN   •   GLASS NARROWS   •   INLET CROWN',0,'#184943')
 plaque(-28,3.24,-166.44,5.04,.99,'2    ARRIVALS',PI)
 plaque(-60,3.28,-151.68,4.9,.88,'1    FLOAT A',PI/2)
 for(let k of [-1,1]){
  const x=-28+2.1*k
  for(let z=-167;z>=-177;z-=2)pole(x,.55,z,.14,1.01,gold)
  flat(x,.163,-172,.097,10.3,white)
 }
 // Rooftop viewing terrace served by a lift from the east concourse.
 box(-14,5.91,-155,4.71,11.8,5.4,teal);solid(-14,-155,4.71,5.4)
 for(let y of [.1,8.7]){
  box(-16.41,y+1.24,-155,.14,2.48,2.03,aluminum)
  box(-16.5,y+1.24,-155,.043,2.5,.042,ink)
  plaque(-16.51,y+2.71,-155,4.05,.64,y>1?'LIFT    /    LOBBY':'LIFT    /    ROOF',-PI/2)
  box(-16.51,y+1.32,-153.72,.13,.17,.17,glow,1)
 }
 box(-34,8.5,-155,42,.41,20,ink)
 flat(-34,8.72,-155,42,20,0xc28751,0,wood,12,5)
 for(let k of [-1,1]){
  for(let h of [9.12,9.86]){
   box(-34,h,-155+k*9.9,41.94,.067,.063,aluminum)
   box(-34+k*20.9,h,-155,.065,.067,19.79,aluminum)
  }
  for(let i=0;i<=20;i++)box(-54.9+2.09*i,9.31,-155+9.9*k,.067,1.18,.076,ink)
  for(let i=0;i<10;i++)box(-34+k*20.9,9.31,-164.9+i*2,.077,1.18,.071,ink)
 }
 plaque(-29,9.55,-164.8,4.51,.46,'09     /     PORT ELLIS     /     27')
 end()
 eastConcourse(a,{beam,solid,plaque,seatRow,carousel})
 airfield(a)
}

function airfield(a){
 const {box,pole,flat,tree,quad,end,concrete,asphalt,snow}=a
 // A strip of reclaimed ground runs east, parallel to the north shore.
 flat(698,-.086,-373,1540,1360,snow?0xdee6ef:0x5d714c,0,concrete,174,119)
 flat(698,-.095,754,1540,1140,snow?0xe4e9ef:0x596947,0,concrete,158,144)
 flat(0,.008,-172,10,34,white,6,asphalt,2,8)
 flat(29,.061,-193,199,54,0xb5b5af,6,concrete,28,10)
 flat(222,.023,-184,495,21,0x989696,6,asphalt,60,3)
 flat(222,.043,-184,492,.147,gold)
 flat(52,.072,-178,197,.11,white)
 for(let x=-63;x<124;x+=4){
  flat(x,.074,-175,2.44,.09,white)
  flat(x,.074,-199,2.44,.09,white)
 }
 for(let k of [-1,1])for(let j=0;j<32;j++){
  const a=j*PI/32,b=(j+1)*PI/32
  const path=(p,r)=>[(k<0?-23:440)+k*r*sin(p),.037,-224+r*cos(p)]
  quad(path(a,30),path(b,30),path(b,50),path(a,50),0x848686,6,asphalt)
  const pt=(p,r)=>[path(p,r)[0],.081,path(p,r)[2]]
  quad(pt(a,39.91),pt(b,39.91),pt(b,40.09),pt(a,40.09),gold)
 }
 for(let k=0;k<4;k++){
  const x=60+240*k
  flat(x,.062,-264,240.01,38,0x9e9fa2,6,asphalt,39,6)
  for(let i=0;i<12;i++)flat(x-110+i*20,.087,-264,10,.5,white)
  for(let s of [-1,1]){
   flat(x,.08,-264+s*18,240,.23,white)
   for(let j=0;j<13;j++)box(x-120+j*19,.19,-264+s*18.8,.35,.28,.33,0xffe0ac,1)
   for(let j=0;j<4;j++)flat(x-114+j*1.87,.086,-264+s*6.6,1.17,8,white)
  }
  end()
 }
 // Backdrop behind the runway and the extended approaches.
 for(let j=0;j<12;j++){
  for(let i=0;i<24;i++){
   const x=-62+(j*24+i)*4.8
   tree(x,-313-23*sin(i*14.2+j),11+6*sin(i*1.45+j)+i%7,0)
  }
  end()
 }
 for(let j=0;j<4;j++){
  const x=100+j*35
  box(x,5,-157,33,10,28,0x687980,0,concrete)
  box(x,10.41,-157,34.2,.81,29.3,ink)
  box(x,4.21,-171.21,29,8.39,.24,0x36444e)
  for(let i=-6;i<=6;i++){
   box(x+i*2.18,4.31,-171.44,2.13,8.44,.137,aluminum)
   box(x+i*2.18,6.35,-171.56,1.93,.83,.1,glow,1)
  }
  end()
 }
 // Field boundaries and forest belts are visible from the aircraft.
 for(let j=0;j<8;j++){
  const x=146+j*106
  for(let k=0;k<7;k++){
   const z=-74+k*95
   flat(x+60,.011,z,99,86,snow?0xd4e2e5:[0x697646,0x78815b,0x797249,0x5b703b][(k*3+j*j)%4],0,concrete,18,13)
   for(let u=-3;u<=3;u++)flat(x+60+u*12,.033,z,.44,85,snow?0xcbd5d9:0x5a633b)
   if(k%3===0)tree(x+6,z,9+(k+j)%7,0)
  }
  end()
 }
 for(let j=0;j<4;j++){
  for(let i=0;i<48;i++){
   const x=-68+i*24,z=-361-j*125
   const p=(u,v)=>[x+u*24,v?(j+1)*(13+8*sin((i+u)*.31+j)+3*cos((i+u)*.93+j*3)):0,z-v*84]
   quad(p(0,0),p(1,0),p(1,1),p(0,1),0x344e40,0,concrete,4,5)
   quad(p(0,1),p(1,1),[x+24,0,z-136],[x,0,z-136],0x283f3c)
   if(i%2===0)tree(x,z,11+4*cos(i),0)
  }
  end()
 }
 // Control tower and four apron floodlights.
 box(70,10,-151,6,20,6,aluminum,0,concrete)
 for(let i=0;i<8;i++){
  const u=i*PI/4,v=u+PI/4,pt=(angle,y,r)=>[70+sin(angle)*r,y,-151+cos(angle)*r]
  quad(pt(u,20,4.7),pt(v,20,4.7),pt(v,24,5.74),pt(u,24,5.74),0x496379,3)
  pole(70+sin(u)*4.8,21.8,-151+cos(u)*4.8,.15,4.41,ink)
  box(70+sin(u)*4.48,21,-151+cos(u)*4.48,.81,.31,.78,glow,1)
 }
 pole(70,19.7,-151,11.1,1.6,teal);pole(70,24.38,-151,12.4,.81,ink)
 pole(70,26,-151,.15,6,ink);pole(70,29.11,-151,.37,.38,0xff3737,1)
 for(let x of [-54,-6,39,96]){
  pole(x,8,-169,.31,16,ink)
  box(x,16,-169,4,.29,.89,ink)
  for(let j=-1;j<=1;j++)box(x+j*1.22,15.8,-169,1.08,.49,.76,0xffecc4,1)
 }
 for(let x=50;x<220;x+=4){
  box(x,1.4,-136,.052,2.8,.052,ink)
  for(let y of [.39,1.37,2.62])box(x+2,y,-136,4,.036,.04,ink)
 }
 end()
}

// A second arrivals hall and two boarding rooms share a continuous,
// step-free aisle with the original terminal. Keep the crosswalk under
// cover all the way from baggage claim 01, past the observation lift.
function eastConcourse(a,{beam,solid,plaque,seatRow,carousel}){
 const {box,flat,pole,end,wood,concrete}=a
 const rust=0x984b32
 plaque(-21,3.14,-150.5,6.8,.97,'LONGWATER   /   3 + 4   ↑',-PI/2)
 plaque(-9,3.16,-153.5,4.86,.83,'1 + 2    /    EXIT  ↑',PI/2)
 flat(20,.099,-158.5,60,15,0xb1a695,9,concrete,18,5)
 flat(30,.099,-143.5,40,15,0xb1a695,9,concrete,12,5)
 flat(20,.11,-154.6,60,2.68,0x34515a)
 for(const s of [-1,1])flat(20,.115,-154.6+s*1.18,60,.08,gold)
 // Glazed perimeter, with an uninterrupted sightline to the apron.
 for(const [x,z,w,d] of [[20,-166,60,.2],[30,-136,40,.2],[0,-151,20,.2],[10,-143.5,.2,15],[50,-151,.2,30]]){
  box(x,.33,z,w,.46,d,teal)
  box(x,5.1,z,w,2.4,d,0x526f79,3)
  for(const h of [1.1,3.86,6.24])box(x,h,z,w,.095,d,ink)
  const n=Math.max(w,d)/5
  for(let i=0;i<=n;i++){
   const k=i*5-n*2.5
   box(x+(w>d?k:0),3.21,z+(d>w?k:0),.2,6.36,.2,ink)
  }
  solid(x,z,w,d)
 }
 // Laminated wood butterfly roof. The second bay stops short of Main St.
 for(let x=-10;x<50;x+=10){
  const d=x<10?15:30,z=-166+d/2
  for(let s of [-1,1]){
   beam(x+5,6.34,z,x+5+5*s,7.92,z,d+.2,.23,oak,9,wood)
   beam(x+5,6.54,z,x+5+5*s,8.12,z,d+.3,.13,ink)
   for(let v of [-166,z,-166+d])beam(x+5,6.06,v,x+5+5*s,7.64,v,.19,.37,teal)
   box(x+5+s*3,6.68,z,.12,.15,d,glow,1)
  }
  for(let v=-162;v<-166+d;v+=7){
   pole(x+5,5.54,v,.06,1.56,ink)
   pole(x+5,4.78,v,.87,.22,rust)
   pole(x+5,4.65,v,.79,.05,glow,1)
  }
 }
 plaque(30,4.87,-135.8,21,1.96,'P O R T   E L L I S    /    LONGWATER',0,'#184943')
 end()
 carousel(18,'02')
 box(40,2.78,-137.5,15,5.39,.55,teal)
 solid(40,-137.5,15,.55)
 plaque(40,4.07,-137.81,14,1.18,'LONGWATER   /   CONNECTIONS',PI)
 plaque(40,2.76,-137.81,14,.91,'MHR   /   MERCY HARBOR     •     3',PI,'#132d37','#ffdfa1')
 plaque(40,1.75,-137.81,14,.91,'BBR   /   BLACK BEAR     •     4',PI,'#132d37','#ffdfa1')
 for(const x of [37,43]){
  box(x,.66,-141,5.8,1.11,1.24,oak,9,wood)
  box(x,1.24,-141,5.91,.09,1.34,white)
  box(x+1,1.54,-141,.78,.53,.19,ink)
  solid(x,-141,5.91,1.34,1.31)
 }
 plaque(40,3.4,-142,9.4,.94,'TRANSFERS   /   CHECK IN',PI)
 for(const x of [12,48]){
  box(x,.51,-148,2,.84,4,rust)
  box(x,.92,-148,2.06,.16,4.08,oak)
  for(let i=-1;i<=1;i++)pole(x,1.39,-148+i*1.23,1.19,1.02,0x345436)
  solid(x,-148,2.06,4.08)
 }
 end()
 for(const [x,gate] of [[4,'3   /   MERCY HARBOR'],[36,'4   /   BLACK BEAR']]){
  for(let u of [x-8,x+10])for(let v of [-158.6,-162.6])seatRow(u,v)
  box(x,3.74,-165.65,9.3,1.49,.33,teal)
  plaque(x,3.74,-165.47,9.17,1.38,gate)
  for(let s of [-1,1]){
   box(x+s*1.93,1.51,-165.75,.13,3.03,.13,aluminum)
   flat(x+s*1.45,.126,-160.6,.075,10.2,gold)
  }
  box(x+4.6,.63,-161,3.6,1.06,1,teal)
  box(x+4.6,1.21,-161,3.7,.14,1.12,oak,9,wood)
  box(x+5.4,1.51,-161,.81,.51,.15,ink)
  solid(x+4.6,-161,3.7,1.12,1.28)
  plaque(x+4.6,2.94,-161,3.5,.64,'BOARDING')
  for(let s of [-1,1])box(x+4.6+s*1.4,4.78,-161,.07,3.58,.07,ink)
  flat(x,.093,-208,23,.16,gold)
  for(let j=0;j<5;j++)flat(x,.095,-217+j*4,.16,2.11,white)
  end()
 }
}

// Two remote stands beyond the Sound Loop taxi lane. Turnover follows
// the civic clock, including when a player skips across several departures.
export function concourseTraffic(push,person,kit,t,minute){
 const open=minute>=300&&minute<1350
 for(const [x,hours] of [[4,[7,13,19]],[36,[6,10,14,18,22]]]){
  if(!hours.some(h=>minute>=h*60-65&&minute<h*60))continue
  const pose=[x,.07,-210,0]
  for(const part of [kit.gear,kit.plane,kit.rotors[0]])push(part,...pose)
  push(kit.stairs,x-3.48,.07,-203.66,PI/2)
  person(x===4?7:10,x+4.6,-162.3,0,false,0,.12,false,true)
  for(let i=0;i<5;i++){
   person(i+10,x-9.78+i*.89,-158.6,PI,false,0,.63,true)
   person(i+17,x+3.92+i%2*1.1,-159.7+Math.floor(i/2)*1.18,PI,false,0,.12)
  }
 }
 if(!open)return
 for(let i=0;i<4;i++){
  const [x,y,z,a]=bagPose(t,i)
  push(kit.bags[i],x+36,y,z,a)
  // Separate eastbound and westbound walking lanes.
  const p=(t*1.17+i*23)%92,k=p<46?1:-1
  person([11,14,16,19][i],-6+Math.min(p,92-p),-154.6+k*.56,k*PI/2,true,1,.12)
 }
 person(minute<815?1:17,37,-139.7,PI,false,0,.12,false,true)
 person(minute<840?13:22,43,-139.7,PI,false,0,.12,false,true)
 person(28,19,-146.3,0,false,0,.12)
}

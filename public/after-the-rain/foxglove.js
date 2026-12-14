// Foxglove. An old fruit packhouse, a dairy, and the orchard lanes behind them.
// Local +Z faces the street for each glazed or timber frontage.
export function foxglove(api) {
 const {box,flat,wall,quad,tri,pole,facade,sign,tree,lamp,bench,wood,concrete,brick,
   paving,asphalt,white,steel,warm,black,win,end,block,house,stage,landmark}=api
 const {PI,sin,cos}=Math
 const west=-PI/2, ivory=0xf2e5ca, cedar=0xd49656, oxide=0xa13c30, spruce=0x254d44, slate=0x33434a
 // Keep perennial trees and building details stable when the town grows.
 let seed=421
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const path=(x,z,w,d)=>flat(x,.03,z,w,d,0xd8d4b9,5,paving,w/4,d/4)
 function beam(x,y,X,Y,z,b,d,col) {
  const q=b*.5/Math.hypot(x-X,y-Y),u=(y-Y)*q,v=(X-x)*q
  const pts=[[x-u,y-v],[X-u,Y-v],[X+u,Y+v],[x+u,y+v]]
  for(const h of [z-d/2,z+d/2])quad(...pts.map(p=>[...p,h]),col)
  for(let i=0;i<4;i++){
   let p=pts[i],r=pts[(i+1)%4]
   quad([...p,z-d/2],[...r,z-d/2],[...r,z+d/2],[...p,z+d/2],col,0,0,1,1,.77)
  }
 }
 function gable(w,d,eave,h,tone,trim) {
  const a=w/2,b=d/2,edge=eave-.55*h/a,tip=eave+h
  for(let s of [-1,1]){
   tri([-a,eave,s*b],[a,eave,s*b],[0,tip,s*b],tone)
   beam(0,tip+.04,s*(a+.55),edge,0,.17,d+1.45,slate)
   beam(0,tip-.035,s*(a+.55),edge-.07,b+.76,.22,.11,trim)
   box(s*(a+.49),edge,0,.17,.19,d+1.5,steel)
   for(let j=-b;j<=b;j+=1.3)beam(0,tip+.14,s*(a+.55),edge+.11,j,.05,.048,0x536066)
  }
  box(0,tip+.107,0,.23,.15,d+1.49,steel)
 }
 function orchard(x,z,n,m,dx=5.45) {
  for(let i=0;i<n;i++){
   let u=x+i*dx
   flat(u,-.005,z+(m-1)*2.5,2.77,m*5,0x735838,0,concrete,1,m)
   for(let k=0;k<m;k++){
    let v=z+k*5
    tree(u+rnd()*.6-.3,v+rnd()*.6,4.2+rnd()*1.5,(k+3*i)%5===0?1:2)
    if(k%3===0&&!api.clears(u-1,v))box(u-1,.93,v,.089,1.86,.09,0x937455)
   }
   if(!api.cleared.some(([X,Z,W,D])=>Math.abs(u-1-X)<W&&Math.abs(z+(m-1)*2.5-Z)<m*2.5+D))for(let y of [.84,1.62])box(u-1,y,z+(m-1)*2.5,.023,.023,m*5,0x52463c)
   end()
  }
 }
 // Apple crates. The top layer is individual fruit rather than a painted panel.
 function crate(x,y,z){
  box(x,y+.14,z,.89,.3,.62,0x956444,9)
  for(let s of [-1,1])for(let j=0;j<2;j++)box(x,y+.08+j*.16,z+.321*s,.94,.117,.038,0xcd975f,9)
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
   let u=x+i*.163,v=z+j*.162,c=rnd()<.78?0xd34422:0xe6a12a
   for(let k=0;k<6;k++){
    let a=k*PI/3,b=a+PI/3
    let p=[u+.079*cos(a),y+.318,v+.079*sin(a)],q=[u+.079*cos(b),y+.318,v+.079*sin(b)]
    tri(p,q,[u,y+.405,v],c,9,0,.9+.1*cos(a))
    tri(p,q,[u,y+.218,v],c,9,0,.65)
   }
  }
 }
 function silo(x,z,height){
  pole(x,height/2,z,4.78,height,0xbac2bc,3)
  for(let j=0;j<6;j++)pole(x,.45+j*(height-.62)/5,z,4.91,.135,0x556163)
  for(let k=0;k<22;k++){
   let a=k*PI/11,b=a+PI/11
   tri([x+2.62*cos(a),height,z+2.62*sin(a)],[x+2.62*cos(b),height,z+2.62*sin(b)],[x,height+1.61,z],0x8c9a9a,3,0,.83+.12*sin(a))
  }
  pole(x,height+1.64,z,.61,.38,slate)
  for(let j of [-1,1])box(x-2.54,height/2,z+j*.26,.078,height,.08,steel)
  for(let j=.4;j<height;j+=.42)box(x-2.55,j,z,.08,.067,.55,0x758286)
  block(x,z,2.15,2.15)
  end()
 }

 // Main street, reception plaza and walk-through cheese hall
 path(19,1,22,32)
 path(27,20,38,5.7)
 path(32,-4,4.2,39)
 end()
 landmark('Foxglove Creamery',12.3,9)
 facade(23,9,west,()=>{
  flat(0,.067,0,15,12,0xe7c499,9,wood,4,4)
  box(0,2.48,-6,15,5,.34,ivory,0,brick)
  for(let side of [-1,1]){
   box(side*7.42,2.48,0,.28,5,12,0xe4c9aa,0,brick)
   box(side*4.53,.38,6,5.99,.74,.28,spruce)
   box(side*4.53,3.93,6,5.99,2.1,.28,spruce)
   for(let i=0;i<5;i++){
    let x=side*(1.53+i*1.47)
    box(x,1.88,6,.099,2.4,.18,black)
    if(i<4)box(x+.736*side,2.39,6,1.48,.07,.16,black)
   }
   // Cheese racks with amber wheel stacks visible through the open glazing.
   for(let j=0;j<3;j++){
    let x=side*(1.35+j*2.15)
    box(x,1.57,-5.74,2.12,3,.26,0x432918,9)
    for(let k=0;k<5;k++){
     box(x,.49+k*.52,-5.41,2.1,.052,.62,0xd2924d,9)
     for(let a of [-.54,0,.54])box(x+a,.69+k*.52,-5.33,.46,.314,.39,[0xe9a23c,0xffdb8b,0xbe682c][(j+k)%3],9)
    }
   }
   for(let j of [-4,-.2,3.6]){
    box(side*7.15,2.44,j,.28,4.94,.28,0xc98146,9)
    beam(7.15*side,4.99,0,8.66,j,.24,.18,0xbd804b)
    beam(7.15*side,3.47,5.63*side,4.93,j,.17,.175,0x946839)
    let x=side*3.4
    box(x,3.9,j,.035,2,.035,steel)
    pole(x,2.93,j,.58,.23,0xb47433)
    pole(x,2.79,j,.556,.077,0xffdc99,1)
   }
   for(let j=0;j<3;j++)box(side*(1.4+j*2.36),1.6,8.86,.16,3.2,.16,0x603c29)
   for(let j=0;j<6;j++)box(side*(1+j*1.1),3.17,7.3,.076,.078,3.57,cedar)
   box(side*3.71,3.077,7.26,4.06,.047,.114,warm,1)
   bench(side*4.75,6.38)
  }
  for(let j of [-4,-.2,3.6])box(0,4.96,j,14.6,.23,.22,0xc1824e,9)
  box(0,4.12,6,3.1,1.77,.28,spruce)
  gable(15,12,4.95,3.84,spruce,ivory)
  api.precinct?.arcade(0,8.56,15.31,3.018,.83,2)
  box(0,3.26,7.5,15.75,.215,3.45,steel)
  box(0,3.09,9.15,15.75,.17,.16,cedar)
  sign(0,4.208,6.193,9.25,1.05,'F O X G L O V E    C R E A M E R Y','#203d36','#fff2d4',true)
  sign(0,3.68,-5.12,5.41,.69,'MILK    •    CHEESE    •    CIDER','#593622','#ffe5a1')
  // Split glazed clerestory
  for(let i=-4;i<=4;i++){
   let y=2.46-Math.abs(i)*.41
   wall(i*.824,5.26+y/2,6.06,.72,y,0xffcf86,2)
   box(i*.824,5.6,6.1,.73,.062,.077,slate)
  }
  box(0,.57,-2.62,10.3,1.08,1.32,0xdab781,9,wood)
  box(0,1.14,-2.62,10.6,.12,1.43,0x5c4740)
  for(let i=-4;i<=0;i++){
   pole(i*.86,1.33,-2.44,.55,.26,0xffcb72,9)
   if(i%2==0)pole(i*.86,1.61,-2.45,.46,.26,0xdb8d38,9)
  }
  for(let i=1;i<4;i++)crate(i*1.18,1.2,-2.65)
  box(-5.44,.54,1.78,1.39,.94,3.74,0x754423,9,wood)
  for(let k=0;k<3;k++)crate(-5.44,1.01,.76+k*.98)
 })
 block(29,9,.16,7.5)
 for(let k of [-1,1]){
  block(23,9+k*7.42,6,.14)
  block(17,9+k*4.53,.14,3)
  block(16.36,9+k*4.75,.38,1)
  for(let j=0;j<3;j++)block(14.14,9+k*(1.4+j*2.36),.08,.08)
 }
 block(25.62,9,.71,5.3)
 block(21.22,3.56,1.87,.7)
 lamp(10.3,2.3);lamp(10.3,16.4)
 end()

 // A civic clock perched above the old red-brick post office.
 facade(20,-7,west,()=>{
  box(0,3.72,0,12.28,7.55,11.78,white,0,brick)
  box(0,7.61,0,12.83,.35,12.28,slate)
  box(0,4,6.17,12.4,.31,.86,ivory)
  for(let i=-2;i<=2;i++){
   wall(i*2.34,5.75,5.95,1.64,2.16,white,2,win[0],.125,.125,(i+3)/8,.25)
   wall(i*2.34,1.72,5.95,1.95,2.8,white,2,win[1],.125,.125,(i+3)/8,.625)
   box(i*2.34,4.63,6,1.95,.13,.4,ivory)
  }
  sign(0,3.49,6.13,5.32,.65,'F O X G L O V E   /   P O S T','#6c2826','#ffecbc')
  box(0,9.71,3.65,4.74,4.61,4.42,ivory,0,concrete)
  box(0,12.01,3.65,5.1,.29,4.78,spruce)
  for(let i=0;i<4;i++){
   const p=[[-2.63,6.14],[2.63,6.14],[2.63,1.16],[-2.63,1.16],[-2.63,6.14]]
   tri([p[i][0],12.17,p[i][1]],[p[i+1][0],12.17,p[i+1][1]],[0,15.49,3.65],spruce,0,0,.95-i*.11)
  }
  pole(0,15.96,3.65,.091,1.18,steel)
  for(let j=0;j<32;j++){
   let a=j*PI/16,b=(j+1)*PI/16
   tri([1.53*cos(a),9.88+1.53*sin(a),5.92],[1.53*cos(b),9.88+1.53*sin(b),5.92],[0,9.88,5.92],0xffdfa3,9)
   if(j%8===0)box(1.3*cos(a),9.88+1.3*sin(a),5.97,.13,.13,.05,slate)
  }
  beam(0,9.88,.48,10.55,6,.116,.08,slate)
  beam(0,9.88,-1.08,9.47,6,.085,.08,slate)
 })
 block(20,-7,5.89,6.14)
 end()
 // The original orchard packing shed has sliding doors, a roof lantern,
 // cross ties, a sheltered loading platform and twin milk tanks behind it.
 function barn(x,z,angle=0){
  facade(x,z,angle,()=>{
   box(0,2.87,0,15.8,5.82,23.6,0xe47961,0,wood)
   box(0,.32,0,16,.66,23.85,0x99938a,0,concrete)
   gable(15.8,23.6,5.75,4.66,oxide,ivory)
   for(let s of [-1,1]){
    box(s*7.92,3,11.84,.26,6.12,.31,ivory)
    box(s*1.61,2.47,11.93,3.14,4.91,.12,0x79352a)
    for(let y of [.37,4.76])box(s*1.61,y,12.07,3.17,.13,.18,ivory)
    for(let k of [-1,1])beam(s*1.61-1.46,2.57-2.22*k,s*1.61+1.46,2.57+2.22*k,12.08,.15,.102,ivory)
    box(s*3.26,2.43,12.02,.19,4.86,.23,ivory)
    wall(5.61*s,3.32,11.91,2.68,1.71,white,2,win[1],.125,.125,.625,.25)
    for(let j=-4;j<=4;j++){
     box(s*7.93,2.91,j*2.54,.125,5.62,.082,0x7b3629)
     box(s*7.94,3.9,j*2.54+1.12,.087,1.31,1.84,0x27363c,3)
     box(s*8.02,3.9,j*2.54+1.12,.084,1.31,.082,ivory)
    }
   }
   box(0,5.12,12.03,14.5,.19,.18,steel)
   sign(0,6.4,11.97,7.34,.96,'W I L D   P E A R   /   D A I R Y','#772e24','#fff2d4',true)
   box(0,10.68,0,2.87,2.3,4.12,ivory)
   box(0,11.87,0,3.25,.27,4.59,spruce)
   for(let i=0;i<5;i++)box(0,10.65+i*.186,0,2.89,.104,4.14,slate)
  })
  if(angle)block(x,z,11.86,8)
  else block(x,z,8,11.86)
  end()
 }
 barn(34,34,west)
 silo(40,46,14.8);silo(46,46,12.3)
 path(18.5,34,7.6,9.9)
 landmark('Wild Pear Dairy',17,34)
 // Pressure-treated rails and orchard yards
 function fence(x,z,n){
  for(let i=0;i<=n;i++)box(x+i*3.5,.66,z,.157,1.36,.157,0x9d8160)
  for(let y of [.46,1.06])box(x+n*1.75,y,z,n*3.5,.135,.09,0xb59972)
  block(x+n*1.75,z,n*1.75,.05)
 }
 fence(51,22,14);fence(51,46,14)
 for(let i=0;i<10;i++){
  let x=56+i*5.8
  let z=27+rnd()*12;if(!api.clears(x,z,1))pole(x,.845,z,1.68,1.66,0xb28e47,0,PI/2)
 }
 end()
 for(let i=0;i<6;i++){
  const z=-8+i*4.71
  tree(35.5,z,8+rnd()*4,i%2?1:2)
 }
 flat(76,.025,1,81,3.6,0xae9a76,0,concrete,18,1)
 end()
 orchard(41,-12,10,3,7.3)
 orchard(41,6,10,3,7.3)
 // Apple lane, the rural extension and the upper foothills.
 flat(59,.026,-55,6,58,0x9a9485,6,asphalt,2,10)
 flat(61,.029,-79,106,5,0xb6a487,0,concrete,26,1)
 for(let x of [12,34,63,83,108])tree(x,-82,9+rnd()*5,1)
 fence(11,-30,10);fence(67,-30,10)
 end()
 orchard(14,-72,6,8,6.7)
 orchard(68,-72,6,8,7.6)
 landmark('Apple Lane',59,-51)
 for(let i=0;i<3;i++)house(22+i*34,-94,0,i%3,.91)
 for(let j=0;j<14;j++){
  tree(13+j*7.5,-106,10+rnd()*7,0)
  tree(116,-96+j*10,9+rnd()*10,0)
 }
 end()
 // A rail opening gradually brings a small, covered farmers' market
 // to the forecourt without displacing the original dairy.
 if(stage>=1){
  for(let i=0;i<stage;i++){
   let z=26+i*8.36
   facade(12,z,west,()=>{
    const tint=[oxide,spruce,0xb47d41][i]
    for(let k of [-1,1]){
     beam(0,3.38,k*3.08,2.46,0,.12,3.72,tint)
     for(let u of [-1,1])box(k*2.62,1.27,u*1.41,.11,2.56,.11,0x7e6346)
    }
    box(0,.54,0,4.79,1.04,1.31,0xbb9b69,0,wood)
    box(0,1.086,0,5,.115,1.46,0xb7834b)
    for(let j of [-1.7,-.55,.55,1.7])crate(j,1.15,.17)
    sign(0,2.2,1.57,3.8,.56,'F O X G L O V E    •    M A R K E T','#25372c','#f2dbbe')
    box(0,2.88,0,.16,.08,2.86,warm,1)
   })
   block(12,z,.75,2.56)
   end()
  }
 }

 // West of the railway, an older ribbon of houses meets a pasture.
 flat(-72,.02,12,4,194,0xbab096,6,asphalt,1,37)
 for(let z of [-7,12,32,84]){
  path(-68.5,z,3.6,2.1)
  tree(-54,z+4.86,6+rnd()*5,2)
 }
 for(let i=0;i<17;i++)tree(-113,-12+i*7,12+rnd()*8,0)
 fence(-106,-11,8);fence(-106,43,8);fence(-106,67,8)
 end()
 for(let z of [-7,12,32,84])house(-61,z,west,(z===32?1:2),.99)
 landmark('Milk Road',-72,12)
 for(let j=0;j<12;j++){
  let z=-94+j*5.71
  tree(-109,z,13+rnd()*7,0)
  tree(-22,z,7+rnd()*7,0)
 }
 flat(-51,.025,-61,4.5,62,0x95846a,0,concrete,1,13)
 end()
 barn(-92,-52)
 silo(-103,-47,12.3)
 orchard(-68,-99,2,13,8)
 orchard(-44,-99,3,13,7.6)
}

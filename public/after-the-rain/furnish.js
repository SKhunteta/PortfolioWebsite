// Upholstery, accent, rug, wood, wall, linen. Colours vary independently of
// the room's use, so two musicians need not share a sofa or a floor plan.
const palettes=[
 [0x385d59,0xe4aa59,0x9c5144,0x855539,0xddd2bc,0xe8ddbe],
 [0x374961,0xea8061,0x657d94,0x6b4636,0xe2d5cb,0xf8edda],
 [0xbc653d,0x3b7370,0xe0ad75,0xbd8251,0xe9d4b9,0xffe6c9],
 [0x745161,0xd39181,0x505069,0x573c32,0xd8c1b5,0xeedac8],
 [0x40664e,0xb76a3c,0xb49c69,0x785a43,0xd2d3bd,0xe9e7d5],
 [0x466687,0xd6a856,0x9f5538,0x5b3e2e,0xcacdd0,0xe0e6e9],
 [0xbf9148,0x9e443e,0x355655,0xa56b44,0xe6d2b6,0xffecd0],
 [0x7b4033,0x7ba39d,0x787777,0x644234,0xdbd7c9,0xe9e3d8]
]
export const paletteFor=home=>palettes[home.palette]
const {sin,cos,PI,min,max}=Math
const ink=0x232733,brass=0xd19753,paper=0xf9efda,red=0xba4c3b
const books=[0xa0503f,0x184b54,0xe5c379,0x465e83,0x737752,0xeeebc7,0x954455]
export function furnish(home,{X,Z,B,O,L,solid,corner}){
 const {theme,seed,seat,light,rug,art,kids,people,second}=home
 const [fabric,accent,wool,timber,,linen]=paletteFor(home)
 const flip=home.reverse?-1:1
 const color=i=>books[(i+(seed>>>8))%books.length]
 // All table and chair coordinates are measured from the floor. The aisle
 // in the middle is kept clear for walking and the cat's existing route.
 const rect=(x,z,w,d,h,k=timber)=>{
  B(x,h-.04,z,w,.08,d,k)
  for(const a of [-1,1])for(const b of [-1,1])B(x+a*(w/2-.07),h/2,z+b*(d/2-.07),.064,h-.06,.064,timber)
 }
 const mug=(x,y,z,k)=>{
  O(x,y+.075,z,.131,.15,k);O(x,y+.152,z,.107,.006,0x49251c)
  B(x+.079,y+.084,z,.064,.066,.034,k)
 }
 function stack(x,y,z,n){
  for(let j=0;j<n;j++){
   B(x+.013*(j%2),y+.022+j*.046,z,.31,.044,.22,color(j))
   B(x+.013*(j%2),y+.022+j*.046,z-.004,.294,.032,.22,paper)
  }
 }
 function plant(x,y,z,h,k=0xad5e3f){
  O(x,y+h*.13,z,h*.31,h*.26,k);O(x,y+h*.26,z,h*.34,.052,k)
  O(x,y+h*.28,z,h*.29,.015,0x472c26)
  O(x,y+h*.54,z,.022,h*.54,0x43613c)
  for(let i=0;i<7;i++){
   const a=i*2.4
   L(x+h*.105*sin(a),y+h*(.47+i*.058),z+h*.095*cos(a),h*.14,h*.39,h*.18,
    [0x38604a,0x6b8d51,0x284e40][i%3],-.9*sin(a))
  }
 }
 function chair(x,z,w,side){
  rect(x,z,w,.79,.37)
  B(x,.426,z,w,.16,.79,fabric)
  B(x+side*(w/2-.09),.738,z,.19,.62,.81,fabric)
  for(const j of [-1,1])B(x,.54,z+.39*j,w,.24,.107,timber)
  L(x+.16*side,.673,z,.28,.41,.47,accent,.21*side)
 }
 function lamp(x,z){
  O(x,.045,z,.38,.09,ink);O(x,.83,z,.034,1.62,brass)
  if(light===0)O(x,1.59,z,.49,.42,linen,1)
  else if(light===1)L(x,1.63,z,.41,.46,.41,0xffd694)
  else for(let i=0;i<3;i++)O(x,1.42+i*.155,z,.46-.07*i,.135,accent)
  solid(x,z,.4,.4)
 }
 // Lounge. Two armchairs, a chaise, a daybed or a deep buttoned sofa.
 const side=-flip,sx=side*(X-.69),sz=.93,tx=side*(X-1.96)
 const length=min(2.48,2*Z-3.75),compact=X<3.6||Z<3.65
 const mx=side*(X/2+.27),mw=min(2.94,X-.68),md=length+.44
 if(rug===1){
  for(let j=0;j<4;j++)O(mx,.012+.004*j,sz,min(mw,md)-.17*j,.012,[accent,wool,linen,wool][j])
 }else{
  B(mx,.012,sz,mw,.02,md,wool)
  for(let j of [-1,1])for(let k=0;k<3;k++)B(mx,.026,sz+j*(md/2-.07-.061*k),mw,.006,.027,k===1?linen:accent)
  if(rug===2)for(let i=-3;i<=3;i++)B(mx+i*mw/8,.027,sz,.053,.005,md-.48,linen)
  if(rug===3)for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)B(mx+i*mw/6,.028,sz+j*md/5,mw*.127,.006,md*.139,(i+j)%2?accent:fabric)
 }
 if(seat===0){
  for(const j of [-1,1]){
   const z=sz+j*length*.27
   chair(sx,z,.86,side);solid(sx,z,.86,.91)
  }
 }else{
  solid(sx,sz,1,length)
  rect(sx,sz,.94,length,.29)
  const height=seat===2?.54:.94
  B(sx+.4*side,height/2+.19,sz,.21,height-.14,length,fabric)
  const n=seat===3?3:2
  for(let i=0;i<n;i++){
   const z=sz+length*((i+.5)/n-.5)
   B(sx-.095*side,.383,z,.78,.208,length/n-.025,fabric)
   if(seat===3)B(sx+.255*side,.724,z,.217,.53,length/n-.032,fabric)
   L(sx+.103*side,.659,z,.31,.46,.47,i===0?accent:linen,side*.35)
  }
  if(seat===1&&!compact){
   B(sx-.713*side,.32,sz+.72,.88,.34,.81,fabric)
   solid(sx-.713*side,sz+.72,.88,.81)
  }
  if(seat===2)B(sx-.078*side,.502,sz+.51,.864,.026,.54,accent)
  else for(const j of [-1,1])B(sx,.5,sz+j*(length/2-.05),.95,.43,.12,fabric)
 }
 if(!compact){
  const z=sz-(seat===1?.36:0)
  if(seed&1){
   O(tx,.235,z,.29,.4,timber);O(tx,.444,z,.91,.08,timber)
   solid(tx,z,.91,.91)
  }else{
   rect(tx,z,.77,1.13,.484);solid(tx,z,.77,1.13)
   B(tx,.194,z,.69,.039,1.03,timber);stack(tx,.214,z,2)
  }
  if(!home.staged){stack(tx,.485,z+.13,1+seed%3);mug(tx,.485,z-.19,accent)}
 }
 if(Z>3.8)lamp(sx,sz-length/2-.34)
 // A salon wall, a woven hanging or a single panoramic print. Leave glass clear.
 if(side<0||!corner){
  const wall=(i,h,z,H,d,k)=>B(side*(X-i),h,z,.02,H,d,k)
  if(art===0){
   for(let j=0;j<12;j++){
    const z=sz-.66+j*.12,h=1.12+.21*cos(j*.83)
    wall(.098,2.46-h/2,z,h,.122,[fabric,accent,wool,linen][j%4])
   }
   wall(.132,2.49,sz,.053,1.72,timber)
  }else{
   const count=art===1?1:3,w=2.06/count
   for(let i=0;i<count;i++){
    const z=sz+(i-(count-1)/2)*w
    wall(.11,1.88,z,1.04,w-.046,ink);wall(.13,1.88,z,.986,w-.099,linen)
    wall(.15,1.88,z,.84,w-.205,color(i+1))
    L(side*(X-.17),2.024,z,.022,.24,.24,accent)
    for(let k=0;k<5;k++)wall(.17+k*.005,1.5+k*.052,z,.064,w-.21,k%2?fabric:wool)
   }
  }
 }
 // The other half of the room reflects what this household does at home.
 const x=flip*(X/2+.24),z=Z-1.5,w=min(2.28,X-1)
 const desk=(width=w,h=.79,d=.77)=>{
  rect(x,z,width,d,h);solid(x,z,width,d)
 }
 function stool(){
  if(Z<3.6)return
  O(x,.23,z-.84,.095,.46,ink);O(x,.48,z-.84,.51,.088,accent)
  O(x,.055,z-.84,.47,.04,ink);solid(x,z-.84,.52,.52)
 }
 function row(cx,y,cz,width,k){
  const n=Math.floor(width/.093)
  for(let i=0;i<n;i++){
   const h=.18+((i*7+k+seed)%11)*.009
   B(cx+width*((i+.5)/n-.5),y+h/2,cz,width/n-.008,h,.20,color(i+k))
   if(i%3===0)B(cx+width*((i+.5)/n-.5),y+.065,cz-.102,width/n-.01,.025,.009,brass)
  }
 }
 if(theme==='library'){
  const wide=w*.67,cx=x+flip*(w-wide)/2
  solid(cx,z,wide,.42)
  B(cx,1.11,z+.16,wide,2.22,.06,timber)
  for(const j of [-1,1])B(cx+j*(wide/2-.03),1.11,z,.067,2.22,.4,timber)
  for(let k=0;k<=6;k++){
   const h=.077+k*.35
   B(cx,h,z,wide,.054,.4,timber)
   if(k<6)row(cx,h+.028,z-.065,wide-.14,k)
  }
  if(!compact){
   const ax=x-flip*.25
   chair(ax,z-1.16,.88,flip);solid(ax,z-1.16,.88,.93)
   stack(x-flip*.91,.02,z,6)
  }
 }else if(theme==='records'){
  // A stereo with walnut speakers, a turntable and a row of record sleeves.
  desk(w,.78,.67)
  for(let i=0;i<3;i++){
   const u=x+(i-1)*w*.3
   B(u,.18,z,w*.3,.06,.61,timber)
   for(let j=0;j<12;j++)B(u+(j-5.5)*w*.023,.427,z,w*.021,.42,.49,color(i+j))
  }
  for(const j of [-1,1]){
   const u=x+j*(w/2-.217)
   B(u,1.33,z,.41,1.08,.47,timber)
   B(u,1.33,z-.244,.37,1.029,.028,ink)
   for(const h of [1.06,1.42,1.706]){
    const d=h>1.6?.123:.277
    L(u,h,z-.276,d,d,.044,0x4b5157)
    L(u,h,z-.3,d*.44,d*.44,.044,ink)
   }
  }
  B(x,.84,z,.78,.12,.57,ink)
  O(x-.064,.92,z,.49,.04,0x242532);O(x-.064,.944,z,.165,.01,red)
  B(x+.199,.967,z,.023,.043,.39,brass)
  if(!compact){
   const u=x+flip*.54
   chair(u,z-1.21,.85,flip);solid(u,z-1.21,.85,.91)
  }
 }else if(theme==='music'){
  const width=min(w,1.74)
  solid(x,z,width,.75)
  B(x,.648,z+.14,width,1.29,.37,ink);B(x,1.31,z+.14,width+.06,.07,.45,timber)
  B(x,.715,z-.17,width,.1,.4,ink)
  for(const j of [-1,1])B(x+j*(width/2-.05),.38,z-.28,.085,.76,.097,ink)
  for(let i=0;i<35;i++){
   const u=x+width*((i+.5)/35-.5)
   B(u,.786,z-.22,width/35-.004,.045,.27,paper)
   if(![2,6].includes(i%7))B(u+width/70,.829,z-.17,width/62,.047,.16,ink)
  }
  for(const j of [-1,1]){
   B(x+j*.136,1.051,z-.074,.261,.346,.019,paper)
   for(let i=0;i<12;i++)B(x+j*.136,.947+i*.018,z-.087,.211,.006,.012,ink)
  }
  if(!compact){rect(x,z-.88,.9,.44,.48,accent);solid(x,z-.88,.9,.44)}
  if(people>1)stack(x+.46,1.35,z+.11,3)
 }else if(theme==='garden'){
  for(let j=0;j<3;j++){
   const u=x+w*((j+.5)/3-.5),h=[.43,.78,.25][j]
   rect(u,z,w/3-.03,.67,h)
   plant(u,h,z,[.89,1.29,1.06][j],j===1?linen:accent)
  }
  solid(x,z,w,.69)
  for(const j of [-1,1]){
   const u=x+j*w*.33,h=1.62+j*.14
   O(u,(h+3)/2,z,.018,3-h,ink);plant(u,h,z,.62,timber)
  }
  if(!compact){
   rect(x,z-1.1,1.47,.56,.72);solid(x,z-1.1,1.47,.56)
   for(let i=-2;i<=2;i++)plant(x+i*.26,.72,z-1.1,.38+.07*(i%2))
  }
 }else if(theme==='kitchen'){
  desk(w,.92,.95)
  B(x,.44,z+.12,w-.16,.83,.61,fabric)
  for(let i=-1;i<=1;i++){
   B(x+i*w*.29,.49,z-.2,w*.27,.71,.056,timber)
   B(x+i*w*.29,.72,z-.235,.19,.028,.04,brass)
  }
  B(x-.24,.948,z,.76,.057,.53,linen)
  for(let j=-1;j<=1;j++)L(x-.24+j*.214,1.052,z,.207,.16,.397,0xd99546)
  O(x+.435,1.035,z-.115,.319,.23,accent);O(x+.435,1.16,z-.115,.35,.054,paper)
  B(x+.385,1.298,z-.115,.043,.34,.04,timber)
  for(let j=0;j<3;j++){
   O(x+.2*j,1.069,z+.31,.16,.297,linen)
   O(x+.2*j,1.228,z+.31,.173,.038,timber)
  }
  stool()
 }else if(theme==='studio'){
  // An easel facing the doorway, with the Sound in progress.
  solid(x,z,1.24,.59)
  for(const j of [-1,1])B(x+j*.39,1,z,.07,2,.09,timber)
  B(x,1.95,z,.08,.96,.09,timber)
  B(x,.88,z-.09,1.26,.083,.25,timber)
  B(x,1.5,z-.092,1.08,1.16,.05,paper)
  B(x,1.5,z-.121,.948,1.02,.016,0x90b4bf)
  L(x+.196,1.76,z-.136,.228,.228,.02,0xffcd87)
  for(let i=0;i<20;i++){
   const h=.15+.16*(1+sin(i*.34))+.103*cos(i*.8)
   B(x+(i-9.5)*.047,1+h/2,z-.145,.048,h,.021,fabric)
  }
  B(x,1.107,z-.159,.948,.235,.021,0x456276)
  for(let i=0;i<6;i++)B(x+.204,1.015+i*.036,z-.173,.14+.042*sin(i),.009,.01,linen)
  if(!compact){
   rect(x,z-.97,1.46,.48,.64);solid(x,z-.97,1.46,.48)
   for(let i=0;i<5;i++)O(x+.16*i-.55,.71,z-.97,.132,.14,color(i))
   O(x+.435,.777,z-.97,.166,.274,linen)
   for(let i=-2;i<=2;i++)B(x+.435+.026*i,.958+.03*i,z-.97,.019,.349,.02,timber)
  }
 }else if(theme==='photos'){
  desk()
  for(const j of [-1,1])B(x+j*w*.45,1.46,z+.29,.037,1.39,.04,timber)
  for(let k=0;k<2;k++){
   const h=1.59+.48*k
   B(x,h,z+.29,w*.92,.017,.021,ink)
   for(let i=-2;i<=2;i++){
    const u=x+i*w*.17
    B(u,h-.152,z+.26,w*.15,.298,.019,paper)
    B(u,h-.133,z+.246,w*.13,.212,.013,color(i+3*k+3))
    B(u,h-.201,z+.234,w*.13,.076,.013,0x234055)
    L(u+.04,h-.107,z+.232,.047,.047,.012,0xffdd90)
    for(let l=-1;l<=1;l++)B(u+l*.049,h-.163,z+.223,.047,.095+.032*sin(i+l),.011,0x364749)
    B(u,h,z+.237,.039,.078,.037,brass)
   }
  }
  B(x,.919,z-.11,.418,.24,.213,ink);B(x,.99,z-.108,.44,.038,.235,linen)
  L(x,.921,z-.24,.21,.21,.23,ink);L(x,.921,z-.343,.135,.135,.021,0x344f66)
  stack(x-.57,.79,z,2);stool()
 }else{
  desk(w,.87)
  B(x,1.41,z+.29,w,.99,.058,timber)
  for(let j=0;j<3;j++){
   const h=1.032+j*.315
   B(x,h,z+.188,w,.046,.21,ink)
   for(let i=-3;i<=3;i++)B(x+w*i*.13,h+.107,z+.164,w*.113,.157,.159,color(i+j+3))
  }
  // A scale model of the Sound Line on a cutting mat.
  B(x,.886,z-.164,w*.88,.025,.33,0x285449)
  for(const j of [-1,1])B(x,.914,z-.164+j*.053,w*.84,.029,.018,brass)
  for(let i=-1;i<=1;i++){
   const u=x+i*.406
   B(u,1.008,z-.164,.387,.147,.127,linen)
   B(u,1.03,z-.232,.37,.061,.014,ink)
   B(u,.972,z-.232,.38,.021,.014,red)
  }
  stool()
 }
 // Additional household members leave belongings even if they don't own
 // the main work area. The children's play space stays outside the aisle.
 if(kids&&!compact){
  const u=flip*(X-.57),v=-.82
  solid(u,v,.73,.76)
  O(u,.025,v,.83,.031,accent)
  for(let j=-1;j<=1;j++)for(let i=0;i<2-j;i++)
   B(u+.162*j,.12+.161*i,v+.07*j,.157,.159,.157,color(i+j+1))
  L(u,.15,v-.235,.237,.237,.237,red)
 }
 if(!home.staged&&second){
  const u=-X+1.816,v=-Z+.39
  if(second==='garden')plant(u,.953,v,.58)
  else if(second==='library'||second==='studio')stack(u,.953,v,3)
  else for(let i=0;i<2;i++)mug(u+.21*i,.953,v,accent)
 }
 // Pendants over the seating area, well above the walking camera.
 const px=side*(X/2+.36)
 for(let i=0;i<light+1;i++){
  const h=2.24+.154*sin(seed+i),u=px+(i-light/2)*.43
  O(u,(h+3)/2,sz,.016,3-h,ink)
  if(light===0)O(u,h,sz,.65,.31,fabric)
  else L(u,h,sz,.274,.331,.274,linen)
  O(u,h-.17,sz,.123,.056,0xffd389,1)
 }
}

// Stillwater • the old power canal and the red footbridge
export function stillwater(api){
 const {box,flat,wall,quad,tri,pole,facade,sign,tree,lamp,bench,table,wood,concrete,brick,paving,asphalt,win,end,rand,pick,block,house,field,stage,landmark}=api
 const {sin,cos,PI,hypot}=Math
 const iron=0x34464a,rust=0xb55632,timber=0x9b653e,brass=0xc89756,slate=0x273136
 const cream=0xe6dec8,light=0xffdca5,white=0xffffff
 // Rectangular timber or steel beam cut along a slope. Keep its broad face
 // separately lit so the section reads even beneath a covered bridge.
 function beam(x,y,z,X,Y,Z,w,d,c){
  const u=X-x,v=Y-y,r=Z-z
  const l=hypot(u,r),h=hypot(l,v)
  const dx=l?u/l:1,dz=l?r/l:0
  function p(t,a,b){
   return [x+t*u+(a*dx*v/h*w-b*dz*d)*.5,y+t*v-a*l*w/h*.5,z+t*r+(a*dz*v/h*w+b*dx*d)*.5]
  }
  for(let i of [-1,1]){
   quad(p(0,-1,i),p(0,1,i),p(1,1,i),p(1,-1,i),c,0,0,1,1,.84)
   quad(p(0,i,-1),p(0,i,1),p(1,i,1),p(1,i,-1),c,0,0,1,1,i>0?.56:1)
  }
 }
 function wheel(x,z){
  const y=2.19,R=2.19,N=20
  const pt=(a,r,d)=>[x+d,y+r*cos(a),z+r*sin(a)]
  pole(x,y,z,.41,2.34,iron,0,PI/2)
  for(let k=0;k<N;k++){
   const a=2*PI*k/N,b=a+2*PI/N
   for(let d of [-.81,.81]){
    quad(pt(a,R,d),pt(b,R,d),pt(b,R-.27,d),pt(a,R-.27,d),timber)
    quad(pt(a,R,d),pt(b,R,d),pt(b,R,d*.87),pt(a,R,d*.87),slate)
    if(k%2===0)beam(...pt(a,.08,d),...pt(a,R-.04,d),.134,.132,timber)
   }
   quad(pt(a,R+.13,-.89),pt(a,R+.13,.89),pt(a,R-.4,.89),pt(a,R-.4,-.89),0xbe8954)
   quad(pt(a,R+.13,-.89),pt(a,R+.13,.89),pt(a+.032,R+.13,.89),pt(a+.032,R+.13,-.89),slate)
  }
 }
 // The millrace winds between concrete quay walls. Side paths and three
 // crossings remain traversable on foot in every growth phase.
 flat(40.5,-.37,-24.5,17.12,175.1,0x2f524b,7)
 for(const x of [31.8,49.2]){
  box(x,-.34,-24.5,.46,.85,175,0x8b867a,0,concrete)
  for(const z of [-112,63])box(40.5,-.38,z,17,.86,.15,iron)
 }
 for(const [a,b] of [[-112,-25.5],[-16.5,9.77],[14.23,52.5],[61.5,63]]){
  block(40.5,(a+b)*.5,8.45,(b-a)*.5)
  for(const x of [30.1,50.9])flat(x,.021,(a+b)*.5,3.5,b-a,0xa58365,5,wood,1,(b-a)/4)
 }
 end()
 for(const [a,b] of [[-106,-26],[-16,9.65],[14.35,52]]){
  for(const x of [31.6,49.4]){
   for(const y of [.58,1.08])box(x,y,(a+b)*.5,.084,.093,b-a,iron)
   const n=Math.ceil((b-a)/2.9)
   for(let j=0;j<=n;j++)box(x,.56,a+(b-a)*j/n,.135,1.08,.135,iron)
   for(let j=a+3;j<b;j+=22)lamp(x,j,3)
  }
  end()
 }
 for(const z of [-21,57]){
  for(let k of [-1,1]){
   const edge=z+k*4.62
   box(40.5,-.18,edge,17,.45,.23,0x87877c)
   for(const y of [.55,1.06])box(40.5,y,edge,17,.085,.1,iron)
   for(let i=0;i<9;i++)box(32+i*2.125,.54,edge,.14,1.1,.14,iron)
  }
  end()
 }
 // Paired bowstring trusses, old red oxide paint, timber deck, underlit rails.
 landmark('Red Bridge',40.5,12)
 flat(40.5,.064,12,18.5,4.6,0xbd9e87,5,wood,5,1)
 for(const z of [9.77,14.23]){
  box(40.5,-.093,z,18.5,.41,.22,slate)
  box(40.5,1.16,z,18.5,.1,.15,rust)
  box(40.5,1.074,z,18.5,.034,.132,light,1)
  for(const y of [.34,.62,.89])box(40.5,y,z,18.5,.046,.046,iron)
  for(let j=0;j<=10;j++){
   let x=31.25+j*1.85,y=1.48+3.12*sin(j*PI/10)
   box(x,y*.5,z,.129,y,.18,rust)
   box(x,y,z,.45,.39,.26,rust)
   if(j<10){
    const h=1.48+3.12*sin((j+1)*PI/10)
    beam(x,y,z,x+1.85,h,z,.24,.23,rust)
    beam(x,j<5?y:1.16,z,x+1.85,j<5?1.16:h,z,.132,.125,iron)
   }
   if(j===0||j===10)lamp(x,z,3.7)
  }
 }
 end()
 for(let i of [-47,31]){
  // Boomed logs caught against the old floating catwalk.
  box(45.1,-.245,i,5.7,.23,10.4,0x684f40)
  for(let j=0;j<8;j++){
   let x=42.61+j*.72
   facade(x,i,PI/2,()=>{
    pole(0,.028,0,.66,9.9,0x7f5738,0,PI/2)
    for(let k of [-1,1])pole(k*4.96,.028,0,.55,.022,0xbe8e60,0,PI/2)
   })
  }
  for(let k of [-1,1]){
   box(45.1,.38,i+k*3.7,5.78,.05,.13,iron)
   pole(41.2,.34,i+k*4.89,.46,1.49,timber)
  }
  end()
 }
 // Walk into a vaulted hall. The sluice wheel remains in place when
 // carpenters move out to make room for a community print shop and café.
 landmark('Sluice Mill',59.4,7)
 flat(60,.029,-1,15.7,21.8,0xbbb5ab,5,concrete,3,4)
 flat(60,.04,12,16,5.3,0xdbccad,5,paving,4,1)
 flat(60,.016,-.62,20,29.5,0xb8b1a4,5,asphalt,4,6)
 box(60,3.85,-11.65,15.6,7.74,.34,cream,0,brick)
 block(60,-11.65,7.8,.17)
 for(const k of [-1,1]){
  const x=60+k*7.63
  box(x,3.86,-.9,.34,7.76,21.8,cream,0,brick)
  block(x,-.9,.17,10.9)
  box(60+k*4.82,3.86,9.82,6.03,7.76,.34,cream,0,brick)
  block(60+k*4.82,9.82,3.015,.17)
  box(60+k*1.9,2.12,10,.26,4.3,.36,slate)
  box(60+k*4.88,2.25,10.01,4.84,3.21,.1,slate)
  wall(60+k*4.88,2.25,10.1,4.58,3,white,2,win[1],.25,.125,.125,.25)
  box(60+k*4.88,.62,10.14,4.94,.15,.35,cream)
  const u=60+8.49*k
  quad([60,11.28,-12.4],[u,7.46,-12.4],[u,7.46,10.97],[60,11.28,10.97],0x435453,0,concrete,2,5)
  for(let j=0;j<8;j++){
   const z=10.66-3.2*j
   beam(60,11.29,z,u,7.47,z,.1,.099,iron)
   beam(60,11.06,z,u,7.24,z,.26,.18,timber)
   box(x,3.76,z,.48,7.62,.26,0x694630)
  }
  for(let j=0;j<5;j++)facade(x,7.65-j*4.05,k*PI/2,()=>{
   for(const side of [-1,1]){
    box(0,4.08,side*.205,3.23,4.92,.09,slate)
    wall(0,4.08,side*.27,3.01,4.71,white,2,win[1],.25,.25,j*.125,.25)
    box(0,1.6,side*.36,3.4,.14,.48,0x978778)
   }
  })
 }
 box(60,5.96,9.82,3.84,3.48,.34,cream,0,brick)
 for(const z of [-11.65,9.98]){
  tri([52.2,7.69,z,0,1],[67.8,7.69,z,3,1],[60,11.19,z,1.5,0],cream,0,wood)
 }
 for(let i=-6;i<=6;i++){
  box(60+i,8.17,10.035,.84,.87,.08,slate)
  wall(60+i,8.17,10.086,.76,.78,white,2,win[0],.123,.123,.125*i,0)
 }
 sign(60,6.2,10.09,10,1.36,stage>=2?'STILLWATER  •  PRINT HOUSE':'STILLWATER  MILL   /   1908','#213a37','#e8d3a3',true)
 // The projecting gallery sign faces the station across the narrow bridge.
 facade(53.24,12,-PI/2,()=>{
  box(0,4.64,0,4.77,.13,.15,iron)
  beam(-2.16,5.56,0,1.91,4.7,0,.075,.084,iron)
  for(const k of [-1,1])box(k*1.72,4.27,0,.064,.74,.068,brass)
  box(0,3.72,0,4.36,.75,.116,brass)
  sign(0,3.72,.074,4.24,.62,stage>=2?'STILLWATER  •  PRINT HOUSE':'STILLWATER  MILL   /   1908','#213a37','#e8d3a3',true)
  box(0,4.16,.18,3.99,.052,.058,light,1)
 })
 box(60,4.42,10.88,12.8,.2,2.22,iron)
 box(60,4.25,11.8,12.56,.08,.1,light,1)
 for(let j=0;j<4;j++){
  const z=8-5.8*j
  box(60,7.35,z,15.4,.35,.28,timber)
  for(const k of [-1,1]){
   beam(60+7.4*k,5.1,z,60+5.1*k,7.35,z,.23,.26,timber)
   pole(60+3*k,6.32,z,.055,2.1,slate)
   pole(60+3*k,5.26,z,.9,.28,iron)
   pole(60+3*k,5.11,z,.8,.05,light,1)
  }
 }
 end()
 wheel(51.08,2)
 block(51.08,2,1.1,2.4)
 pole(69.95,11.2,-8,2.85,22.4,0x965136)
 block(69.95,-8,1.5,1.5)
 for(let j=0;j<7;j++)pole(69.95,7.67+2.4*j,-8,2.99,.19,slate)
 pole(69.95,22.45,-8,3.33,.43,0x7a5c45)
 end()
 // Woodworking benches, type cases and the café's first tables.
 for(const x of [54.76,65.24])for(let j=0;j<3;j++){
  const z=-7.72+5.7*j
  if(stage>=2&&j===2){
   table(x,z)
   block(x,z,1,.53)
  }else{
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*.83,.54,z+1.35*b,.16,1,.16,timber)
   box(x,1.06,z,1.96,.18,3.23,0xc69260)
   block(x,z,.98,1.61)
   for(let n=0;n<6;n++)box(x+(n%3-1)*.52,1.27,z+Math.floor(n/3)-.5,.43,.24,1.25,n%2?brass:iron)
  }
 }
 if(stage>=2){
  box(60,1.22,-9.72,9,2.44,1.28,timber,0,wood)
  block(60,-9.72,4.5,.64)
  for(let n=0;n<23;n++)for(let k=0;k<3;k++)box(55.94+n*.37,.65+k*.77,-9.01,.32,.52,.13,pick([0xb6643a,cream,0x4d645f,brass]),9)
  sign(60,3.35,-10.75,6.6,.82,'EDITION   /   Books & Coffee','#412b20','#f5ddb7',true)
 }
 end()
 // The approach from the station frames a view of the mill across the river.
 flat(20,.019,9,24,48,0xc0bab3,5,paving,5,9)
 flat(20,.035,12,24,3.68,0x92806e,5,wood,7,1)
 for(const z of [8,16]){
  for(let x of [10.6,20,28]){
   box(x,.28,z,2.65,.52,1.45,0x807c73,0,concrete)
   tree(x,z,6.1+rand()*3,z===8?1:2,.5)
   bench(x,z+(z===8?.91:-1.3))
   lamp(x-1.75,z,3.15)
   block(x,z,1.3,.72)
  }
 }
 facade(10.21,13.9,-PI/2,()=>{
  for(const x of [-1.35,1.35])box(x,1.26,0,.11,2.52,.11,iron)
  sign(0,2.21,.1,2.97,.47,'RIVERWALK     →','#253731')
 })
 end()
 // Open-air timber exchange with an illuminated arcade and rain chains.
 landmark('Exchange Arcade',18,-2)
 for(const q of [-1,1]){
  for(let i=0;i<=4;i++){
   const x=10.4+4.06*i,z=-5+q*5
   box(x,2.05,z,.32,4.1,.32,timber)
   box(x,.41,z,.44,.83,.44,iron)
   beam(x,3.85,z,x,5.76,-5,.24,.32,timber)
   block(x,z,.16,.16)
  }
  box(18.52,3.89,-5+q*5,17.8,.39,.34,timber)
  box(18.52,3.64,-5+q*5,17.45,.078,.072,light,1)
  quad([9.43,5.88,-5],[27.62,5.88,-5],[27.62,3.56,-5+q*6.12],[9.43,3.56,-5+q*6.12],0x39544e,0,concrete,3,2)
 }
 for(const x of [10.4,14.46,22.58,26.64]){
  box(x,3.31,.19,.33,.086,.52,iron)
  api.stampMesh?.('cage',{},.72,.72,.73,x,.34,3.035)
 }
 sign(18.52,3.1,.27,7.1,.9,'T I M B E R    E X C H A N G E','#253933','#eac494')
 for(let j=0;j<3;j++){
  const x=13+j*5.4
  box(x,.53,-7,3.7,1.06,1.53,0xa87744,0,wood)
  block(x,-7,1.85,.765)
  box(x,1.09,-7,3.92,.09,1.7,brass)
  if(stage>=1){
   for(let k=0;k<6;k++){
    box(x-1.52+k*.59,1.27,-7,.52,.28,1.41,0x774c30)
    for(let n=0;n<4;n++)box(x-1.52+k*.59,1.5,-7.48+n*.31,.202,.26,.22,[0xb94f31,brass,0x65743a][j])
   }
   pole(x,3.84,-7,.055,2.56,iron)
   pole(x,2.63,-7,.46,.19,light,1)
  }
 }
 end()
 // Ferry Road cottages, a kitchen garden, and the mill's lumber yard.
 field(19,-65,20,70,0x91a45a)
 field(84.5,-78,61,51,0x837139)
 for(let i=0;i<3;i++){
  house(65+i*19,-37,0,(i+1)%4,.87)
  house(105,-2+i*20,-PI/2,i%4,.85)
 }
 flat(96,.017,8,4.76,48,0xe3d7bc,5,asphalt,1,12)
 flat(86,.017,-29,65,3.1,cream,5,asphalt,15,1)
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  const x=60+11*j,z=25+11*k
  for(let i=0;i<6;i++){
   box(x,.18+i*.34,z,7.6,.28,2.92,i%2?0x936038:0xbd8a58,0,wood)
  }
  for(let a of [-2.5,2.5])box(x+a,1,z,.096,2.1,3.01,slate)
  block(x,z,3.81,1.47)
 }
 end()
 for(let k=0;k<6;k++){
  tree(10+rand()*16,35+rand()*14,7+rand()*8,k%3)
  tree(21+k*4.89,-104,8+rand()*8,0)
  tree(78+k*2.4,45,8+rand()*8,0)
 }
 end()
 landmark('Spruce Court',-74,7)
 flat(-75,.024,7,5.32,90,cream,6,asphalt,1,19)
 flat(-75,.024,81,5.32,49,cream,6,asphalt,1,10)
 for(let i=0;i<3;i++){
  for(let k of [-1,1]){
   const z= -6+i*21,x=-75+k*13.6
   flat(x-k*8,.041,z,10.3,1.42,cream,5,paving,2,1)
   tree(x-k*8,z+4,7+rand()*4,i%3)
   if(i%2)lamp(x-k*9.9,z-3,3.9)
   end()
   house(x,z,-k*PI/2,(i+k+2)%4,.85)
  }
 }
 field(-99,83,33,39,0x7a9149)
 field(-57,83,23,39,0x897f42)
 field(-95,-68,39,71,0x7a934c)
 field(-45,-78,40,45,0x998449)
 for(let j=0;j<3;j++)for(let i=0;i<12;i++){
  tree(-110+rand()*11,-4+i*4+j*1.4,9+rand()*10,0)
  if(i===11)end()
 }
 // A grove between the old woodcutters' trail and the highway.
 landmark('The Cut',-47,-43)
 flat(-47,.023,-43,56,2,0x988765,0,concrete,9,1)
 for(let i=0;i<18;i++)for(let k of [-1,1]){
  tree(-72+3*i,-43+k*(4+rand()*6),8+rand()*12,i%7===0?1:0)
 }
 bench(-50,-44.37)
 sign(-42,1.8,-44,3.8,.58,'THE CUT   /   1927','#3e3327','#ead3b4',true)
 box(-42,.9,-44.09,.14,1.8,.14,timber)
 if(stage>=3){
  for(let x=-71;x<=-23;x+=8){
   lamp(x,-41.8,2.55)
   box(x,.43,-44.14,1.6,.84,.43,0x4b5b51)
   box(x,.92,-44.14,1.8,.16,.56,0xa67645)
  }
 }
 end()
 const greenSteel=0x457475
 // Route 9 and the mill road cross a tributary. Only the original town
 // limits are editable, but both decks and the west bank are walkable.
 landmark('West Fork Bridge',-154,52.2)
 landmark('Westbank trail',-192,16)
 flat(-154,-3,0,52,1040,0x334e53,7)
 for(const k of [-1,1]){
  const x=-154+26*k
  box(x,-1.56,0,.4,2.94,420,0x7d8379,0,concrete)
  for(let j=-35;j<=35;j++){
   const z=j*4
   if(Math.abs(z-57)<7||Math.abs(z+21)<7)continue
   box(x-k*(1+.4*sin(j)),-2.89,z,2.6,1.35+.9*cos(j*4),3.9,0x505950,0,concrete)
  }
  for(const [a,b] of [[-112,-26.4],[-15.6,51.6],[62.4,112]]){
   const mid=(a+b)/2,len=b-a
   flat(x+k*1.68,.028,mid,3.31,len,cream,5,wood,1,len*.4)
   for(const y of [.54,1.05])box(x+k*.28,y,mid,.08,.076,len,iron)
   for(let z=a;z<b;z+=3)box(x+k*.28,.53,z,.075,1.07,.075,iron)
   for(let z=a+6;z<b;z+=20)lamp(x+k*2.96,z,4.2)
  }
 }
 // Water is solid to walkers except where the decks span it.
 for(const [a,b] of [[-113,-26.4],[-15.6,51.6],[62.4,113]])block(-154,(a+b)/2,26,(b-a)/2)
 end()
 for(const z of [-21,57]){
  box(-154,-.379,z,53,.84,10.72,slate)
  for(const k of [-1,1]){
   const edge=z+k*5.27
   box(-154,-.3,edge,53,.68,.24,iron)
   for(const y of [.48,1.08])box(-154,y,edge,52,.07,.087,iron)
   for(let j=0;j<=26;j++){
    const x=-180+j*2
    box(x,.584,edge,.09,1.07,.11,iron)
    if(j%6===1)lamp(x,edge,4.3)
    if(z===57){
     const y=1+9.6*sin(j*PI/26)
     if(j<26)beam(x,y,edge,x+2,1+9.6*sin((j+1)*PI/26),edge,.47,.38,greenSteel)
     if(j%2===0)box(x,y/2,edge,.104,y,.098,iron)
     if(j%4===1&&y>6)box(x,y-.18,z,.28,.284,10.6,greenSteel)
    }
   }
   box(-154,.288,edge,52,.053,.12,light,1)
  }
  end()
 }
 // A local trail joins both crossings and a small riverside hamlet.
 for(let i=0;i<3;i++){
  const z=-6+22*i
  flat(-192,.036,z,19,1.51,cream,5,paving,6,1)
  house(-205,z,PI/2,i,.91)
  facade(-185,z,PI/2,()=>bench(0,0))
  tree(-189,z+4,10+i,0)
 }
 flat(-192,.034,18,2.7,68,0xaea18d,5,paving,1,22)
 for(const x of [-215,-121]){
  facade(x,49.35,PI/2,()=>{
   for(const s of [-1,1])pole(s*2.25,1.62,0,.095,3.24,iron)
   sign(0,2.64,.06,5.35,.95,'9   /   PORT ELLIS    ↑','#25453f')
  })
 }
 facade(-188,64.5,-PI/2,()=>{
  for(const s of [-1,1])pole(s*2,1.5,0,.088,3,iron)
  sign(0,2.55,.07,5.14,.96,'S T I L L W A T E R','#25453f')
 })
 end()
 // Layered forest ridges frame the road as it winds out of the playable
 // landscape. Leave the glacier's northern sightline open.
 for(const side of [-1,1]){
  for(let layer=0;layer<3;layer++){
   const x=side*(side<0?242:170)+side*layer*69
   let previous
   for(let i=-32;i<=71;i++){
    const z=i*9,height=(15+16*layer+7*sin(i*.31+side)+6*cos(i*.52)+3*sin(i*2.17))
    const p=[x+side*56,height,z],foot=[x,-.15,z]
    if(previous)quad(previous.foot,previous.p,p,foot,layer===0?0x3e5948:0x344841,0,concrete,2,1,.86+.12*cos(i*.92))
    previous={p,foot}
    if(layer===0&&i%2===0)tree(x+10*side,z,13+6*sin(i*6.89),0,height*.13)
   }
   end()
  }
  for(let i=0;i<60;i++){
   const z=-139+i*5
   if(Math.abs(z-57)<8||Math.abs(z+21)<8)continue
   tree((side<0?-221:150)+side*(6+6*cos(i)),z,11+6*cos(5*i),0)
   if(i%3===0)tree(side<0?-200:166,z+1,9+4*sin(i),0)
  }
  end()
 }
}

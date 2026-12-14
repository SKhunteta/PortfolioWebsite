// Street kit for Willow Street and the covered approach to platform 01.
export function quayWorks({box,wall,flat,pole,tri,wood,concrete,stampMesh,sign,facade,end,quad,brick,label}){
 const iron=0x202a2c,brass=0xd4a566,cedar=0xf5e4cc,glow=0xffc884
 function station(offset=0){
  const name=offset?'BASIN · 02':'QUAY · 01'
  facade(0,offset,0,()=>{
  // Cedar acoustic fins are open on the roadway side to retain the glass skylight.
  for(let i=0;i<16;i++){
   const x=-10.96+i*.254
   box(x,4.123,14,.165,.195,32,cedar,0,wood,2)
   if(i%5===0)box(x,4.021,14,.039,.025,31.8,glow,1)
  }
  for(let z=-1;z<=29;z+=3){
   box(-8.28,4.004,z,6.33,.112,.107,iron)
   box(-8.28,3.936,z,6.45,.041,.178,0x525250)
   if(z%6===5){
    for(let k=0;k<4;k++)box(-10.64+k*.162,2.01,z,.12,3.91,.255,0xe1b68b,0,wood)
    box(-10.39,.18,z,.8,.32,.36,iron)
    box(-10.39,3.55,z,.86,.18,.4,iron)
    box(-10.38,2.04,z+.149,.052,2.8,.035,0xffdda1,1)
   }
  }
  box(-5.14,4,14,.2,.334,32,iron)
  box(-5.14,3.85,14,.226,.032,32,brass,9)
  box(-5.26,3.879,14,.045,.061,32,glow,1)
  // Double-sided concourse sign, with an enamel edge and a concealed light.
  box(-8.6,3.4,1.38,5.48,.86,.14,iron)
  box(-8.6,3,1.397,5.5,.027,.19,brass,9)
  sign(-8.6,3.41,1.462,5.32,.687,name)
  for(const z of [4.2,10.7,20.9]){
   stampMesh('sedge',{},.89,.89,.88,-10.22,z)
   box(-10.43,1.77,z,.46,.054,.55,iron)
   box(-10.43,2.63,z,.42,1.64,.425,0x48555b)
   stampMesh('cage',{},1,1,1,-10.43,z,3.56)
  }
  // Mechanical cable runs and a cedar fascia beneath the viaduct.
  for(let j=0;j<7;j++)box(-8.313,6.51+j*.105,0,.11,.066,66,cedar,0,wood,2)
  for(let j=0;j<3;j++)box(-8.65-j*.36,6.378,0,.105,.116,66,iron)
  box(-8.27,6.396,0,.078,.046,66,glow,1)
  for(let i=-22;i<33;i+=2.3)box(-8.207,6.88,i,.1,1.07,.106,iron)
  })
  facade(-8.17,offset-.95,Math.PI/2,()=>{
   box(0,6.92,0,6.4,1.01,.13,iron)
   sign(0,6.92,.078,6.14,.812,name)
  })
  end().street=true
 }
 function detailing(p,F,W,count,side,name){
  const top=4.2+p.h*3.18,cell=W/count
  const trim=p.style===0?0x8c634d:0x9c7958
  // Cast coping, stepped cornice and darker water table.
  for(let [h,d,hue] of [[4.24,.22,iron],[4.36,.12,trim],[top-.28,.21,trim],[top-.11,.35,iron],[top+.06,.43,0x958c7f]]){
   box(0,h,F+d*.5,W+.31,.121,d,hue)
  }
  for(let n=0;n<=count;n++){
   let x=(n-count/2)*cell
   box(x,top/2+2.14,F+.1,.29,top-4.2,.26,0xf6dfd7,0,brick,3)
   box(x,top-.5,F+.18,.43,.21,.35,trim)
   if(n===count||n===0)box(x*.956,top/2+2.17,F+.1,.084,top-4.25,.19,iron)
   if(n===count)continue
   const u=x+cell*.5,q=cell*[.63,.84,.77][p.style]
   for(let l=0;l<p.h;l++){
    const y=5.78+l*3.18
    box(u,y+1.245,F+.117,q+.34,.21,.31,trim)
    wall(u,y+1.104,F+.116,q+.14,.118,iron)
    wall(u,y-1.394,F+.042,q+.19,.125,0x442d25)
    for(const t of [-1,1])wall(u+t*q*.466,y,F+.09,.082,2.36,iron)
    if(l<4)for(const t of [-1,1])wall(u+t*q*.265,y+.778,F+.094,.04,.73,iron)
   }
  }
  if(side){
   // Return the shop fascia and the name of the current tenant around the corner.
   box(0,3.916,F+.148,W,.708,.358,iron)
   sign(0,3.92,F+.339,Math.min(8.5,W*.8),.627,name,'#142527','#ffe3ad',true)
   box(0,3.52,F+.47,W+.22,.29,1.29,iron)
   box(0,3.375,F+1.08,W+.19,.052,.095,brass,9)
   box(0,3.367,F+.93,W+.19,.034,.11,glow,1)
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*cell
    for(let t of [-1,1])box(x+t*cell*.396,1.78,F+.13,.13,3.12,.31,iron)
    box(x,.38,F+.14,cell*.801,.65,.28,iron)
    box(x,2.67,F+.131,cell*.801,.084,.17,iron)
    box(x,.752,F+.14,cell*.813,.073,.39,brass)
    for(let u of [-1,0,1])wall(x+u*cell*.191,1.72,F+.123,.033,1.96,iron)
    box(x+cell*.5,1.98,F+.215,.15,.773,.25,0xffca7c,1)
   }
   return
  }
  if(!p.cover){
   box(0,3.225,F+1.076,W+.26,.16,2.26,iron)
   box(0,3.184,F+2.212,W+.26,.083,.1,brass,9)
   for(let i=0;i<10;i++)box(0,3.111,F+.2+.2*i,W,.076,.155,0xd8bda9,9,wood)
   box(0,3.051,F+1.931,W,.045,.064,glow,1)
   for(let j=-2;j<=2;j++){
    const u=W*j/4.1
    box(u,3.21,F+1.12,.08,.17,2.29,iron)
    for(let dir of [-1,1]){
     let x=u+dir*.023
     quad([x,4.26,F+.04],[x,4.21,F+.04],[x,3.29,F+2.16],[x,3.34,F+2.16],iron,0,0)
    }
   }
  }
  for(let j=-4;j<=4;j++){
   const u=j*W/9
   if(j){
    box(u,.305,F+.167,W/9-.08,.51,.166,iron)
    box(u,.557,F+.226,W/9-.065,.033,.21,brass)
    for(let t of [-1,1])wall(u+t*W/54,2.906,F+.16,.05,.36,iron)
   }
   if(Math.abs(j)%2===1){
    box(u,2.9,F+.72,.025,.45,.025,iron)
    stampMesh('cage',{},.82,.82,.84,u,F+.72,2.458)
   }
  }
 }
 function corners(width){
  const warning=label('TACTILE')
  for(let i of [-1,1])for(let j of [-1,1]){
   const a=i*(width+1.95),b=j*5.53
   flat(a,.077,b,3.04,.52,0xffffff,0,warning)
   for(let t of [-1,1])flat(a,.078,b+t*.27,3.05,.024,iron)
   const x=i*(width+.49),z=j*6.78
   quad([x-.27,.078,z-1.48],[x-.27,.078,z+1.48],[x+.27,.078,z+1.48],[x+.27,.078,z-1.48],0xffffff,0,warning)
   flat(i*(width-.36),.039,j*8.15,.46,.98,0x0f1b21)
   for(let t=-6;t<=6;t++)flat(i*(width-.36),.042,j*8.15+t*.07,.43,.035,0x727474)
   for(let t=8;t<25;t+=1.62)flat(i*width,.076,j*t,.225,.019,0x383b3e)
   flat(i*(width+1.01),.039,j*16.72,.13,17,0x403e38)
   for(let t=0;t<4;t++)flat(i*(width+.96+.033*t),.043,j*16.72,.014,17,0xbba987)
  }
  for(const z of [-100,-50,50])for(let k of [-1,1])for(let j of [-1,1]){
   if(z+j*5.53>=-95&&z+j*5.53<=45)mat(k*(width+1.95),.077,z+j*5.53,3.04)
   if(z+j*6.78>=-95&&z+j*6.78<=45)mat(k*(width+.49),.078,z+j*6.78,3.04,true)
  }
  end().base=true
 }
 // Compact version for repeated buildings. Keep the player's materials,
 // window spacing, entrance and any individually drawn plan intact.
 function frontage(p,F,W,count){
  const tone=[0x925941,0x986c46,0x687677][p.style]
  const y=4.2+3.18*p.h
  box(0,y-.12,F+.13,W+.15,.19,.33,tone)
  box(0,4.28,F+.21,W+.2,.11,.49,iron)
  for(let i=0;i<=count;i++){
   const x=W*(i/count-.5)
   wall(x,(y+4.2)*.5,F+.14,.17,y-4.2,tone)
   if(i<count){
    const width=W/count*[.63,.84,.77][p.style]
    for(let j=0;j<Math.min(3,p.h);j++){
     const u=x+W/(2*count),v=5.78+j*3.18
     wall(u,v+1.19,F+.13,width+.34,.118,iron)
     wall(u,v+.64,F+.108,width,.046,iron)
    }
   }
  }
  const depth=p.cover?3.62:1.26
  if(!p.cover)box(0,3.24,F+depth*.5,W,.11,depth,iron)
  box(0,3.164,F+depth,W,.086,.086,brass)
  if(p.light)box(0,3.112,F+depth-.22,W-.36,.036,.061,glow,1)
  for(let i=0;i<4;i++)wall((i-1.5)*W/4,3.071,F+.135,W*.22,.115,tone)
 }
 function porch(sx,sz,sy,lit=true){
  // The mesh has two existing posts and a roof. Add shoes, a copper
  // drip edge, a slatted underside and a sheltered light within its footprint.
  for(const side of [-1,1]){
   box(1.25*side*sx,.717*sy,5.39*sz,.2*sx,.48*sy,.2*sz,iron)
   box(1.25*side*sx,2.84*sy,5.39*sz,.225*sx,.153*sy,.27*sz,brass)
  }
  for(let j=0;j<5;j++)box(0,2.904*sy,(4.52+j*.291)*sz,3.04*sx,.088*sy,.206*sz,cedar,0,wood)
  box(0,2.949*sy,5.969*sz,3.2*sx,.058*sy,.066*sz,brass)
  if(lit)box(0,2.84*sy,5.38*sz,.62*sx,.068*sy,.14*sz,glow,1)
 }
 function arcade(x,z,w,y,depth,lamps=2){
  const front=z+depth/2
  box(x,y,z,w,.106,depth,iron)
  box(x,y-.072,front,w+.03,.065,.096,brass)
  for(let j=-2;j<=2;j++)box(x,y-.091,z+depth*j/5,w-.1,.078,depth*.127,cedar,0,wood)
  for(let j=0;j<lamps;j++){
   const u=x+w*((j+.5)/lamps-.5)
   box(u,y-.24,z,.03,.42,.03,iron)
   stampMesh('cage',{},.76,.76,.76,u,z,y-.56)
  }
 }
 function mat(x,y,z,w,across=false){
  const tile=label('TACTILE')
  if(across)quad([x-.25,y,z-w/2],[x-.25,y,z+w/2],[x+.25,y,z+w/2],[x+.25,y,z-w/2],0xffffff,0,tile)
  else flat(x,y,z,w,.49,0xffffff,0,tile)
 }
 function stationApproach(rail,id){
  const accent=[0,0,0x375b49,0x622e34,0x254651,0x1e4a56][id]
  for(let k of [-1,1]){
   mat(k*5.56,.089,13,2.4,true)
   flat(k*4.67,.027,14.81,.41,.7,iron)
   for(let t=-4;t<=4;t++)flat(k*4.67,.031,14.81+t*.072,.35,.03,0x8c887b)
  }
  if(rail){
   for(let x=-17.95;x< -13;x+=.32)box(x,11.23,12,.18,.16,25.86,cedar,0,wood)
   box(-12.33,11.25,12,.17,.33,26,accent)
   box(-12.35,11.07,12,.14,.036,26,glow,1)
   for(let j=0;j<6;j++)mat(-13.35,7.806,-3+j*6,5.99,true)
   facade(-13.41,8,Math.PI/2,()=>arcade(0,1.28,4.22,3.45,2.53))
  }else{
   facade(-9.44,11,Math.PI/2,()=>{
    arcade(0,0,9.17,2.88,3.4)
    box(0,2.941,1.74,9.2,.18,.11,accent)
    for(let k of [-1,1]){
     box(k*4,1.47,-1,.25,2.87,.26,accent)
     box(k*4,.46,-1,.32,.84,.34,iron)
    }
   })
  }
 }
 return {station,detailing,corners,porch,frontage,arcade,mat,stationApproach}
}

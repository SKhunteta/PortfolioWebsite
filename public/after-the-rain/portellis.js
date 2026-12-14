import {portOffice} from './officeScene.js'
// Port Ellis · the coast road, grain exchange and salt gardens
export function portellis(api){
 const {box,flat,quad,tri,wall,sign,lamp,tree,pole,bench,facade,end,wood,concrete,paving,brick}=api
 const {sin,cos,PI,hypot}=Math
 const dark=0x23383c,zinc=0x788889,ivory=0xe7dfc8,iron=0x435453,paint=0x256063,
       ochre=0xe3a043,red=0xb54b37,timber=0xad8058,lit=0xffdfa5,white=0xffffff

 // Solid box sections between arbitrary points for crane stays, rafters and cables.
 function beam(a,b,w,color,mode=0){
  let [x,y,z]=b.map((v,i)=>v-a[i]),r=hypot(x,z),l=hypot(r,y)
  if(r<1e-5)return box(a[0],a[1]+y/2,a[2],w,l,w,color,mode)
  const u=[z/r,0,-x/r],v=[x*y/(r*l),-r/l,z*y/(r*l)]
  function side(p,k){return p.map((n,i)=>n+(u[i]*(k<2?1:-1)+v[i]*(k===0||k===3?1:-1))*w*.5)}
  for(let j=0;j<4;j++){const k=(j+1)%4
   quad(side(a,j),side(b,j),side(b,k),side(a,k),color,mode,0,1,1,j%2?.72:1)
  }
 }

 // Lightly tapered sheet-metal cylinders. Integrate weathering into each panel
 // and share the same circular section for the hoppers and navigation beacon.
 function shell(x,z,y,h,r,top,color,tex=0,n=24,m=0){
  const pt=(a,b)=>[x+sin(a)*(b?top:r),y+(b?h:0),z+cos(a)*(b?top:r)]
  for(let i=0;i<n;i++){
   const a=2*PI*i/n,b=2*PI*(i+1)/n
   quad(pt(a,1),pt(b,1),pt(b,0),pt(a,0),color,m,tex,2*PI*r/(5*n),h/5,
     .83+.118*cos(a-.81)+.035*cos(i*13.23),i*2*PI*r/(5*n))
  }
 }

 function gable(x,z,eave,rise,w,d,color){
  for(let s of [-1,1]){
   const at=(u,v,dy=0)=>[x+u*s*w/2,eave+rise*(1-u)+dy,z+v*d/2]
   quad(at(0,-1),at(0,1),at(1,1),at(1,-1),color,0,0,1,1,s===1?1:.75)
   beam(at(1,1),at(1,-1),.16,dark)
   beam(at(0,s),at(1,s),.17,iron)
   beam(at(0,-s),at(1,-s),.17,iron)
   const bays=Math.ceil(d/1.2)
   for(let j=1;j<bays;j++)beam(at(0,2*j/bays-1,.019),at(1,2*j/bays-1,.019),.043,zinc)
  }
  beam([x,eave+rise,z-d/2],[x,eave+rise,z+d/2],.18,dark)
 }

 const {block,landmark,house,field,stage,asphalt,win,table}=api
 const seeds=[0x929c50,0xabb05e,0x578054,0x637e4a,0x7d6848,0x854e50]
 // West is open Sound. Stone sea wall, two working piers and a floatplane base.
 for(const [start,finish] of [[-112,-104],[-92,-26],[-16,51],[63,112]]){
  block(-96,(start+finish)/2,24,(finish-start)/2)
  box(-71.89,-.87,(start+finish)/2,.44,1.96,finish-start,zinc,0,concrete)
  for(let z=start;z<finish;z+=3.7){
   let d=Math.min(finish-z,3.7)
   box(-71.66,.57,z,.112,1.2,.11,iron)
   if(z<17||z>18)for(let y of [.41,1.08])box(-71.66,y,z+d/2,.053,.064,d,iron)
  }
  end()
 }
 flat(-69.3,.024,0,5.45,225,white,5,paving,8,74)
 for(let z=-98;z<107;z+=22)lamp(-70.36,z,4.85)
 end()
 for(let z of [-21,57]){
  const radius=z===57?6:5
  box(-95.7,-.38,z,47.8,.71,2*radius,timber,0,wood)
  flat(-95.7,.043,z,47.8,2*radius,0xbfc7cc,5,wood,14,3)
  block(-119.8,z,.53,radius)
  for(let s of [-1,1]){
   for(let j=0;j<10;j++){
    const x=-73.2-j*5,p=z+s*(radius-.16)
    box(x,-.74,p,.44,2.7,.44,0x745840)
    box(x,.64,p,.46,.12,.46,ochre)
    box(x,.93,p,.082,.64,.082,iron)
    for(let y of [.4,1.19])box(x+1.77,y,p,j===0?2.63:5,.064,.055,iron)
    if(j%4===0)lamp(x,p-.45*s,4.4)
   }
  }
  // Leave the south pier's gangway lane clear beside Ellis Light.
  for(let j=0;j<5;j++)box(-119,.2+j*.23,z===57?58.8:z,.07,.055,z===57?8.4:radius*2,iron)
  bench(-96,z-radius+1)
  end()
 }

 // The Ellis Air timber wharf is independent of the island ferry berth.
 // Split water collision at both banks of the 12-metre landing.
 landmark('Floatplane terminal',-100,-98)
 block(-116.5,-98,3.5,6)
 box(-92.32,-.42,-98,41.36,.83,12,0x826350,0,wood)
 flat(-92.32,.042,-98,41.36,12,0xbbb9a9,5,wood,14,4)
 flat(-59,.031,-100.7,26,3,white,5,paving,10,1)
 for(const side of [-1,1]){
  const edge=-98+side*5.86
  for(let i=0;i<10;i++){
   const x=-72.32-i*4.48
   box(x,-.46,edge,.296,1.94,.296,0x625048)
   box(x,.545,edge,.318,.091,.318,ochre)
   if(i<8){
    box(x,.83,edge,.084,1.06,.084,iron)
    for(const h of [.57,1.29])box(x-2.24,h,edge,4.5,.068,.071,iron)
   }
  }
  for(let j=0;j<5;j++)flat(-110.88,.064,-98+side*(.53+j*1.17),.67,.6,ochre)
  box(-112.82,.145,-98+side*3.72,.25,.19,4.14,0xdba347)
  for(let x of [-86,-103])lamp(x,edge-side*.45,3.86)
  for(let j of [-1,1])box(-112.43,.23,-98+side*3.67+j*.27,.19,.42,.2,dark)
  box(-112.43,.43,-98+side*3.67,.29,.1,.97,iron)
 }
 // The wind cone is stitched in alternating rings on a pivot arm.
 pole(-96,4.1,-93,.086,8.2,zinc)
 pole(-96,8.23,-93,.174,.17,0xff6155,1)
 for(let j=0;j<6;j++)for(let i=0;i<10;i++){
  const at=(v,k)=>[-96+v*.46,7.53-.034*v*v+sin(k*PI/5)*(.34-.032*v),-93+cos(k*PI/5)*(.34-.032*v)]
  quad(at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i),j%2?ivory:0xf25c23,0,0,1,1,.82+.14*sin(i*PI/5))
 }
 end()
 // The ticket room has a through walk to the landing and an open counter.
 facade(-85,-99.87,PI/2,()=>{
  gable(0,0,3.33,1.68,8.12,13.24,red)
  flat(0,.075,0,7.14,11.2,0xe5d7bd,0,wood,3,3)
  for(let k of [-1,1]){
   box(k*3.51,.54,0,.16,.99,11.2,white,0,wood)
   box(k*3.51,2.1,0,.061,2.1,11.2,0x8ca6a8,4)
   box(k*3.51,3.21,0,.22,.41,11.24,paint)
   box(k*3.51,1,0,.25,.1,11.29,paint)
   for(let i=-3;i<=3;i++)box(k*3.51,1.8,i*1.849,.16,3.55,.15,paint)
   box(k*2.36,1.72,5.57,2.3,3.43,.17,white,0,wood)
   box(k*2.36,1.89,5.66,1.42,1.33,.085,dark)
   box(k*2.36,1.89,5.73,1.24,1.14,.061,lit,1)
   box(k*2.36,1.89,5.78,.044,1.17,.066,iron)
   box(k*2.36,1.89,5.78,1.27,.047,.066,iron)
   tri([-4,3.33,k*5.58],[4,3.33,k*5.58],[0,5,k*5.58],paint)
   block(-85,-99.87+3.51*k,5.56,.11)
   block(-79.43,-99.87+k*2.36,.11,1.15)
  }
  box(0,3.04,5.68,7.24,.73,.28,paint)
  sign(0,3.12,5.84,6.9,.66,'P O R T   E L L I S   /   S E A P L A N E S','#194448','#ffe9ba')
  for(let z of [-5.52,-2,2,5.52]){
   box(0,3.26,z,7.17,.14,.12,timber)
   box(0,3.17,z,2.25,.062,.069,lit,1)
  }
  box(-1.39,.55,0,.68,1.04,5.1,0xdbb798,0,wood)
  box(-1.39,1.1,0,.78,.1,5.25,dark)
  for(let z of [-1.44,1.44]){
   box(-1.55,1.33,z,.1,.43,.11,iron)
   box(-1.58,1.54,z,.065,.323,.54,dark)
   box(-1.62,1.55,z,.024,.26,.48,0x86bac7,1)
  }
  block(-85,-101.26,2.63,.4)
 })
 facade(-85,-103.16,0,()=>sign(0,2.22,0,4.01,.76,'T I C K E T S    /    0 1','#194448'))
 facade(-85,-96.84,-PI/2*2,()=>bench(0,0))
 facade(-98.6,-102.51,PI/2,()=>{
  box(0,1.03,0,.1,2.06,.11,iron)
  sign(0,1.98,.071,2.7,.44,'F L O A T    /    A','#194448')
 })
 end()

 // End of the south pier, with a service entrance facing the quay.
 landmark('Ellis Light',-109,57)
 const lx=-114,lz=57
 block(lx,lz,2.74,2.74)
 shell(lx,lz,0,.72,3,2.84,iron,concrete)
 for(let j=0;j<4;j++)shell(lx,lz,.72+j*3.65,3.65,2.58-.27*j,2.31-.27*j,j===2?red:ivory,concrete)
 for(let [y,h,r,c] of [[15.3,.5,2.19,dark],[15.8,.37,1.54,paint],[16.17,1.98,1.32,lit],[18.15,.22,1.67,paint],[18.37,1.42,1.73,red]]){
  shell(lx,lz,y,h,r,y===18.37?.05:r,c,0,28,c===lit?1:0)
 }
 for(let j=0;j<16;j++){
  let a=j*PI/8,b=(j+1)*PI/8
  const pt=(a,y,r)=>[lx+cos(a)*r,y,lz+sin(a)*r]
  beam(pt(a,15.79,2.04),pt(a,16.94,2.04),.081,iron)
  beam(pt(a,16.94,2.04),pt(b,16.94,2.04),.062,iron)
  beam(pt(a,16.13,1.31),pt(a,18.15,1.31),.084,dark)
  tri(pt(a,15.8,2.19),pt(b,15.8,2.19),[lx,15.8,lz],iron)
 }
 pole(lx,20.44,lz,.09,1.64,dark)
 facade(lx,lz,PI/2,()=>{
  box(0,1.46,2.48,1.78,2.9,.51,paint);box(0,1.25,2.76,1.29,2.49,.09,dark)
  box(0,1.84,2.828,.64,.68,.025,lit,1)
  for(let j=0;j<3;j++)box(0,4.7+3.66*j,2.32-.27*j,.47,.8,.23,dark)
  sign(0,3.3,2.544,2.5,.45,'ELLIS   LIGHT   /   1916',paint)
 })
 end()

 // Trawler alongside the grain pier. Hull sections taper at the bow.
 function launch(x,z,k,color){
  facade(x,z,0,()=>{
   const sections=[[-7,.06,1.65],[-5.3,1.99,1.2],[-2,2.44,.85],[4,2.43,.73],[6.1,2.01,.74]]
   for(let s of [-1,1])for(let j=0;j<4;j++){
    let [a,w,h]=sections[j],[b,d,u]=sections[j+1]
    let p=(x,y,z)=>[x*s*k,y*k-1,z*k]
    quad(p(w,h,a),p(d,u,b),p(d*.7,-.63,b),p(w*.7,-.63,a),color)
    quad(p(w,h+.17,a),p(d,u+.17,b),p(d,u,b),p(w,h,a),ivory)
    quad(p(0,.66,a),p(w,h,a),p(d,u,b),p(0,.66,b),timber,0,wood)
    beam(p(w,h+.17,a),p(d,u+.17,b),.072,iron)
   }
   box(0,1.56*k-1,-1.33*k,3.65*k,1.88*k,4.04*k,ivory)
   box(0,2.95*k-1,-1.33*k,3.35*k,1.18*k,3.33*k,dark)
   box(0,3.62*k-1,-1.33*k,3.79*k,.19,3.75*k,color)
   for(let s of [-1,1])for(let i=-1;i<=1;i++)
    box(1.68*k*s,2.98*k-1,(-1.33+i)*k,.038,.79*k,.86*k,lit,1)
   pole(0,5.1*k-1,-.6*k,.143,3.1*k,iron)
   box(0,5.38*k-1,-.6*k,2.5*k,.127,.148,zinc)
   for(let s of [-1,1]){
    beam([s*1.95*k,-.24,4.62*k],[0,6.6*k-1,-.6*k],.044,iron)
    box(s*1.87*k,1.94*k-1,3.8*k,.17,2.62*k,.18,ochre)
   }
   box(0,3.24*k-1,3.8*k,3.98*k,.17,.18,ochre)
   pole(0,6.7*k-1,-.6*k,.22,.27,lit,1)
  })
  end().tidal=true
 }
 launch(-89,-35,1.39,paint)
 launch(-105,-32,.89,red)
 launch(-88,70,.97,0x285776)

 // Concrete storage battery. The old headhouse and its loading gallery
 // silhouette the end of the cross street from both sides of the tracks.
 landmark('Grain Exchange',-50,-35)
 flat(-53,.017,-68,36,82,white,6,asphalt,9,18)
 for(let row=0;row<2;row++)for(let j=0;j<5;j++){
  let x=-60+row*9.2,z=-44-j*9.3,h=21+(row?0:1.7)
  block(x,z,4.24,4.24)
  shell(x,z,0,h,4.23,4.23,ivory,concrete)
  shell(x,z,h,1.47,4.33,.63,zinc)
  pole(x,h+1.71,z,1.32,.56,iron)
  for(let y of [2.2,h*.51,h-.34])shell(x,z,y,.17,4.29,4.29,y===2.2?red:iron,0,24)
  for(let i=0;i<12;i++){
   let a=PI*i/6
   box(x+4.22*sin(a),h/2,z+4.22*cos(a),.066,h,.066,0xb1afa3)
  }
  end()
 }
 block(-55,-91,8,5)
 box(-55,15,-91,16,30,10,0xe8dabe,0,concrete)
 box(-55,28.2,-91,16.35,3.12,10.3,red)
 wall(-55,28.26,-85.81,15.69,1.88,white,2,win[1],1,.122)
 box(-55,30.17,-91,17,.41,11,iron)
 box(-55,24.83,-66,5.5,2.71,44,iron)
 box(-55,26.22,-66,6.43,.2,44,ivory)
 for(let j=0;j<10;j++){
  let z=-46-4.22*j
  for(let k of [-1,1])box(-55+k*2.76,24.88,z,.04,1.24,3.31,j%3?lit:dark,j%3?1:0)
 }
 sign(-55,24.8,-43.92,5.3,1.33,'P O R T   E L L I S',red,ivory)
 box(-55,12,-39,2,24,2,iron)
 block(-55,-39,1,1)
 for(let k of [-1,1]){
  beam([-55,22.76,-39+k],[-85,10.58,-39+k],.38,iron)
  beam([-55,25,-39+k],[-85,12.82,-39+k],.29,zinc)
  for(let j=0;j<10;j++){
   const y=22.76-1.218*j,x=-55-j*3
   beam([x,y,-39+k],[x-3,y+1.02,-39+k],.17,ochre)
   beam([x,y,-39+k],[x,y+2.24,-39+k],.14,ochre)
  }
 }
 beam([-55,23.6,-39],[-85,11.42,-39],1.08,iron)
 pole(-85,8.7,-39,1.24,6.2,ochre)
 sign(-55,14.8,-37.91,7.3,1.09,'G R A I N    /    0 4',paint,ivory)
 end()


 // An open-sided timber market with a view from the high street right
 // through to the fields. All three aisles have walkable entrances.
 landmark('Salt Gardens Market',13,14)
 flat(29,.021,14,42,29,white,5,paving,7,5)
 flat(30,.022,35,5,33,white,5,paving,1,7)
 facade(26,14,-PI/2,()=>{
  gable(0,0,4.21,3.13,19,21,paint)
  for(let z of [-9,0,9]){
   for(let x of [-8.3,-3.5,3.5,8.3]){
    box(x,2.21,z,.29,4.46,.29,timber)
    box(x,.36,z,.39,.72,.39,dark)
    for(let k of [-1,1])beam([x,3.22,z],[x+k,4.31,z],.145,timber)
    block(26-z,14+x,.15,.15)
   }
   box(0,4.41,z,18.57,.28,.3,timber)
   for(let x=-6;x<=6;x+=3){
    const y=7.3-Math.abs(x)*.324
    box(x,(4.51+y)/2,z,.14,y-4.51,.15,iron)
    pole(x,3.98,z,.038,.63,iron)
    pole(x,3.58,z,.34,.22,lit,1)
   }
  }
  for(let x of [-8.3,-3.5,3.5,8.3])box(x,4.29,0,.24,.23,21,iron)
  sign(0,5.12,9.31,8.13,1.08,'S A L T    G A R D E N S',0x204640,0xffefca,true)
  sign(0,4.3,9.33,5.43,.43,'GROWERS’   MARKET   /   1932',0x204640)
  for(let x of [-4.44,4.44])for(let z of [-4.57,4.57]){
   box(x,.51,z,1.58,.92,6.71,white,0,wood)
   block(26-z,14+x,3.36,.79)
   for(let j=0;j<4;j++){
    const v=z-2.31+j*1.54,col=[red,ochre,0x628247,0x983d38][j]
    box(x,1,v,1.36,.19,1.32,timber)
    box(x,1.11,v,1.23,.13,1.22,col)
    for(let i=0;i<4;i++)box(x+((i&1)-.5)*.55,1.19,v+(i<2?-.29:.29),.44,.18,.4,col)
   }
  }
  for(let j of [-1,1]){
   box(8.31*j,1.73,0,.12,3.46,17.4,white,0,wood)
   for(let z=-7;z<=7;z+=3){
    box(8.23*j,2.76,z,.12,1.1,2.48,dark)
    box(8.15*j,2.8,z,.02,.83,2.3,lit,1)
   }
   block(26,14+8.31*j,8.8,.09)
  }
 })
 for(let z of [2,26]){
  lamp(13,z,4.7);lamp(36,z,4.7);bench(21,z)
 }
 end()
 // Cedar nursery glasshouses, with shoulder-height saplings inside.
 for(let z of [-7,9,25,41]){
  flat(64,.014,z,24,14,white,5,paving,3,2)
  for(let s of [-1,1]){
   let y=z+5.4*s
   box(64,1.43,y,22,2.84,.1,0x547c72,4)
   quad([53,2.86,y],[75,2.86,y],[75,5.1,z],[53,5.1,z],0x93bdc3,4)
   for(let i=53;i<=75;i+=2.75){
    box(i,1.43,y,.099,2.86,.096,zinc)
    beam([i,2.86,y],[i,5.1,z],.11,zinc)
   }
   box(64,2.84,y,22,.12,.13,zinc)
   box(64,.39,z+s*3.07,20,.77,2.25,timber)
   block(64,z+s*3.07,10,1.14)
   block(64,y,11,.1)
   for(let i=0;i<8;i++){
    box(55.79+i*2.31,1,z+s*3.07,2.12,.53,1.92,seeds[(i+3)%6])
    box(55.79+i*2.31,2.55,z+s*3.07,1.22,.068,.08,lit,1)
   }
  }
  box(64,5.1,z,22,.15,.15,zinc)
  end()
 }
 landmark('Glasshouse Row',48,14)
 for(let i=0;i<4;i++)field(99,-7+i*16,35,14,seeds[i])
 // Detached dwellings on two country lanes with cypress windbreaks.
 for(let x of [20,42]){
  house(x,-40,0,x===20?0:1,.92)
  house(x,-68,PI,x===40?2:1,.87)
 }
 field(63,-38,14,16,seeds[2]);field(63,-68,14,20,seeds[4])
 for(let z of [-52,-89]){
  flat(42,.03,z,68,5.7,white,6,asphalt,13,1)
  for(let x=12;x<76;x+=15){
   tree(x,z+4.1,7.5+x%4,0);lamp(x,z-4.15,4.11)
  }
  end()
 }
 field(40,-101,60,15,seeds[4])
 field(98,-69,38,77,seeds[1])
 // The harbor-side bakehouse and conversions arriving with regional rail.
 landmark('Pilot House',-53,8)
 flat(-54,.024,17,24,64,white,5,paving,5,12)
 for(let i=0;i<3;i++){
  const z=-4+20*i,h=stage>i?10:5
  const label=['PILOT   HOUSE   /   BREAD','NET   LOFT   02','PORT   ELLIS   CANNERY'][i]
  block(-54,z,5.18,6.89)
  facade(-54,z,-PI/2,()=>{
   box(0,h/2,0,13.8,h,10.44,i===0?0xdb9679:white,0,brick)
   gable(0,0,h,2.77,14.9,11.6,i===2?red:paint)
   for(let s of [-1,1]){
    tri([-7.42,h,s*5.3],[7.42,h,s*5.3],[0,h+2.76,s*5.3],iron)
    wall(0,2.12,5.258*s,12.6,2.92,white,2,win[1],.74,.122)
    if(h===10)wall(0,7.28,5.258*s,12.6,4.4,white,2,win[0],.85,.25)
    box(s*5.83,1.68,6.82,.18,3.36,.18,paint)
   }
   box(0,3.45,6.37,13.79,.2,2.97,iron)
   box(0,3.32,7.61,11.48,.065,.1,lit,1)
   sign(0,4.13,5.42,10,.88,label,dark,ivory,true)
  })
  lamp(-63,z+7,4.76)
  if(stage>i){table(-63,z+3);table(-63,z-3)}
  tree(-45,z+7,7.8,1)
  end()
 }
 field(-27,-86,17,39,seeds[0])
 house(-26,-56,PI/2,1,.86)
 portOffice(api)
 for(let z of [75,97])house(-53,z,-PI/2,2,.87)
 for(let x of [-41,11,74,117]){
  for(let z=-104;z< -31;z+=8)tree(x,z,8+Math.abs(z)%5,0)
  end()
 }
}


// A high-wing sound shuttle. Model coordinates use waterline zero and +Z
// forward. Cross-sections define the pressed-metal skins and float chines.
export function planeKit({box,quad,tri,end}){
 const {PI,sin,cos,hypot}=Math
 const gold=0xf4ad2f,orange=0xc54226,teal=0x17484f,white=0xfff4d8,
       alloy=0xbdc7c7,black=0x202b30,glass=0x284854
 const finish=()=>end(0,0,0,0,false)
 function rod(a,b,width,c){
  const [x,y,z]=b.map((v,i)=>v-a[i]),r=hypot(x,z),l=hypot(r,y)
  if(r<.0001)return box(a[0],a[1]+y/2,a[2],width,l,width,c)
  const u=[z/r,0,-x/r],v=[x*y/(r*l),-r/l,z*y/(r*l)]
  function pt(p,k){return p.map((n,i)=>n+(u[i]*(k<2?1:-1)+v[i]*(k===0||k===3?1:-1))*width*.5)}
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(pt(a,j),pt(b,j),pt(b,k),pt(a,k),c,0,0,1,1,j%2?.8:1)
  }
 }
 function loft(sections,profile,point){
  for(let j=1;j<sections.length;j++)for(let k=0;k<profile.length;k++){
   const next=(k+1)%profile.length,p=sections[j-1],q=sections[j]
   quad(point(p,profile[k]),point(p,profile[next]),point(q,profile[next]),point(q,profile[k]),
        q[4],0,0,1,1,Math.min(1,.82+.16*profile[k][1]+.064*profile[k][0]))
  }
 }
 const round=Array.from({length:14},(_,i)=>[cos(i*PI/7),sin(i*PI/7)])
 const fuselage=(s,p)=>[p[0]*s[2],s[1]+p[1]*s[3],s[0]]
 loft([[-5.48,2.16,.02,.04],[-5.1,2.09,.155,.21,gold],[-3.87,2,.315,.38,gold],
  [-1.62,1.94,.71,.72,gold],[-.82,1.99,.826,.88,gold],[1.86,1.99,.828,.88,gold],
  [2.56,2.07,.72,.66,gold],[2.74,2.09,.715,.677,teal],[2.9,2.1,.734,.73,alloy],
  [3.74,2.1,.746,.736,orange],[3.86,2.1,.691,.689,orange],[3.94,2.1,.597,.59,alloy],
  [3.94,2.1,.554,.55,black],[3.875,2.1,.526,.525,black],[3.875,2.1,0,0,black]],round,fuselage)
 loft([[3.86,2.1,.183,.183],[4.16,2.1,.198,.198,alloy],[4.32,2.1,.143,.143,white],[4.424,2.1,.016,.016,white]],round,fuselage)
 for(let j=0;j<9;j++){
  let a=j*PI*2/9
  rod([.219*cos(a),2.1+.219*sin(a),3.91],[.491*cos(a),2.1+.491*sin(a),3.91],.082,0x656869)
 }
 for(let k of [-1,1]){
  // The cabin pillars hold three individual side windows and a split windscreen.
  for(let j=0;j<3;j++){
   let center=1.55-j*.966
   function pane(w,h,offset,c,m){
    const point=(s,v)=>[(.86+offset+v*.039)*k,2.335-h*v,center+s*w]
    quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1),c,m)
   }
   pane(.452,.375,0,black,0);pane(.413,.329,.014,glass,3)
   if(j!==2){
    box(k*.81,1.851,center-.325,.06,.037,.19,black)
    box(k*.826,1.596,center-.448,.018,.586,.025,teal)
   }
  }
  const upper=[.821*k,2.73,2],lower=[.89*k,1.975,2]
  quad(upper,lower,[.678*k,2.006,2.61],[.624*k,2.731,2.12],glass,3)
  quad([.624*k,2.731,2.12],[.678*k,2.006,2.61],[0,2.006,2.77],[0,2.731,2.178],glass,3)
  rod(upper,[.624*k,2.731,2.12],.057,teal)
  rod(lower,[.678*k,2.006,2.61],.045,teal)
  rod([.624*k,2.731,2.12],[.678*k,2.006,2.61],.068,teal)
  quad([.855*k,2,-1.265],[.312*k,2.042,-4.22],[.298*k,1.88,-4.22],[.855*k,1.68,-1.265],teal)
  box(k*.825,1.744,.35,.035,.197,3.35,teal)
  // Main and tail planes have a rolled leading edge and a knife-edge flap.
  const profile=[[-1,0],[-.43,.76],[.56,1],[.93,.7],[1,0],[.86,-.54],[-.66,-.42]]
  const wing=(s,p)=>[s[0]*k,s[1]+p[1]*s[3],s[2]+p[0]*s[5]]
  loft([[0,2.934,.483,.17,0,1.35],[5.8,3.05,.485,.138,gold,1.284],
    [6.73,3.073,.566,.125,gold,1.19],[7.08,3.08,.611,.117,white,1.13],
    [7.76,3.083,.683,.119,orange,1.029],[7.97,3.092,.702,.081,orange,.84],
    [8.055,3.09,.702,.02,orange,.22],[8.06,3.09,.72,.007,orange,0]],profile,wing)
  loft([[0,2.134,-4.562,.11,0,.941],[2.095,2.145,-4.76,.068,gold,.709],
    [2.467,2.145,-4.824,.059,orange,.599],[2.843,2.145,-4.883,0,orange,0]],profile,wing)
  rod([1.02*k,3.003,-.558],[6.78*k,3.136,-.433],.028,teal)
  rod([.57*k,1.345,1.38],[4.91*k,3.003,1.361],.11,alloy)
  rod([.62*k,1.345,-.68],[4.83*k,3.003,-.249],.084,alloy)
  rod([4.8*k,3.003,1.361],[4.8*k,3.003,-.264],.079,teal)
  box(7.972*k,3.1,.95,.127,.097,.177,k===1?0x45e494:0xff654c,1)
  box(k*5.53,3.02,1.769,.458,.126,.043,0xffebbd,1)
  // Two stepped floats, boarding ladder and diagonal spreader bars.
  const chine=[[-.98,.4],[-.75,.9],[0,1],[.75,.9],[.98,.4],[.91,-.35],[0,-1],[-.91,-.35]]
  loft([[-3.566,.096,.039,.057],[-3.2,.091,.205,.145,alloy],[-1.51,.092,.351,.234,alloy],
   [-.37,.089,.4,.302,alloy],[-.34,.044,.4,.363,black],[1.82,.073,.413,.338,alloy],
   [3.139,.189,.362,.284,alloy],[3.64,.29,.204,.19,teal],[3.823,.37,0,.03,teal]],
   chine,(s,p)=>[1.24*k+p[0]*s[2],s[1]+s[3]*p[1],s[0]])
  box(k*1.24,.406,.312,.546,.061,2.91,0x506568)
  box(k*1.24,-.08,-3.36,.047,.46,.37,teal)
  for(let u of [-1,1]){
   rod([k*.56,1.51,.34+1.43*u],[k*1.244,.36,.34+1.38*u],.124,white)
   rod([k*.56,1.38,.34+1.43*u],[k*1.244,.36,.34-1.38*u],.029,alloy)
   rod([k*.815,1.29,.29+.485*u],[k*1.147,.425,.29+.485*u],.055,black)
  }
  for(let i=0;i<3;i++)box(k*(1.078-.085*i),.599+i*.264,.293,.215,.049,1.068,alloy)
  // Rudder and a vermilion cap above the gold registration stripe.
  const p=(y,z)=>[k*.063,y,z]
  quad(p(2.06,-5.48),p(3.91,-5.54),p(3.95,-4.82),p(2.09,-3.355),orange)
  quad(p(3.91,-5.54),p(4.216,-5.62),p(4.216,-5.01),p(3.956,-4.82),gold)
  rod(p(2.17,-5.03),p(3.86,-5.085),.025,teal)
 }
 rod([0,2.006,2.77],[0,2.731,2.178],.063,teal)
 for(let z of [-1.08,1.72])box(0,.293,z,2.4,.09,.134,alloy)
 rod([0,2.12,-3.34],[0,4.218,-5.013],.144,gold)
 rod([0,4.218,-5.013],[0,4.218,-5.61],.143,gold)
 rod([0,4.218,-5.61],[0,2.1,-5.481],.124,orange)
 box(0,4.311,-5.392,.105,.11,.099,0xff552b,1)
 const plane=finish()
 plane.rotors=[]
 for(let i=0;i<7;i++){
  for(let j=0;j<3;j++){
   const a=2*PI*(j+i/7)/3
   const at=(r,w)=>[r*cos(a)-w*sin(a),2.1+r*sin(a)+w*cos(a),4.074+.18*w]
   quad(at(.17,-.05),at(.17,.064),at(1.137,.071),at(1.137,-.125),black)
   quad(at(1.137,-.125),at(1.137,.071),at(1.28,.047),at(1.28,-.11),gold)
  }
  plane.rotors.push(finish())
 }
 // A broken line of white water follows the outer edge of each float.
 plane.wakes=[]
 for(let i=0;i<3;i++){
  for(let side of [-1,1]){
   for(let j=0;j<26;j++){
    const z=1.1-j*.53,edge=side*(1.47+j*.172+.09*sin(2*i+j*4))
    const w=side*(.157+.103*cos(j*5+i)),h=.043+.026*cos(i+j)
    const c=j<10?0xcadad3:0x8caba7
    quad([edge-w,.004,z],[edge,h,z-.065],[edge+.15*side,h*.68,z-.52],
         [edge+.15*side-w,.003,z-.52],c)
    tri([edge+.13*side,h*.7,z-.48],[edge,h,z],[edge+w*1.57,.003,z-.15],c)
   }
  }
  plane.wakes.push(finish())
 }
 return plane
}


// Timed cubic Hermite knots [second, east, south, height, dE, dS, climb].
// Docking, run-up and flare share tangents. Heading follows the curve rather
// than interpolating angles through north. The full route stays over water.
const airRoute=[
 [24,-115.4,-98,0,0,0,0],
 [28,-118,-89,0,-1.95,3.6,0],
 [36,-163,-65,0,-9,4,0],
 [46,-362,22,0,-31,13.5,0],
 [54,-601,146,43,-30,12,6.5],
 [62,-829,151,83,-22,-18,2],
 [70,-903,-98,95,8,-34,0],
 [80,-673,-351,71,34,-6,-5],
 [89,-399,-304,0,27,16,0],
 [103,-163,-164,0,6,3.55,0],
 [115,-118.2,-105,0,1.68,2.75,0],
 [120,-115.4,-98,0,0,0,0]
]
export function airPose(t){
 let s=((t%120)+120)%120
 // The 52-second ferry and 120-second air service share a 13-flight
 // cycle. Ease taxi speed through the two berth conflicts in that cycle.
 if(s>24&&s<46){
  const run=Math.floor(t/120)%13
  const u=Math.min(1,(s-24)/7,(46-s)/7)
  s+=(run===6?-3.5:run===9?3.5:0)*u*u*(3-2*u)
 }
 const swell=.037*Math.sin(2*Math.PI*32*s/120)
 if(s<=24)return [-115.4,-1+swell,-98,0]
 const j=airRoute.findIndex(p=>p[0]>=s)
 const a=airRoute[j-1],b=airRoute[j],dt=b[0]-a[0],u=(s-a[0])/dt
 const q=u*u*(3-2*u),r=u*(1-u)*(1-u),w=u*u*(u-1)
 const at=i=>a[i]+q*(b[i]-a[i])+dt*(r*a[i+3]+w*b[i+3])
 const speed=i=>6*u*(1-u)*(b[i]-a[i])/dt+(1-u)*(1-3*u)*a[i+3]+u*(3*u-2)*b[i+3]
 const alt=at(3)
 return [at(1),alt-1+swell*Math.max(0,1-alt*.5),at(2),Math.atan2(speed(1),speed(2))]
}

export function airActors({t,push,plane}){
 const pose=airPose(t),s=t%120
 push(plane,...pose)
 const frame=s<21?0:Math.floor((s-21)*26)%7
 push(plane.rotors[frame],...pose)
 if((s>30&&s<46)||(s>89&&s<111)){
  push(plane.wakes[Math.floor(s*9)%3],pose[0],-.975,pose[2],pose[3])
 }
}

import {catMotion} from './catTouch.js'

// Pick a corner by address and floor. Previews, revisits and the street all
// use the same assignment, independent of the simulation's random stream.
const {sin,cos,PI,abs,round,min,max}=Math
export const coats=[
 // fur, bib & socks, muzzle, ear lining, eyes, collar
 [0x30303b,0x403d48,0x56505a,0xb57980,0xf4c454,0xb375ff],
 [0xe99148,0xffeacc,0xffeacc,0xffada0,0x91d1aa,0x288684],
 [0x363c45,0xfff5df,0xfff5df,0xc38791,0xbadb74,0xe74f4b],
 [0x9699a6,0xe5e2db,0xeee8dd,0xe7a29c,0x91dfea,0x336493],
 [0xfff3d9,0xe0b577,0xf5debc,0xd38786,0x63bfd4,0xcf4469],
 [0x92553c,0xf7e9d4,0xffeacc,0xe59284,0x9fcf7c,0x43bfb7]
]
export function catAt(address,floor,side,town=0,frontOnly=false){
 const key=address.id??(round(address.x*10)*997+round(address.z*10)*31+town*7919)
 let n=Math.imul(key,0x9e3779b1)+Math.imul(floor-2,0x85ebca6b)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n^=n>>>15
 // Compact cottages have just one glazed elevation. Move the same
 // window-seat cat there so it is still reachable from the street.
 const corner=frontOnly?side:(side-((n>>>15)&3)+4)%4
 if(corner===0||corner===2&&(n&4))return {perched:corner===0,coat:(n>>>(corner?5:3))%coats.length,phase:(n>>>9)%31}
}

// Only the room is static. The cat moves behind the separate vertical frame.
export function catWindows(c){
 for(let i=0;i<8;i++){
  c.save();c.translate(i*64,0)
  const glow=c.createRadialGradient(41,35,0,41,32,42)
  glow.addColorStop(0,'#ffebb6');glow.addColorStop(.64,i%2?'#e39b65':'#f6bc79');glow.addColorStop(1,'#67483e')
  c.fillStyle=glow;c.fillRect(0,0,64,64)
  c.fillStyle='#58343388'
  for(let j=0;j<4;j++)c.fillRect(3+j*3,0,2,56)
  c.fillRect(20,0,1,18);c.fillStyle='#fff2c9';c.fillRect(15,17,11,4)
  c.fillStyle='#253039';c.fillRect(0,16,64,2);c.fillRect(0,55,64,9)
  c.lineWidth=3;c.strokeStyle='#253039';c.strokeRect(0,0,64,64)
  c.restore()
 }
}

// +Z points towards the nose. Separate meshes let the head follow sounds,
// the eyes blink and the tail swing from its root on both renderers.
export function catKit({tri,ball,end}){
 const finish=()=>end(0,0,0,0,false)
 const oval=(x,y,z,w,h,d,color,r=0)=>ball(x,y,z,w,h,d,color,9,r)
 const ink=0x171622
 oval(0,0,0,.31,.006,.32,0x915136)
 const seatShadow=finish()
 oval(0,0,0,.28,.006,.46,0x7d543a)
 const floorShadow=finish()
 return coats.map(([fur,bib,muzzle,ear,iris,collar],i)=>{
  oval(0,0,0,.238,.202,.4,fur)
  oval(0,.028,.143,.19,.229,.168,fur)
  oval(0,-.004,.187,.148,.19,.098,bib)
  const body=finish()
  oval(0,.123,-.045,.232,.25,.238,fur)
  oval(0,.205,.022,.187,.238,.177,fur)
  oval(0,.176,.069,.145,.214,.117,bib)
  for(const s of [-1,1]){
   oval(.082*s,.078,-.042,.122,.149,.192,fur)
  }
  const sitting=finish()
  oval(0,.094,0,.073,.172,.076,fur)
  oval(0,.028,.024,.079,.056,.096,bib)
  const paw=finish()
  oval(0,0,0,.043,.026,.029,0xf38792)
  const tongue=finish()
  // Three feathers and a bell, hanging from a fine thread.
  oval(0,.24,0,.004,.49,.004,0xffebcd)
  oval(0,0,0,.04,.04,.04,0xffb32d)
  for(let j=-1;j<=1;j++)oval(.024*j,-.047,0,.034,.115,.027,[0xff7e74,0xffe1aa,0x43dfd1][j+1],j*.56)
  const toy=finish()
  oval(0,-.078,-.007,.158,.046,.149,collar)
  oval(0,-.105,.068,.039,.044,.019,0xffcb5e)
  oval(0,.021,0,.258,.222,.221,fur)
  for(const s of [-1,1]){
   const a=[s*.039,.099,.05],b=[s*.122,.049,.026],tip=[s*.108,.19,-.004],back=[s*.058,.058,-.084]
   for(const [v,w] of [[a,b],[b,back],[back,a]])tri(v,w,tip,fur,9)
   tri([s*.063,.098,.053],[s*.109,.078,.039],[s*.104,.161,.011],ear,9)
   oval(s*.026,-.017,.101,.072,.052,.036,muzzle)
   for(const dy of [-.01,.006]){
    tri([s*.039,-.018,.113],[s*.042,-.014,.113],[s*.16,dy*2-.02,.13],0xe4d4c0,9)
   }
   if(i===1||i===3||i===5)oval(s*.032,.096,.077,.016,.05,.017,i===1?0xab542b:i===5?0x5d3026:0x575970,s*.29)
  }
  tri([-.015,-.005,.121],[.015,-.005,.121],[0,-.018,.125],0xe58985,9)
  const head=finish()
  for(const s of [-1,1]){
   // Almond eyes tilted up at the outer corner, a slit pupil and a small glint.
   oval(s*.054,.03,.098,.05,.04,.022,ink,s*.22)
   oval(s*.054,.03,.102,.044,.034,.021,iris,s*.22)
   oval(s*.054,.03,.109,.012,.032,.017,ink)
   oval(s*.054-.008,.037,.116,.007,.007,.005,0xfffdf1)
  }
  const eyes=finish()
  for(const s of [-1,1])oval(s*.054,.028,.103,.048,.006,.009,ink,s*.22)
  const blink=finish()
  oval(0,.107,0,.079,.171,.087,fur)
  oval(0,.036,.008,.071,.068,.078,bib)
  oval(0,.026,.028,.076,.053,.093,bib)
  const leg=finish()
  // Taper the tail along a curved spine, with a rounded contrasting tip.
  function tail(up){
   let last
   for(let j=0;j<=14;j++){
    const t=j/14,r=.033-.01*t,y=up?.33*sin(t*1.96):.018*sin(t*PI)
    const x=up?.08*t*t:.26*t,z=up?-.16*sin(t*2.7):-.13*sin(t*3.5)
    const ring=[]
    for(let k=0;k<8;k++){
     const u=r*cos(k*PI/4),v=r*sin(k*PI/4)
     ring.push(up?[x+u,y+v*sin(t*1.96),z+v*cos(t*1.96)]:[x,y+u,z+v])
    }
    if(last)for(let k=0;k<8;k++){
     const l=(k+1)%8,col=j>11?bib:fur
     tri(last[k],ring[k],ring[l],col,9);tri(last[k],ring[l],last[l],col,9)
    }
    if(j===14)oval(x,y,z,r*2,r*2,r*2,bib)
    last=ring
   }
   return finish()
  }
  return {seatShadow,floorShadow,body,sitting,paw,tongue,toy,head,eyes,blink,leg,tail:tail(true),curl:tail(false)}
 })
}

export function showCat(room,kit,time,push,eye){
 const {cat,Z,world}=room
 if(!cat)return
 const {clock,stroke,held,play,chase}=catMotion(cat,time)
 const t=clock+cat.phase,m=kit[cat.coat],parts=[]
 const nuzzle=stroke*sin(held*5.4)
 const natural=(1-stroke)*(1-chase)
 const groom=cat.perched?natural*max(0,min(1,(t%16-4)*2,(7.5-t%16)*2)):0
 const knead=cat.perched?max(stroke,natural*max(0,min(1,t%16-9,14-t%16))):0
 const sway=sin(play*4.5),swat=chase*abs(sway)**5
 const pawSide=sway>0?1:-1
 const lick=groom*(.5+.5*sin(t*10))
 let {u,v,y}=cat,angle=2.55,lift=0
 // Each pass has a gentle start and stop and a pause to look around.
 const pass=t%20,back=pass>=10,beat=pass%10
 const f=min(1,beat/8),progress=f*f*(3-2*f)
 const along=back?1-progress:progress
 const stride=progress*(2*Z-3.5)*PI/.23
 if(!cat.perched){
  v=-Z+2.14+along*(2*Z-3.5)
  u=.15+.28*sin(along*2*PI)
  angle=(back?PI:0)+.32*cos(along*2*PI)+PI*max(0,beat-9)
  lift=.009*abs(sin(stride))*sin(PI*f)
 }
 const [x,z]=world(u,v),a=room.a+angle,c=cos(a),s=sin(a)
 const place=(mesh,i,h,j,turn=0)=>{
  const part=[mesh,x+c*i+s*j,room.y+y+h,z+c*j-s*i,a+turn]
  push(...part)
  if(mesh!==m.seatShadow&&mesh!==m.floorShadow)parts.push(part)
 }
 if(cat.perched){
  place(m.seatShadow,0,.001,0)
  place(m.sitting,0,0,0)
  place(m.curl,0,.049,-.104,.32+.21*sin(t*1.8)+.42*nuzzle+.5*chase*sin(play*7))
  for(const side of [-1,1]){
   const press=knead*(.5+side*.5*sin(time*10)),bat=side===pawSide?swat:0
   const wash=side===1?groom:0
   place(m.paw,side*(.046+.054*bat),.04*press+.139*wash+.16*bat,.085+.04*press+.059*wash+.092*bat)
  }
 }else{
  place(m.floorShadow,0,0,0)
  place(m.body,0,.211+lift,0)
  place(m.tail,0,.211+lift,-.15,.39*sin(t*1.94)+.5*nuzzle)
  for(const i of [-1,1])for(const j of [-1,1]){
   const gait=stride+(i*j<0?PI:0)
   const bat=j>0&&i===pawSide?swat:0
   place(m.leg,i*(.063+.045*bat),.046*max(0,sin(gait))*sin(PI*f)*(1-stroke)+.124*bat,j*.127-.072*cos(gait)*sin(PI*f)+.093*bat)
  }
 }
 // Glance toward a visitor who steps into view, without twisting backwards.
 const dx=eye.x-x,dz=eye.z-z
 const bearing=Math.atan2(c*dx-s*dz,s*dx+c*dz)
 const attention=max(0,min(1,3-Math.hypot(dx,dz),2-abs(bearing)))
 const turn=(.48*sin(t*.83)+.21*sin(t*2.12))*(1-.85*attention)+attention*max(-.95,min(.95,bearing))
 const nose=cat.perched?.061:.19
 if(chase>0){
  // Keep the toy outside the pet hitbox. A paw can catch the tassel.
  const i=.176*sway,j=nose+.209-.037*swat
  push(m.toy,x+c*i+s*j,room.y+y+.33+.53*(1-chase)-.067*swat+.047*cos(play*9),z+c*j-s*i,a+sway)
 }
 const h=(cat.perched?.361:.325)+lift+.004*sin(t*2.5)+.034*stroke-.061*groom-.014*lick-.023*swat-.009*knead
 const look=turn*(1-.45*stroke)*(1-groom)*(1-chase)+.38*nuzzle+.28*groom+.86*chase*sway
 const slow=attention>.4&&t%11>7.9&&t%11<8.65
 const lateral=.032*nuzzle+.02*groom
 if(lick>.57)place(m.tongue,lateral+sin(look)*.116,h-.053,nose+cos(look)*.116,look)
 for(const part of [m.head,stroke>.25||groom>.55||(!chase&&(slow||t%4.6<.17))?m.blink:m.eyes])
  place(part,lateral,h,nose+.02*stroke+.02*swat,look)
 return parts
}

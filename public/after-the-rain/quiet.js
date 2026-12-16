import {streetWorks} from './rail.js'
// Willow Lane joins the highway south of town to the eastbound cross street.
// A pair of existing farmhouses remains as the adjoining fields are subdivided.
const {PI,sin,cos,atan2,round,exp}=Math
const playing=a=>a.life.filtered&&a.minute>=960&&a.minute<1260
const load=a=>{
 const peak=(a.minute>=405&&a.minute<570)||(a.minute>=935&&a.minute<1125)
 const overnight=a.minute<340||a.minute>1330
 return Math.max(12,(overnight?18:peak?138:77)+a.estates*16+3*(a.roadDemand||0)-(a.rail?14:0)+(streetWorks(a.railPhase)&&!a.keepOpen?56:0))
}

export function quietTick(a){
 // New drivers gradually discover the shortcut. A physical filter stops it immediately.
 if(a.life.filtered){a.life.traffic=0;return}
 const target=load(a)
 let rate=Number.isFinite(a.life.traffic)?a.life.traffic:target
 a.life.traffic=Math.min(200,Math.max(0,rate+(target-rate)*(1-exp(-a.dt/13))))
}

export function quietInfo(a){
 if(!a.life.filtered)return 'Willow Lane · '+round(a.life.traffic??load(a))+' through trips per hour. '+(streetWorks(a.railPhase)&&!a.keepOpen?'Rail crews are diverting traffic. Filter the shortcut to keep cars off this street.':a.roadDemand?'More drivers are using the shortcut. Filter it for evening hockey.':'Filter the shortcut for evening hockey.')
 if(playing(a))return 'Willow Lane · Hockey until 21:00. The shortcut is closed to through traffic.'
 return 'Willow Lane · No through traffic. Street hockey runs from 16:00 to 21:00.'
}

function net(a,z,k){
 const {box,block}=a
 const red=0xb23d28,mesh=0xc5c3ae,back=z+k*.69
 // Welded front hoop and a light rectangular cord net.
 for(let s of [-1,1]){
  box(26+s*.93,.595,z,.064,1.16,.06,red)
  box(26+s*.93,.556,back,.038,1.08,.039,red)
  for(let y of [.068,1.087])box(26+s*.93,y,z+.34*k,.043,.044,.7,red)
 }
 box(26,1.166,z,1.91,.062,.065,red)
 box(26,.063,back,1.9,.058,.058,red)
 for(let j=-6;j<=6;j++)box(26+j*.142,.564,back,.013,1.045,.013,mesh)
 for(let j=1;j<=8;j++){
  let y=.07+.128*j
  box(26,y,back,1.86,.012,.011,mesh)
  for(let s of [-1,1])box(26+s*.93,y,z+k*.345,.014,.013,.69,mesh)
 }
 block(26,z+.34*k,.94,.33)
}

export function quietScene(a){
 const {box,flat,house,field,landmark,sign,facade,lamp,bench,block,asphalt,white,paving,steel,end}=a
 const filtered=a.life.filtered
 for(let k=0;k<3;k++){
  const x=26+36*k
  if(k>0&&a.estates<=k){field(x,88,33,45,0x858755);continue}
  // In phase zero the lane winds between two farmhouses and strips of cropland.
  for(let side of [-1,1]){
   const hx=x+side*8.78
   for(let j=0;j<3;j++){
    const z=70+13*j
    if(a.estates>k||j===1)house(hx,z,-side*PI/2,(j+k+1)%3,.83)
    else field(x+side*10,z,11.8,10.5,0x7e8240)
   }
   flat(x+side*3.72,.028,82.8,1.34,41.3,white,5,paving,1,9)
  }
  flat(x,.016,84.6,6.15,47.8,white,6,asphalt,1,9)
  lamp(x+3.93,92,4)
  if(k===0)lamp(x-3.94,75,4)
  end()
 }
 flat(16.8,.019,106.48,24.55,6.18,white,6,asphalt,4,1)
 flat(17.1,.022,110.21,24.4,1.12,white,5,paving,5,1)
 // Glazed enamel street name on a narrow galvanized post.
 box(22.42,1.43,64,.075,2.91,.07,steel)
 facade(22.42,64,PI,()=>sign(0,2.59,.06,2.63,.52,'WILLOW  LN','#214238','#f3e8cf'))
 flat(26,.033,63.9,5.8,.21,0xe3ddd0)
 landmark('Willow Lane',23.6,83)
 landmark('South fields',8,73)
 if(filtered){
  for(let k of [-1,1]){
   let z=83+k*16
   for(let s=-2;s<=2;s++){
    let x=26+1.33*s
    box(x,.51,z,.145,.97,.145,steel)
    box(x,.79,z,.15,.135,.15,0xe7b353,9)
    box(x,.988,z,.153,.077,.153,0xddddcc)
    block(x,z,.078,.078)
   }
   net(a,83+k*10.75,k)
   flat(26,.031,83+k*10.75,4.9,.07,0xb2735b)
  }
  facade(22.46,71,PI,()=>sign(0,1.59,.13,2.35,.47,'PLAY  STREET','#244248','#ffdfac'))
  box(22.46,.875,71,.08,1.75,.085,steel)
  flat(26,.031,83,5.15,.056,0xa1a49f)
  // Paired benches for the home side and visitors.
  for(let k of [-1,1])facade(26+k*3.43,83+k*3.62,-k*PI/2,()=>bench(0,0))
 }
 end()
}

// Arc-length parametrisation keeps each car at a steady speed through the bends.
const bend=5*PI/2
function shortcut(a,i,u){
 if(u<21)return a.car(i,2,134-u,PI)
 u-=21
 if(u<bend)return a.car(i,7-5*cos(u/5),113-5*sin(u/5),PI-u/5)
 u-=bend
 if(u<15)return a.car(i,7+u,108,PI/2)
 u-=15
 if(u<bend)return a.car(i,22+5*sin(u/5),103+5*cos(u/5),PI/2+u/5)
 u-=bend
 if(u<39)return a.car(i,27,103-u,PI)
 u-=39
 if(u<bend)return a.car(i,32-5*cos(u/5),64-5*sin(u/5),PI-u/5)
 u-=bend
 if(u<98)a.car(i,32+u,59,PI/2)
}

// These two small props are shared by every town and survive scene changes.
export function quietKit({box,pole,quad,end}){
 const shaft=0xe0aa64
 const upper=[[.162,1.08,.06],[.201,1.08,.06],[.201,1.08,.098],[.162,1.08,.098]]
 const lower=[[.185,.076,.805],[.224,.076,.805],[.224,.076,.843],[.185,.076,.843]]
 for(let i=0;i<4;i++)quad(upper[i],upper[(i+1)%4],lower[(i+1)%4],lower[i],shaft,0,0,1,1,i%2?.84:1)
 box(.05,.059,.825,.357,.098,.044,0x1d2023)
 box(.196,.076,.825,.064,.086,.05,0xc18a47)
 box(.182,1.092,.077,.054,.052,.056,0x161a1e)
 const stick=end(0,0,0,0,false)
 pole(0,.027,0,.118,.049,0xeb6824,9)
 return {stick,puck:end(0,0,0,0,false)}
}

// Each possession ends at a player's blade. Interpolate between the players'
// predicted positions at the two contact times, so the puck has its own velocity.
function player(i,t){
 const k=i<3?1:-1
 let x,z
 if(i%3===0){x=26+.68*sin(t*1.15);z=83+9.68*k}
 else if(i%3===1){x=26+k*1.29+.57*cos(t*1.53);z=83+5.84*sin(t*.49-.28)+k*1.94}
 else{x=26+.64*sin(t*1.3+k);z=83+2.48*sin(t*.64-.6)+k*5.74}
 return [x,z]
}
const rally=[3,5,4,1,0,2,1,4]
function contact(beat){
 const i=rally[beat%rally.length],t=beat*1.38
 const [x,z]=player(i,t),[u,v]=player(rally[(beat+1)%rally.length],t)
 const direction=atan2(u-x,v-z)
 return {i,direction,x:x+.825*sin(direction),z:z+.825*cos(direction)}
}
export function quietActors(a){
 const {t,walk}=a
 if(!a.life.filtered){
  const rate=a.life.traffic??load(a)
  const count=rate>125?3:rate>58?2:1
  for(let i=0;i<count;i++)shortcut(a,4+i,(t*6.9+i*211/count)%211)
  return
 }
 if(!playing(a))return
 const q=t/1.38,beat=Math.floor(q),u=q-beat,start=contact(beat),stop=contact(beat+1)
 const bx=start.x+(stop.x-start.x)*u,bz=start.z+(stop.z-start.z)*u
 const {hockey,push}=a
 push(hockey.puck,bx,.025,bz,0)
 for(let i=0;i<6;i++){
  const [x,z]=player(i,t)
  let yaw=atan2(bx-x,bz-z)
  // Turn to receive the puck. Blend the shortest arc to avoid a full spin.
  if(i===stop.i||i===start.i){
   const receiving=i===stop.i,delta=(receiving?stop:start).direction-yaw
   yaw+=atan2(sin(delta),cos(delta))*Math.max(0,1-4*(receiving?1-u:u))
  }
  walk(41+i,x,z,yaw,i%3!==0,i%3===1?1.45:1.19)
  push(hockey.stick,x,.03,z,yaw)
 }
}

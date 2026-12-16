import {fauna,moreAnimals,pose,ground} from './chanceFauna.js'
import {inTown,lastChance,grade,blocked,deckHeight} from './lastChance.js'

const {sin,cos,PI,min,max,abs,hypot,floor}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>x*x*(3-2*x)
export const species={
 ...fauna,
 fox:['Red fox','A white brush tip slips between the wagon ruts. The fox stops with one forepaw raised, listening.'],
 raven:['Common raven','The freight gate makes a good lookout. From up there a raven can see the length of the road.'],
 hare:['Snowshoe hare','Two long hind prints ahead of two small ones in the schoolyard. Come back in winter and look for black ear tips against the snow.'],
 moose:['Moose','At the post office the old trail widens. Long legs carry a moose across it in a handful of strides. At the upper claims another grazes inside the fallen cabin.']
}
export function restoreSightings(ids){
 return Array.isArray(ids)?Object.keys(species).filter(id=>ids.includes(id)):[]
}
// The same routes and poses feed both renderers. Keep animals anchored to
// the site when the camera turns or the terrain streams in another tile.
export function townAnimals(p,time,season,hour,flight,chance,alarm=0){
 if(flight||!inTown(p.x,p.z,42))return []
 const out=[],winter=season===3,night=hour>=1230||hour<360
 function add(kind,m,x,y,yaw,phase,moving,t,variant=0){
  const z=lastChance.z-m
  x+=lastChance.x
  const distance=hypot(p.x-x,p.z-z)
  if(distance>42)return
  const alert=clamp((9-distance)/5)
  const watch=Math.atan2(x-p.x,p.z-z)+PI/2-yaw
  const look=alert*max(-.66,min(.66,Math.atan2(sin(watch),cos(watch))))+(1-alert)*.14*sin(t*1.73)
  out.push({kind,variant,x,y,z,yaw,phase,moving,look,t,winter,antlers:season===2,distance})
 }
 // Pause to sniff at each verge and turn before starting back. The hares
 // cover ground only while airborne and keep separate lanes by the school.
 function cross(kind,m,span,seconds,rest,offset,variant=0){
  const t=time+offset,leg=seconds+rest,side=floor(t/leg)%2?-1:1
  const a=t%leg,u=min(1,a/seconds),turn=ease(clamp((a-seconds-.4)/(rest-.8)))
  const moving=clamp(min(a,seconds-a)*4)
  let along=ease(u),lift=0,phase=along*2*span*2*PI/(kind==='moose'?1.85:1.06)
  if(kind==='hare'){
   const n=u*8,hop=clamp((n-floor(n))/.73)
   along=(floor(n)+hop)/8;phase=PI*hop;lift=.29*sin(phase)
  }
  const x=side*span*(2*along-1)
  // Bow the crossing away from a walker standing in the path.
  const gap=hypot(x+lastChance.x-p.x,m-lastChance.z+p.z)
  const detour=(kind==='moose'?1.8:kind==='fox'?1.12:.8)*ease(clamp(1-gap/3.1))
  const y=lift+(abs(x)>.63&&abs(x)<1.44?.028:0)
  add(kind,m+detour,x,y,PI*((side<0?1:0)+turn),phase,moving,t,variant)
 }
 cross('fox',5,3.65,6,4,2)
 cross('fox',122,3.8,7,6,9)
 cross('hare',191,3.75,4,5,1.2)
 cross('hare',194,3.5,4.6,6.1,7)
 cross('moose',279,4.6,12,9,4)
 // A second animal passes through the collapsed eastern cabin, keeping
 // clear of the surviving chimney, two metres south of the foundation.
 const cycle=time%54,returning=cycle>27
 const u=clamp((returning?cycle-27:cycle)/17)
 const x=-3.6+13.1*(returning?1-ease(u):ease(u))
 const turn=ease(clamp(((cycle%27)-19)/6))
 add('moose',325.6,x,.255*ease(clamp(x-6.45)),PI*((returning?1:0)+turn),ease(u)*44.5,clamp(6*u*(1-u)),time,1)
 if(!night){
  // Each raven leaves its perch, circles out over the road and folds
  // its wings at touchdown. Perch heights match the gate, awning and car.
  function raven(m,dx,h,offset){
   const t=time+offset,u=clamp((t%24-13)/11),a=u*2*PI
   const flight=sin(PI*u),moving=clamp(flight*5)
   const direction=m===403?-1:1
   const x=dx*cos(a)+1.65*sin(a),z=m+direction*7*(1-cos(a))
   const yaw=Math.atan2(direction*7*sin(a),1.65*cos(a)-dx*sin(a))
   add('raven',z,x,h+3.5*flight,yaw,t*21,moving,t)
  }
  raven(8,-2.1,5.145,0)
  raven(62,-5.6,3.44,8)
  raven(403,.45,1.79,4)
  // The curved flight stays over the hillside instead of crossing the church.
  const t=time+5,u=clamp((t%24-13)/11),a=2*PI*u
  add('raven',288-6*sin(a),18+4*(1-cos(a)),2.06+3.5*sin(PI*u),Math.atan2(-6*cos(a),4*sin(a)),t*21,clamp(sin(PI*u)*5),t)
 }
 if(alarm>0||!night){
  for(let i=0;i<5;i++){
   // The bell flushes the flock, which wheels back onto its own eave.
   const f=alarm?clamp(1-alarm/8.5):0,a=f*PI*2,airborne=sin(PI*f)
   const x=7-(5+i*.55)*(1-cos(a)),m=299+(i-2)*1.4+3.3*sin(a)
   const y=8.03+grade(299,11)-grade(m,x)+(5+i*.64)*airborne
   add('raven',m,x,y,Math.atan2(3.3*cos(a),-(5+i*.55)*sin(a)),time*24,clamp(airborne*6),time)
  }
 }
 moreAnimals(add,cross,p,time,season,night,chance)
 return out.sort((a,b)=>b.distance-a.distance)
}

// Require a nearby, sustained view from the open street. A walk behind a
// shop, an overflight or a sighting behind the player cannot fill the notes.
export function inFocus(animals,p,yaw,pitch,aspect){

 const eye=deckHeight(p.x,p.z)??ground(lastChance.z-p.z,p.x-lastChance.x)
 for(let i=animals.length-1;i>=0;i--){
  const a=animals[i],u=a.x-p.x,v=a.z-p.z
  const h=a.y+ground(lastChance.z-a.z,a.x-lastChance.x)-eye+
   ({fox:.39,moose:1.4,hare:.24,raven:.26,dog:.55,cat:.32,hen:.32,horse:1.5,goat:.84,owl:.35,beaver:.16,bear:.8,salmon:0}[a.kind])-1.74
  const f=u*sin(yaw)-v*cos(yaw),depth=f*cos(pitch)+h*sin(pitch)
  if(depth<.6||depth>(a.kind==='moose'?23:15))continue
  let hidden=false
  if(a.y<3&&(abs(p.x-lastChance.x)>6||abs(a.x-lastChance.x)>6)){
   for(let j=1;j<32;j++)if(blocked(p.x+u*j/32,p.z+v*j/32)){hidden=true;break}
  }
  if(!hidden&&abs(u*cos(yaw)+v*sin(yaw))<depth*min(.53,aspect*.59)&&abs(h*cos(pitch)-f*sin(pitch))<depth*.53)return a.kind
 }
}

// Body coordinates point along +X. Joint angles pivot around the hip,
// shoulder or wing root so the nearer limbs separate in profile.
export function animalParts(a,put){
 const {kind,t,moving,phase,look}=a
 const black=0x211e20,cream=0xffebce
 const oval=(color,x,y,z,w,h,d,roll=0,tilt=0)=>put(false,color,x,y,z,w,h,d,roll,tilt)
 const point=(color,x,y,z,w,h,d,roll=0,tilt=0)=>put(true,color,x,y,z,w,h,d,roll,tilt)
 if(fauna[kind])return pose(a,oval,point)
 const sides=[-1,1]
 if(kind==='raven'){
  const ink=0x171e2a,blue=0x283447,bob=.018*sin(3*t)
  oval(ink,0,.24,0,.285,.146,.139,.28)
  oval(ink,.19,.39+bob,look*.11,.135,.13,.12)
  oval(black,.34,.38+bob,look*.19,.125,.049,.047,-.13)
  if(moving&&t%24>16)oval(0xf2c05b,.454,.34+bob,look*.19,.053,.062,.029)
  oval(blue,-.25,.164,0,.21,.042,.108,.24)
  for(const s of sides){
   oval(0x879aa8,.25,.424+bob,look*.11+s*.095,.018,.018,.018)
   oval(black,.014,.082,s*.05,.017,.089,.018,-.21)
   const r=moving*sin(phase)*.97,len=.11+.245*moving
   oval(blue,-.055,.27+len*sin(r),s*(.08+len*cos(r)),.23,.055,len,.22,-s*r)
   for(let i=0;i<4;i++)oval(ink,-.26+.07*i,.217+1.81*len*sin(r),s*(.1+1.81*len*cos(r)),.132,.026,.04+.13*moving,.23,-s*r)
  }
  return
 }
 if(kind==='hare'){
  const fur=a.winter?0xf4f5ea:0xaa825c,ear=.24+.32*sin(phase)+.09*sin(t*4)
  oval(fur,-.04,.175,0,.256,.169,.147,.21)
  oval(cream,-.275,.195,0,.079,.065,.065)
  oval(fur,.17,.319,look*.065,.15,.125,.112)
  oval(black,.305,.304,look*.12,.024,.019,.022)
  for(const s of sides){
   oval(fur,-.105,.135,s*.108,.14,.13,.069)
   oval(cream,-.037,.036,s*.116,.166,.043,.05,-.32*sin(phase))
   oval(fur,.139,.09,s*.068,.042,.092,.039,.32*sin(phase))
   const z=look*.065+s*.05
   oval(fur,.157-.115*sin(ear),.41+.103*cos(ear),z,.045,.148,.031,ear)
   oval(black,.157-.25*sin(ear),.41+.237*cos(ear),z,.034,.045,.025,ear)
   oval(black,.224,.347,z+.042*s,.025,.027,.02)
  }
  return
 }
 const bull=kind==='moose',coat=bull?0x624633:0xd5692e
 const bob=.014*sin(2*phase)*moving,headZ=look*(bull?.6:.24)
 const dip=(1-moving)*(.5+.5*sin(t*2))*(bull?.31:.095)
 const h=(bull?1.4:.398)+bob,H=(bull?1.84:.554)+bob-dip
 oval(coat,0,h,0,bull?1.06:.435,bull?.55:.177,bull?.41:.148)
 if(bull){
  oval(0x493529,.46,h+.26,0,.6,.48,.36,.12)
  oval(0x493529,.86,H-.11,headZ*.38,.58,.313,.28,.23-dip)
  oval(coat,1.26,H,headZ,.39,.318,.25,-.37)
  oval(0x88654c,1.54,H-.192,headZ*1.25,.293,.194,.22,-.47)
  oval(black,1.77,H-.258,headZ*1.25,.089,.09,.173)
  oval(0x382922,1.12,H-.396,headZ,.11,.241,.111,.2)
 }else{
  oval(cream,.277,h-.012,0,.183,.196,.143)
  oval(coat,.346,H-.08,headZ*.42,.217,.168,.148,.47)
  oval(coat,.463,H,headZ,.176,.152,.151)
  oval(cream,.589,H-.048,headZ*1.38,.131,.068,.085,-.11)
  oval(black,.697,H-.034,headZ*1.38,.042,.033,.044)
  const wave=.12*sin(t*2.7)
  oval(coat,-.592,h-.064,wave,.35,.126,.12,.22)
  oval(cream,-.905,h-.124,wave*1.52,.147,.086,.081,.09)
 }
 for(const s of sides){
  if(bull){
   oval(black,1.398,H+.051,headZ+s*.216,.038,.042,.036)
   oval(coat,1.1,H+.271,headZ+s*.258,.105,.193,.085,.48,-s*.66)
   if(a.antlers){
    oval(0xc49d6a,1.18,H+.389,headZ+s*.503,.255,.086,.453,.1,-s*.48)
    for(let j=0;j<4;j++)point(0xedd3a0,.956+j*.167,H+.65,headZ+s*(.77+.06*sin(j)),.057,.31+.11*sin(j),.064,.42-j*.28,-s*.33)
   }
  }else{
   point(black,.413,H+.164,headZ+s*.096,.089,.208,.065,.14,-s*.16)
   point(coat,.439,H+.147,headZ+s*.096,.073,.172,.058,.14,-s*.16)
   oval(black,.55,H+.022,headZ+s*.115,.026,.029,.022)
  }
  for(const k of sides){
   const l=bull?1.18:.352,hip=k*(bull?.61:.245),z=s*(bull?.196:.08)
   const a=phase+(s>0?PI:0)+(k>0?(bull?PI*.56:PI):0)
   const listening=!bull&&s===1&&k===1?(1-moving)*.078:0
   const dx=sin(a)*moving*l*(bull?.34:.55)+listening*.68
   const lift=max(0,cos(a))*moving*l*.135+listening
   // Connect both segments at the knee, including during the swing phase.
   const knee=dx*.39+k*lift*.55,foot=.052*l+lift
   function bone(color,x,y,u,v,r){
    oval(color,hip+(x+u)/2,(y+v)/2,z,r,hypot(u-x,v-y)*.59,r*.89,Math.atan2(u-x,y-v))
   }
   bone(coat,0,l*1.12,knee,l*.59,l*.128)
   bone(bull?0xb29675:black,knee,l*.59,dx,foot,l*.067)
   oval(black,hip+dx+l*.027,foot,z,l*.105,l*.061,l*.075)
  }
 }
}

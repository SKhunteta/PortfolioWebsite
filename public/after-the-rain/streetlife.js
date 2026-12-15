import {foldPoint,keepsHood,makePull} from './hoodMotion.js'
// Street residents use the same +Z forward convention as the train and walkers.
// Each part is uploaded once. Gaits and head turns only change instance transforms.
const {PI,sin,cos,abs,min,max,hypot,atan2,floor}=Math
const tau=2*PI,mod=(x,n)=>(x%n+n)%n,clamp=x=>min(1,max(0,x))
const ink=0x171922,cream=0xeee2cb,slate=0x273240
// The walker kit's right hand is bent at (0.186, 1.153, 0.19).
// Size clothing once per walker. Keep out of the shared world random stream.
export function rainwear(id,height,coat,{tri,box}){
 const shell=id%2===0, scale=1+height*.59
 hoodPanels(shell,scale,coat,tri)
 jacket(shell,scale,coat,tri,box)
}
function hoodPanels(shell,scale,coat,tri,fold=0){
 function join(a,b,col,v){
  for(let i=1;i<a.length;i++){
   const k=v*(.91+.12*cos(i*.48))
   tri(a[i-1],a[i],b[i],col,0,0,k)
   tri(b[i],b[i-1],a[i-1],col,0,0,k)
  }
 }
 // Hood panels curve forward from the nape and leave the face open.
 let prev,index=0
 for(const [z,y,w,h,b] of [
  [-.208,1.49,0,0,.69],[-.207,1.49,.059,.089,.69],[-.17,1.528,.141,.192,.78],
  [-.086,1.548,.167,.204,.9],[.014,1.559,.158,.188,1],
  [.106,1.565,.134,.155,1.03],[.137,1.563,.111,.135,.86],[.104,1.558,.105,.134,.39]
 ]){
  const ring=[]
  for(let j=0;j<=16;j++){
   const a=tau*j/16
   const point=[cos(a)*w,(y+h*sin(a))*scale,z+(shell&&z>.07?.048:0)*max(0,sin(a))**3]
   ring.push(fold?foldPoint(index,a,...point,fold):point)
  }
  index++
  if(prev)join(prev,ring,coat,b)
  prev=ring
 }
}
function jacket(shell,scale,coat,tri,box){
 const accent=shell?0xc9d2bd:0xd6c7ad
 // Storm flap with zip or hoodie drawcords.
 const seam=(x1,y1,z1,x2,y2,z2,w,color)=>{
  const a=[x1-w,y1*scale,z1],b=[x1+w,y1*scale,z1],c=[x2+w,y2*scale,z2],d=[x2-w,y2*scale,z2]
  tri(a,b,c,color);tri(c,d,a,color)
 }
 if(shell){
  const levels=[[.705,.14],[.96,.154],[1.10,.133],[1.27,.165],[1.445,.132]]
  for(let j=1;j<levels.length;j++)seam(0,...levels[j-1],0,...levels[j],.009,ink)
  box(.017,1.317*scale,.17,.017,.068,.011,accent)
  for(const side of [-1,1])seam(side*.14,1,.116,side*.092,.856,.146,.009,ink)
  box(-.108,1.267*scale,.148,.064,.014,.012,accent)
 }else{
  for(const side of [-1,1]){
   seam(side*.065,1.411,.147,side*.082,1.215,.174,.005,accent)
   box(side*.082,1.207*scale,.173,.014,.034,.012,ink)
  }
  seam(0,.819,.149,0,.996,.155,.122,coat)
 }
}
// One preference per model, shared by walking, sitting and working poses.
// Keep the hood independent of the face so it can follow a head turn.
export function hoodie(i,j,height,coat,skin,cache,{tri,box,ball,end,stampMesh}){
 const shell=j%2===0,scale=1+height*.59,part=()=>end(0,0,0,0,false)
 jacket(shell,scale,coat,tri,box)
 const body=part()
 const keep=keepsHood(i)
 // The walking kit shares colours. Upload each sequence once, without
 // storing animation state on a model used by several people at once.
 let shapes=cache.get(coat)
 const panels=u=>hoodPanels(shell,1,coat,tri,u)
 if(!shapes){
  panels(0)
  const up=part()
  panels(1)
  shapes={up,down:part()}
  cache.set(coat,shapes)
 }
 if(keep)return {body,up:shapes.up,keep,height}
 shapes.pull??=makePull(coat,panels,{tri,end})
 stampMesh('leftSleeve',{skin,coat},1,1,scale)
 const sleeve=part()
 ball(0,0,0,.097,.127,.1,skin)
 return {body,...shapes,sleeve,hand:part(),keep,height}
}
export function wearHood(m,inside,put,y,turn=0){
 if(!m.up)return
 if(inside&&!m.keep)put(m.down,0,y,0)
 else put(m.up,0,y,0,turn)
}
// About a second and a half at browsing speed. The signed distance in
// world metres gives the same pose when a walker turns around or reappears.
export const hoodProgress=depth=>clamp(depth/1.38)
export function walkBody(p,close,push,x,y,z,a,progress=0){
 const down=progress>=.5&&p.down
 push(close?p.body:down?p.farInside:p.farBody,x,y,z,a)
 if(!close||!p.up)return
 const pose=p.pull?.[Math.round(progress*(p.pull.length-1))]
 if(pose){
  const [u,h,v]=pose.hand,c=cos(a),s=sin(a),lift=p.height*(.91-.14*pose.fold)
  // Share a sleeve across heights, centring it between shoulder and wrist.
  const wrist=h*.59*p.height
  push(pose.arm,x,y+(.78*p.height+wrist)/2,z,a)
  push(p.hand,x+c*u+s*v,y+h+wrist,z+c*v-s*u,a)
  push(pose.fabric||(down?p.down:p.up),x,y+lift,z,a)
 }else{
  if(p.sleeve)push(p.sleeve,x,y,z,a)
  push(down?p.down:p.up,x,y+p.height*(down?.77:.91),z,a)
 }
}
export function cupMesh({tri,end}){
 let prev
 // Tapered paper cup, kraft sleeve, rolled rim and snap-on lid.
 for(const [y,r,col] of [[-.067,0,cream],[-.067,.037,cream],[-.032,.041,cream],
  [-.031,.043,0xb57740],[.019,.048,0xb57740],[.02,.046,cream],[.068,.051,cream],
  [.069,.054,ink],[.078,.054,ink],[.088,.047,slate],[.089,0,slate]]){
  const ring=[]
  for(let j=0;j<=14;j++)ring.push([r*cos(tau*j/14),y,r*sin(tau*j/14)])
  if(prev)for(let j=1;j<=14;j++){
   const v=.91+.22*cos(tau*j/14)
   tri(prev[j-1],prev[j],ring[j],col,0,0,v)
   tri(ring[j],ring[j-1],prev[j-1],col,0,0,v)
  }
  prev=ring
 }
 return end(0,0,0,0,false)
}
export const usesUmbrella=id=>id%5===3
export function carriesCoffee(id,minute){
 // Stagger the coffee run and cup drop-off instead of toggling everyone at once.
 const slot=(id*10+7)%33
 if(slot<14)return minute>=302+slot*5&&minute<600+slot*6
 return slot<18&&minute>=680+(slot-14)*29&&minute<815+(slot-14)*36
}
export function dressWalker(person,id,minute,rain,close,push,x,y,z,angle,inside=false){
 walkBody(person,close,push,x,y,z,angle,inside)
 if(!inside&&rain&&usesUmbrella(id))push(person.umbrella,x,y,z,angle)
 else if(close&&person.cup&&carriesCoffee(id,minute)){
  const c=cos(angle),s=sin(angle)
  push(person.cup,x+.186*c+.245*s,y+person.grip,z+.245*c-.186*s,angle)
 }
}

// Props share a local origin at the bent hand, just like the takeaway cup.
export function errands({box,ball,pole,end}){
 const finish=()=>end(0,0,0,0,false)
 box(0,.052,0,.094,.176,.021,ink)
 box(0,.053,-.012,.083,.152,.004,0x99dded,1)
 box(.026,.115,.012,.024,.024,.005,slate)
 const phone=finish()
 for(const k of [-1,1])box(k*.072,-.085,0,.015,.17,.015,0x733c22)
 box(0,0,0,.16,.014,.015,0x733c22)
 box(.052,-.35,.044,.37,.39,.24,0xb66938)
 box(.052,-.21,.044,.376,.053,.246,0xffda86)
 ball(.124,-.143,.04,.15,.15,.16,0xb82c25)
 for(let i=0;i<3;i++)ball(-.08,-.14,.09-i*.06,.092,.23,.08,i%2?0x497850:0x83ab44)
 const bag=finish()
 pole(0,.026,0,.049,.3,0x48643e)
 pole(0,.05,0,.066,.052,0xd1a478)
 for(let i=0;i<7;i++){
  const x=.095*cos(i*2.4),z=.095*sin(i*2.4),h=.22+i*.015
  ball(x*.57,.158,z*.57,.11,.15,.11,0x467340)
  ball(x,h,z,.12,.113,.12,[0xffc034,0xd74366,cream][i%3])
  ball(x,h+.046,z,.06,.04,.06,0xee8321)
 }
 return {phone,bag,flowers:finish()}
}

// Only free-roaming pedestrians pause. Keep their distance clock continuous
// across each stop so neither the position nor the gait jumps on resuming.
const outings=[null,'look','book','bag','chat','flowers','phone',null]
export function sidewalkBeat(id,t){
 const task=outings[id%outings.length]
 const hold=task==='chat'?6:task==='book'?5:task==='phone'||task==='look'?3:0
 const period=17+id%7+hold,offset=id*7.31%period,local=mod(t+offset,period)
 const elapsed=local-period+hold,walking=elapsed<0||!hold
 const u=walking?0:clamp(min(elapsed,hold-elapsed)/.55)
 return {task,walking,elapsed,turn:u*u*(3-2*u),clock:t-floor((t+offset)/period)*hold-max(0,elapsed)}
}

export function sidewalkWalker(actors,push,id,beat,minute,rain,close,x,y,z,heading,phase){
 const {task,walking,turn}=beat,p=actors.people[id]
 const side=x<0?-1:1,face=side*PI/2
 const angle=heading+turn*atan2(sin(face-heading),cos(face-heading))
 const lift=walking?.03*abs(sin(phase)):0
 if(task==='chat'){
  const friendId=(id+13)%actors.people.length,friend=actors.people[friendId],a=2*heading-angle
  dressWalker(friend,friendId,minute,rain,close,push,x+side*1.05,y+lift,z,a)
  walkLegs(friend,close,push,x+side*1.05,y,z,a,phase+.67,walking)
 }
 if(!task||task==='chat'||task==='look'||rain&&usesUmbrella(id)){
  dressWalker(p,id,minute,rain,close,push,x,y+lift,z,angle)
 }else{
  walkBody(p,close,push,x,y+lift,z,angle)
  if(close){
   const c=cos(angle),s=sin(angle),u=task==='book'?.13:.205
   const v=.25+(task==='bag'?.055*sin(phase):0)
   push(actors[task],x+u*c+v*s,y+p.grip+lift+.045*turn,z+v*c-u*s,angle)
  }
 }
 walkLegs(p,close,push,x,y,z,angle,phase,walking)
}

// Shared walk cycle. Plant the boot during the support phase and keep
// the hip inside the hem of the jacket throughout the swing.
export function walkCycle({tri,end}){
 return Array.from({length:40},(_,i)=>{
  const step=i/40,travel=clamp((step-.55)/.45),swing=sin(PI*travel)
  const ankle=.348*(1-2*min(1,step/.55)+2*travel*travel*(3-2*travel))
  const lift=.091*swing
  let prev
  for(let [y,z,w,d,col] of [[0,ankle+.048,.083,.155,ink],[.046,ankle+.05,.091,.168,ink],
    [.112,ankle+.036,.089,.146,0x393531],[.13,ankle,.077,.084,ink],[.164,ankle,.081,.084,0x292934],
    [.392,.51*ankle+.106*swing,.079,.088,0x292934],[.592,.23*ankle+.043*swing,.091,.092,0x252532],
    [.802,0,.089,.086,0x252532]]){
   const ring=[]
   for(let j=0;j<=10;j++){
    const a=j*tau/10
    ring.push([w*cos(a),y+lift*clamp((.79-y)*1.62),z+d*sin(a)])
    if(prev&&j>0){
     const k=.86+.15*cos(a)
     tri(prev[j-1],prev[j],ring[j],col,0,0,k)
     tri(ring[j],ring[j-1],prev[j-1],col,0,0,k)
    }
   }
   prev=ring
  }
  return end(0,0,0,0,false)
 })
}
export function walkLegs(p,close,push,x,y,z,a,phase,walking=true){
 const c=cos(a),s=sin(a)
 for(const dir of [-1,1]){
  let mesh=close?p.leg:p.farLeg,q=0
  if(walking){
   if(close&&p.gait)mesh=p.gait[floor(mod(phase/tau+(dir>0?.5:0),1)*p.gait.length)]
   else q=dir*.17*sin(phase)
  }
  push(mesh,x+dir*.102*c+q*s,y,z-dir*.102*s+q*c,a)
 }
}

export function residents({tri,box,stampMesh,end}){
 const part=()=>end(0,0,0,0,false)
 // Rings of varying radius give tapered muzzles, shoulders, haunches and tails.
 // Sections are [depth, height, half-width, half-height, optional tint, lateral shift].
 function rings(tint,sections,n=10){
  let last
  for(const [z,y,w,h,col=tint,x=0] of sections){
   const ring=[]
   for(let i=0;i<n;i++)ring.push([x+w*cos(i*tau/n),y+h*sin(i*tau/n),z])
   if(last)for(let i=0;i<n;i++){
    const j=(i+1)%n,a=last[i],b=last[j],c=ring[j],d=ring[i]
    const k=.86+.19*sin((i+.5)*tau/n)-.078*cos((i+.5)*tau/n)
    tri(a,b,c,col,0,0,k);tri(a,c,d,col,0,0,k)
   }
   last=ring
  }
 }
 const oval=(x,y,z,w,h,d,c,n=8)=>rings(c,[-1,-.72,0,.72,1].map(q=>{
  const a=Math.sqrt(1-q*q)
  return [z+d*q,y,w*a,h*a,c,x]
 }),n)
 function quadruped(mask,coat){
  const dark=mask?0x29232a:0x714225
  if(mask){
   rings(coat,[[-.32,.19,0,0],[-.282,.22,.112,.132],[-.18,.234,.157,.186],[-.064,.235,.169,.176],[.08,.21,.147,.142],[.20,.204,.11,.114],[.24,.214,.067,.08]],14)
  }else{
   rings(coat,[[-.385,.51,0,0],[-.327,.5,.124,.143],[-.245,.49,.141,.176],[-.045,.486,.121,.134],[.152,.472,.155,.202],[.255,.497,.146,.207],[.322,.545,.123,.184],[.37,.55,0,0]],14)
   oval(0,.56,.303,.113,.191,.088,cream)
   oval(0,.637,.266,.153,.068,.167,0xb74225)
   oval(0,.606,.432,.027,.034,.013,0xf1bb55)
  }
  const body=part()
  if(mask){
   rings(coat,[[-.112,.246,0,0],[-.065,.26,.126,.128],[.018,.255,.141,.129],[.092,.245,.108,.097],[.158,.211,.043,.046,cream],[.18,.206,0,0]],14)
   for(const s of [-1,1]){
    oval(s*.098,.349,-.03,.049,.065,.029,cream)
    oval(s*.099,.351,-.005,.036,.045,.013,dark)
    oval(s*.077,.282,.067,.064,.039,.035,cream)
    oval(s*.07,.246,.088,.066,.042,.038,ink)
    oval(s*.052,.255,.12,.014,.016,.012,0x08090f)
    oval(s*.05,.26,.131,.004,.004,.003,0xffecce,5)
   }
   oval(0,.211,.161,.03,.021,.018,ink)
  }else{
   rings(coat,[[-.165,.709,0,0],[-.109,.746,.122,.151],[.02,.759,.134,.139],[.117,.744,.102,.094],[.166,.719,.084,.063,cream],[.238,.719,.063,.051,cream],[.25,.721,0,0]],14)
   oval(0,.688,.188,.067,.029,.059,ink)
   oval(0,.742,.24,.057,.042,.029,ink)
   for(const s of [-1,1]){
    oval(s*.122,.706,-.032,.048,.134,.082,dark)
    oval(s*.078,.791,.113,.019,.021,.016,ink)
    oval(s*.078,.797,.127,.005,.005,.005,cream,5)
    oval(s*.076,.83,.089,.041,.012,.018,0xe5b471)
   }
  }
  const head=part()
  if(mask)rings(dark,Array.from({length:13},(_,j)=>[-.037*j,.24-.176*sin(j*.128),j===12?0:.067,j===12?0:.065,j%2?dark:0xb3a691]))
  else rings(coat,[[0,.508,.042,.041],[-.115,.566,.065,.061],[-.243,.656,.043,.067],[-.354,.691,.034,.053,cream],[-.425,.734,0,0,cream]])
  const tail=part()
  const limbs=[]
  for(let i=-3;i<=3;i++){
   const shift=i*(mask?.026:.049),k=mask?.49:1
   oval(0,.378*k,.18*shift,.061*k,.177*k,.078*k,coat)
   oval(0,.188*k,.68*shift,.039*k,.154*k,.052*k,mask?dark:coat)
   oval(0,.05*k,shift+.021*k,.047*k,.047*k,.079*k,mask?ink:cream)
   limbs.push(part())
  }
  return {body,head,tail,limbs,mask}
 }
 const dogs=[quadruped(false,0xd19550),quadruped(false,0x57453d)],raccoon=quadruped(true,0x92887d)
 function bird(w){
  rings(0x212433,[[-.30,.107,0,0],[-.28,.115,.047,.012],[-.127,.135,.058,.034],[.003,.127,.074,.084],[.069,.142,.073,.081],[.103,.176,.049,.048],[.12,.18,0,0]])
  oval(0,.211,.089,.058,.057,.068,0x171c26)
  rings(ink,[[.132,.208,.036,.02],[.181,.208,.017,.012],[.213,.195,0,0]],6)
  for(let s of [-1,1]){
   oval(.045*s,.226,.121,.009,.009,.009,0x727984,5)
   if(w===null){
    oval(.054*s,.151,-.061,.027,.047,.135,0x171f2c)
    box(s*.031,.04,.011,.012,.084,.012,ink);box(s*.031,.009,.024,.014,.011,.061,ink)
   }else{
    for(let i=0;i<6;i++){
     const l=.34+.083*sin(i*.63),tip=[s*l*cos(w),.16+l*sin(w),.11-i*.055]
     tri([0,.18,.09],[0,.15,-.132],tip,0x141b24)
     tri([.084*s,.17,0],tip,[tip[0]*.96,tip[1],tip[2]-.048],0x202939)
    }
   }
  }
  return part()
 }
 const crow=bird(null),wings=Array.from({length:9},(_,i)=>bird((i-4)*.232))
 const kids=[0xedac36,0x2a8091,0xbc4e39,0x6b68a2].map((coat,i)=>{
  const skin=[0xcf9066,0x955e45,0xf0bc8b,0xc58361][i],pack=[0x245462,0xa23a34,0x263851,0xd39b46][i]
  stampMesh('walker',{coat,skin},.742,.75,.735)
  oval(0,1.21,-.025,.103,.076,.11,pack)
  oval(0,1.287,-.042,.033,.034,.031,pack)
  oval(0,.875,-.154,.132,.188,.085,pack)
  box(0,.838,-.226,.175,.025,.018,cream)
  const body=part()
  oval(0,.329,0,.063,.31,.074,slate)
  oval(0,.132,0,.065,.118,.068,coat)
  oval(0,.057,.036,.067,.056,.111,coat)
  box(0,.019,.029,.106,.028,.177,ink)
  return {body,leg:part()}
 })
 return {dogs,raccoon,crow,wings,kids}
}

const route=id=>id?[-118,-88,-58,-28,2,32,62,92,122]:[-110,-78,-46,-14,18,50,82]
const sag=u=>9.22-4*.74*u*(1-u)
// Poles stay within the existing utility strip, away from editable parcels.
export function overhead(id,width,{pole,box,quad,end}){
 const points=route(id),x=id?5.36:width+.34
 const wire=0x252b31
 for(let i=0;i<points.length;i++){
  const z=points[i]
  pole(x,4.68,z,.205,9.36,0x62513f)
  box(x,8.86,z,2.36,.126,.128,0x745d45)
  box(x,7.35,z,.58,.094,.1,wire)
  for(const k of [-1,0,1]){
   pole(x+k,9.041,z,.112,.345,wire)
   for(let j=0;j<3;j++)pole(x+k,9.02+.072*j,z,.167,.033,0x708584)
  }
  if(i%3===1){pole(x-.285,7.96,z,.456,.806,0x8d999c);pole(x-.285,8.39,z,.49,.069,wire)}
  if(i<points.length-1)for(let j=0;j<10;j++){
   for(let k of [-1,0,1,2]){
    const at=(v,d)=>[x+(k===2?.22:k),sag(v/10)+(k===2?-1.81:0)+d,z+(points[i+1]-z)*v/10]
    const r=k===2?.032:.021
    quad(at(j,r),at(j+1,r),at(j+1,-r),at(j,-r),wire)
    const edge=(v,d)=>{const p=at(v,0);p[0]+=d;return p}
    quad(edge(j,r),edge(j+1,r),edge(j+1,-r),edge(j,-r),wire)
   }
  }
  end()
 }
}

export function childAt(kit,push,i,x,y,z,a,stride,lift){
 const kid=kit.kids[i%4]
 push(kid.body,x,y+.019*abs(stride),z,a)
 for(const s of [-1,1]){
  const u=s*.086,v=s*stride*.144
  push(kid.leg,x+u*cos(a)+v*sin(a),y+max(0,s*lift)*.073,z+v*cos(a)-u*sin(a),a)
 }
}
function animalAt(model,push,t,x,y,z,a,motion,look){
 const {mask,body,head,limbs,tail}=model,step=t*(mask?1.84:1.59)
 const place=(o,u,v,dy,turn=0)=>push(o,x+u*cos(a)+v*sin(a),y+dy,z+v*cos(a)-u*sin(a),a+turn)
 const bob=.012*motion*sin(step*tau*2)
 place(body,0,0,bob)
 place(head,0,mask?.183:.297,bob+.016*cos(t*3.17)-(1-motion)*(mask?.098:.109),look)
 place(tail,0,mask?-.217:-.293,bob,(mask?.12:.42)*sin(t*(mask?2.45:7.24)))
 for(const s of [-1,1])for(const k of [-1,1]){
  const phase=mod(step+(s>0?.5:0)+(k>0?.63:0),1)
  const u=clamp((phase-.54)/.46),swing=sin(PI*u)
  const offset=motion*(.54-2*min(.54,phase)+1.08*u*u*(3-2*u))
  const i=Math.round(offset*5.55)
  place(limbs[i+3],s*(mask?.076:.093),k*(mask?.136:.225),swing*motion*(mask?.056:.104))
 }
}
export const nightAt=m=>m>=1140||m<330
// [west, east, z]. Share the paving centre lines with passing pedestrians.
// Split the southernmost approach around the two walls of the road portal.
export const outerLanes=[
 ...Array.from({length:5},(_,i)=>[-64,294,-144-i*32]),
 ...Array.from({length:10},(_,i)=>[162,296,-79+i*26]),
 [-65,-6,60],[6,161,60],...[92.5,125.5,157].map(z=>[-65,161,z])
]
export function streetLife({id,width,t,minute,pos,wet,kit,people,push}){
 const near=(x,y,z,r)=>abs(pos.z-z)<r&&hypot(pos.x-x,pos.z-z,pos.y-y)<r
 const poles=route(id),x=id?5.36:width+.34
 for(let i=0;i<poles.length-1;i++){
  for(let j=0;j<5;j++){
   const phase=mod(t+13*i+6.7*j+id*4,43)
   const flight=j===1&&phase<2.85
   const k=j<3?-1:1,u=[.29,.333,.425,.75,.82][j]+(flight?.30*sin(phase*PI/2.85):0)
   const z=poles[i]+(poles[i+1]-poles[i])*u
   const arc=flight?sin(PI*phase/2.85):0,bx=x+k-arc*3,by=sag(u)+arc*2.7
   if(!near(bx,by,z,58))continue
   const mesh=flight?kit.wings[4+Math.round(4*sin(t*28))]:kit.crow
   push(mesh,bx,by,z,flight?(phase<1.425?-.32:PI-.32):1.45+(j%2)*PI+.24*sin(phase*2.5))
  }
 }
 // Three quieter pairs on the promenade rail or the station approach.
 for(let i=0;i<6;i++){
  const bx=id?-6.26-i%2*.62:-65.35,bz=(id?8+floor(i/2)*18:[-13.6,6.8,23.8][floor(i/2)])+i%2*1.28
  const d=hypot(pos.x-bx,pos.z-bz,pos.y-1)
  if(d>39)continue
  const scare=clamp((3.8-d)/2.7)
  const h=scare*4.2
  push(scare?kit.wings[4+Math.round(4*sin(t*29+i))]:kit.crow,bx-scare*4,(id?.064:1.088)+h,bz,1.5+PI*(i%2)+.36*sin(t+i))
 }
 // Neighbours cross the paved lanes beyond the editable parcels. Turn
 // around at the ends to keep the walk continuous in either direction.
 if(!id)for(let j=0;j<outerLanes.length;j++){
  if(nightAt(minute)&&j%3)continue
  const [l,r,z]=outerLanes[j]
  if(abs(pos.z-z)>48)continue
  const start=l+2,length=r-l-4
  const phase=mod(t*1.19+j*83,length*2),x=start+length-abs(length-phase)
  if(!near(x,1,z,48)||near(x,1,z,1.1))continue
  const a=phase<length?PI/2:-PI/2,close=near(x,1,z,19),step=t*5.6+j
  dressWalker(people[j],j,minute,wet>.3,close,push,x,.045+.021*abs(sin(step)),z,a)
  walkLegs(people[j],close,push,x,.045,z,a,step)
 }
 // Family groups use the sidewalk and promenade. Dogs range a little ahead.
 for(let j=0;j<4;j++){
  const dir=j%2?-1:1,a=dir<0?PI:0,tm=t+j*19
  const bx=id?(j%2?-6.35:6.42):j<2?-60.34:width+2.89
  const z=mod(t*dir*1.135+96+[-13,36,-19,22][j],164)-96
  const y=id?.066:.077
  if(!near(bx,y,z,47)||nightAt(minute)&&j!==0)continue
  const p=people[8+j],close=near(bx,y,z,17),phase=tm*5.6
  dressWalker(p,8+j,minute,wet>.3,close,push,bx,y+.021*abs(sin(phase)),z,a)
  walkLegs(p,close,push,bx,y,z,a,phase)
  if(minute>=400&&minute<1200){
   const u=tm*7.14
   childAt(kit,push,j,bx+(id?.74:1.01)*dir,y,z+.29*sin(tm*1.3),a,sin(u),cos(u))
  }
  if(j===2)continue
  const dogX=bx-(id?.65:.9)*dir+.14*sin(tm*1.33),dogZ=z+dir*(1.34+.62*sin(tm*1.7))
  animalAt(kit.dogs[j%2],push,tm,dogX,y,dogZ,a,.58+.42*cos(tm*1.7),.28*sin(tm*1.64))
 }
 if(!nightAt(minute))return
 for(let j=0;j<5;j++){
  const bx=id?(j%2?-7.17:5.99):j<2?-62.58:width+2.12
  const base=(id?10:-12)+[0,1.1,-3,32,-47][j]
  const s=t+j*.94+id*4.4,u=sin(.237*s),v=cos(.237*s)
  const z=base+3.35*u,rx=bx+.43*sin(s*.51+j)
  if(!near(rx,.22,z,29))continue
  const d=hypot(pos.x-rx,pos.z-z)
  const away=clamp((3-d)*.7)
  const a=PI*(.5-.5*Math.tanh(v*6))+.21*cos(s*.5)
  animalAt(kit.raccoon,push,s,rx+away*(rx<pos.x?-1:1)*1.33,.077,z,a,min(1,abs(v)*1.3),.45*sin(s*1.85))
 }
}

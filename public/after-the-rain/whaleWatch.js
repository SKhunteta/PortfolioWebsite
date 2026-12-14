import {ports} from './passage.js'
import {tideOffset} from './tides.js'
import {walkBody,walkLegs} from './streetlife.js'

const {sin,cos,PI,floor,round,min,max,atan2,hypot}=Math
const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
const roll=n=>{const x=sin(n*78.233+13.7)*43758.5453;return x-floor(x)}

// World coordinates of the feeding patches, just inside the skerries.
// Launches hold short of each patch. Animals cross the bow on their own track.
export const grounds={
 0:{name:'Lantern Bank',x:-268,z:12,clue:'Herring bunch up on the bank below the light.'},
 5:{name:'Saltwater Rips',x:-259,z:41,clue:'Two currents meet beyond the grain pier. Look for a blow just beyond the rip.'},
 6:{name:'Cannery Shelf',x:-230,z:54,clue:'Look past the fishing boats where the shelf drops away.'}
}
export const duration=78
export function odds(month,feeding){
 const summer=month>=5&&month<=9,winter=month<=2||month===12
 return feeding?(summer?.84:winter?.43:.65):(summer?.17:winter?.04:.09)
}
export function watchLink(id,btn){
 return grounds[id]?btn('humpbacks','Whale watching · '+grounds[id].name,'action'):''
}
export function watchGuide(id,btn){
 const g=grounds[id]
 return g?'<small>Humpback whales</small><p>'+g.clue+' Trips pause here to watch for blows and flukes. Sightings are most likely from May to September.</p>'+watchLink(id,btn):''
}

// A short run beside the terminal, then cross between the first two
// channel markers. Pivot under twin screws before retracing the approach.
export function launchPose(id,age){
 const [pier,z]=ports[id].berth,g=grounds[id]
 const distance=pier-g.x-26
 const u=ease(min(age,73-age)/18)
 const d=(distance+5)*u-5,bend=(d-64)/44
 const x=pier-d,side=g.z-z-19
 const slope=bend>0&&bend<1?(side-9)*6*bend*(1-bend)/44:0
 const turn=ease((age-49)/6)+ease((age-73)/5)
 const a=-PI/2+Math.atan(slope)+PI*turn
 return {x,z:z+9+(side-9)*ease(bend),a,underway:u>0&&u<1}
}

// Decide each pass once from the sailing's seed, independent of frame rate.
// A sighting in transit is possible even when the feeding ground is quiet.
export function sailing(id,month,seed){
 const g=grounds[id],[x,z]=ports[id].berth
 const passes=[]
 for(const [i,time] of [4,18,28,38,57].entries()){
  const feeding=i>0&&i<4,n=seed*37+id*7+i*4
  if(roll(n)>=odds(month,feeding))continue
  const offset=roll(n+1)*5-2.5
  passes.push({time:time+roll(n+2)*1.5,feeding,
   x:(feeding?g.x:x-86)+offset,z:(feeding?g.z:z+53)-offset,
   a:(i===3?-1.03:i%2?-.02:-2.98)+offset*.11,breach:feeding&&roll(n+3)<.31})
 }
 return passes
}
export function watchFrame(s,id,t,start,passes){
 const age=t-start,p=launchPose(id,age),water=ports[id].water+tideOffset(s,id)
 const pass=passes.find(q=>age>=q.time&&age<q.time+8)
 const boat={...p,y:water+.074*sin(t*1.61)}
 const phase=age<18?'Outbound':age<49?'Watching':age<73?'Homeward':'Docking'
 if(!pass)return {boat,water,phase}
 const u=age-pass.time,breach=pass.breach
 // The back rolls through the surface, then the animal pitches nose-down.
 // For a breach, use a ballistic arc with the centre of mass still partly submerged.
 const arc=(u-3.6)*.79
 const lift=breach?1.85-4.905*arc*arc:
  -3.2+2.79*ease(u/1.5)-.41*ease((u-3)/1.6)-6.1*ease((u-5.3)/2.7)
 const run=breach?arc*3.9:(u-4)*1.73
 const x=pass.x+sin(pass.a)*run,z=pass.z+cos(pass.a)*run
 const whale={x,z,y:water+lift,a:pass.a,u,breach}
 const label=breach?(u<2||u>6.2?phase:u<4.5?'Humpback breach':'Splashdown'):
  u<1||u>7.6?phase:u<3?'Humpback blow':u<5?'Humpback surfacing':'Fluke dive'
 return {boat,water,phase:label,whale}
}
export function watchView(frame,id,age,view){
 const {boat:b,whale:w,water}=frame,g=grounds[id]
 const X=sin(b.a),Z=cos(b.a)
 if(view==='follow'){
  const x=b.x-16*X+8*Z,z=b.z-16*Z-8*X
  return {x,y:b.y+7.4,z,yaw:atan2(b.x-x,z-b.z),pitch:-.223}
 }
 const x=b.x+3.28*X,z=b.z+3.28*Z,y=b.y+2.94
 const target=w||(age>=15&&age<49?g:null)
 if(!target)return {x,y,z,yaw:atan2(X,-Z),pitch:-.11}
 // Keep the tail in the glass as the head disappears below the surface.
 const lag=w&&!w.breach?5*ease((w.u-4)/2):0
 const dx=target.x-x-lag*sin(target.a||0),dz=target.z-z-lag*cos(target.a||0)
 return {x,y,z,yaw:atan2(dx,-dz),pitch:atan2(w?.breach?water+2.8-y:water+1-y,hypot(dx,dz))}
}

export function watchKit({box,quad,tri,pole,ball,end}){
 const finish=()=>end(0,0,0,0,false)
 const cream=0xf6efdb,ink=0x152e3c,amber=0xe79436,teal=0x156360
 // Open foredeck, raised pilothouse, roof radar and a pair of liferings.
 for(const k of [-1,1]){
  const hull=[[-5.6,1.87],[-4,2.1],[3.65,2.1],[5.35,1.48],[6.63,.02]]
  for(let i=1;i<hull.length;i++){
   const [a,u]=hull[i-1],[b,v]=hull[i]
   const edge=(z,w,y)=>[k*w,y,z]
   for(const [lo,hi,col] of [[-.62,.65,teal],[.65,.83,amber],[.83,1.19,cream],[1.19,1.28,ink],[2.19,2.25,cream]])
    quad(edge(a,u,lo),edge(a,u,hi),edge(b,v,hi),edge(b,v,lo),col)
   quad([0,1.25,a],edge(a,u,1.25),edge(b,v,1.25),[0,1.25,b],0x987351)
   pole(k*v,1.75,b,.067,1,cream)
  }
  for(let j=-5;j<4;j++)pole(k*2.06,1.75,j,.052,1,cream)
  for(let j=-3;j<=1;j++)box(k*1.67,2.86,j,.06,1.07,.87,ink)
  ball(k*1.76,2,-1,.13,.79,.79,0xee582e)
  ball(k*1.84,2,-1,.08,.43,.43,cream)
  ball(k*1.67,3.85,1.27,.18,.16,.17,k>0?0xff6746:0x70ffad,1)
 }
 box(0,.37,-5.59,3.76,1.79,.12,teal)
 for(let j=-2;j<=2;j++)pole(j*.92,1.75,-5.56,.053,1,cream)
 for(const y of [1.77,2.23])box(0,y,-5.56,3.8,.06,.06,cream)
 box(0,2.49,-3.72,.81,2.26,.09,teal)
 box(0,2.84,-3.78,.66,.91,.04,ink)
 box(0,2.47,-1,3.32,2.45,5.25,cream)
 for(const z of [-3.65,1.65])for(let i=-1;i<=1;i++)box(i,2.86,z,.89,1.07,.08,ink)
 box(0,3.69,-1,3.72,.23,5.61,amber)
 pole(0,4.65,-1,.11,1.94,ink)
 box(0,5.34,-1,1.57,.19,.31,cream)
 ball(0,5.66,-1,.14,.17,.14,cream,1)
 const boat=finish()
 const wakes=[]
 for(let j=0;j<4;j++){
  for(const sign of [-1,1])for(let i=0;i<48;i++){
   const d=roll(i+13*j)*11,z=-4.8-d,x=sign*(1.75+d*.28+roll(i*5)*1.15)
   tri([x,.09,z],[x+sign*.39,.12,z-.8],[x,.29*roll(i+4),z-.85],0xc7e2df,9)
  }
  wakes.push(finish())
 }
 // Bake the spine and flippers together, so both renderers and reflections
 // use the same silhouettes without allocating geometry during a sighting.
 function pose(u,breach){
  const pitch=breach?1.44-2.16*u:.13-1.42*ease((u-.37)/.48)
  const roll=breach?.16+1.82*u:.08*sin(PI*2*u)
  function pt(x,y,z){
   const tail=max(0,-z/6.9)
   y+=tail*tail*(breach?-.84:.85*sin(PI*3*u))
   const v=x*sin(roll)+y*cos(roll)
   return [x*cos(roll)-y*sin(roll),v*cos(pitch)+z*sin(pitch),z*cos(pitch)-v*sin(pitch)]
  }
  const skin=0x253543,belly=0xc0cdca
  // Low tubercles along the rostrum, a narrow mouth seam and small eyes.
  function bump(x,y,z,r,col){
   const top=pt(x,y+r,z),base=pt(x,y-r,z)
   let last=pt(x+r,y,z)
   for(let i=1;i<=5;i++){
    const next=pt(x+r*cos(i*PI*.4),y,z+r*sin(i*PI*.4))
    tri(top,last,next,col);tri(base,last,next,col,0,0,.73);last=next
   }
  }
  for(const k of [-1,1]){
   bump(k*1.35,.06,2.83,.106,0x0d171c)
   let previous
   for(const [x,y,z] of [[1.36,-.03,2.94],[1.23,.02,4],[.99,.08,5.1],[.65,.08,5.9],[0,.03,6.27]]){
    const line=[pt(k*x,y,z),pt(k*x,y-.06,z)]
    if(previous)quad(...previous,line[1],line[0],0x0e1e29)
    previous=line
    if(z<6)bump(.68*k*x,.74*(z<3?1.24:z===4?1.02:z<5.9?.74:.39),z,.092,0x43515b)
   }
  }
  let last
  for(const [z,w,h] of [[-6.7,.25,.19],[-5.9,.28,.43],[-4.3,.5,.68],[-3,.82,1.01],[-1,1.24,1.38],[1,1.41,1.46],[2.7,1.34,1.26],[4,1.21,1.02],[5.1,.97,.74],[5.9,.62,.39],[6.23,.09,.09]]){
   const ring=[]
   for(let i=0;i<=16;i++){
    const a=i*PI/8
    ring.push(pt(w*cos(a),h*sin(a),z))
    if(i&&last){
     const pale=z>2&&i>=10&&i<=15||z>0&&i>=11&&i<=14||z===-1&&i>=12&&i<=13
     const col=pale?belly:i>=2&&i<=7?0x344957:skin
     const shade=.85+.21*sin(a)+(col===belly&&i%2?.15:0)
     tri(last[i-1],last[i],ring[i],col,0,0,shade)
     tri(last[i-1],ring[i],ring[i-1],col,0,0,shade)
    }
   }
   last=ring
  }
  tri(pt(0,1.12,-2.02),pt(0,1.61,-3.26),pt(0,.81,-3.46),skin)
  for(const k of [-1,1]){
   // White, elongated pectorals with scalloped leading edges.
   const root=pt(1.05*k,-.42,2.36)
   let prev=pt(k*1.03,-.61,.82)
   for(const [x,y,z] of [[3,-1,-.16],[4.58,-1.27,-1.28],[4.85,-1.24,-.91],[4.14,-1,-.07],[3.42,-.8,.64],[2.59,-.59,1.3],[1.3,-.38,2.58]]){
    const next=pt(k*x,y,z)
    tri(root,prev,next,x>4?0xd2dcda:cream);prev=next
   }
   // Deep central notch, pointed tips and pale underside patches.
   const foot=pt(.13*k,0,-6.26)
   prev=pt(0,0,-6.98)
   for(const [i,[x,y,z]] of [[.51,0,-7.32],[1.24,.09,-7.43],[2.08,.19,-7.57],[2.69,.26,-7.87],[2.37,.2,-7.11],[1.75,.09,-6.57],[.85,0,-6.23],[.15,0,-5.98]].entries()){
    const next=pt(k*x,y,z)
    tri(foot,prev,next,skin)
    if(i>0&&i<6){
     const inner=p=>p.map((v,j)=>v*.8+foot[j]*.2)
     tri(pt(.47*k,-.035,-6.62),inner(prev),inner(next),belly)
    }
    prev=next
   }
  }
  return finish()
 }
 const poses=breach=>Array.from({length:41},(_,i)=>pose(i/40,breach))
 return {boat,wakes,dive:poses(false),breach:poses(true)}
}

export function watchActors(frame,actors,push,t,pos){
 const {boat:b,whale:w,water}=frame,kit=actors.watch
 push(kit.boat,b.x,b.y,b.z,b.a)
 if(b.underway)push(kit.wakes[floor(t*7)%4],b.x,water,b.z,b.a)
 if(hypot(b.x-pos.x,b.z-pos.z)<90){
  for(const [id,side,along] of [[9,1.48,2.4],[13,-1.44,2.74],[4,1.37,-4.61],[20,-1.37,-4.55]]){
   const x=b.x+side*cos(b.a)+along*sin(b.a),z=b.z-side*sin(b.a)+along*cos(b.a)
   const a=w?atan2(w.x-x,w.z-z):b.a+.52*side+.19*sin(t+id)
   const p=actors.people[id]
   walkBody(p,true,push,x,b.y+1.25,z,a)
   walkLegs(p,true,push,x,b.y+1.25,z,a,0,false)
  }
 }
 if(!w)return
 const {u,breach,x,y,z,a}=w
 const v=breach?(u-1.8)/3.6:u/8
 if(v>=0&&v<=1)push((breach?kit.breach:kit.dive)[round(40*v)],x,y,z,a)
 // White water stays at the impact point as the animal swims on.
 for(const at of breach?[2.28,4.27]:[6.62]){
  const splash=u-at
  if(splash<0||splash>=1.96)continue
  const behind=breach?splash*.79*3.9:5.8+splash*1.73
  push(actors.ocean.foam[floor(splash*8)],x-behind*sin(a),water+.03,z-behind*cos(a),a)
 }
}

// A blow rises from the head, drifts downwind and disperses above the sea.
export function blow(ctx,project,f,{whale:w,water}){
 if(!w||w.breach||w.u<1||w.u>3.65)return
 const age=w.u-1
 const x=w.x+sin(w.a)*3.26,z=w.z+cos(w.a)*3.26
 ctx.save()
 for(let i=0;i<95;i++){
  const t=age-roll(i)*1.02
  if(t<0||t>1.98)continue
  const r=(.16+t)*roll(i+60),h=t*(5.25+roll(i+50)*1.6-2.16*t)
  const [px,py,d]=project(x+cos(i)*r+t*.5,water+h+.84,z+sin(i)*r)
  if(d<1)continue
  ctx.fillStyle='rgba(230,246,253,'+(.34*(1-t/2)**2)+')'
  ctx.beginPath();ctx.arc(px,py,(.12+.49*t)*f/d,0,PI*2);ctx.fill()
 }
 ctx.restore()
}

// One outgoing skywalk per site. Save the intent only, so rebuilt blocks,
// vacant lots and sites still under construction never leave floating spans.
import {siteX,siteZ} from './quay.js'
import {layerFrame,layerPolygon} from './layerTransform.js'
import {nameText} from './stationDesign.js'

const {sin,cos,min,max,abs,ceil,hypot,PI,atan2}=Math
const stations=[
 {x:-15.1,z:12,name:'Alderton Quay station'},
 {x:-15.1,z:-65,name:'North Basin station'}
]
const designs=['Cedar lanterns','Glacier glass','Poppy trellis']
const clamp=(v,a,b)=>max(a,min(b,v))
const between=(a,b,x,p=0)=>x>=min(a,b)-p&&x<=max(a,b)+p
const at=(s,u,v=0)=>({x:s.ax+s.dx*u+s.dz*v,z:s.az+s.dz*u-s.dx*v})
const along=(s,p)=>(p.x-s.ax)*s.dx+(p.z-s.az)*s.dz
const operating=p=>p&&p.style<4
export function validLink(link){
 return !!link&&typeof link==='object'&&!Array.isArray(link)&&Object.keys(link).length===3&&
  Number.isInteger(link.target)&&link.target>=-2&&link.target<96&&
  Number.isInteger(link.level)&&link.level>=1&&link.level<=24&&
  Number.isInteger(link.style)&&link.style>=0&&link.style<designs.length
}
export function linkCost(p){
 const l=p?.plan?.link
 return validLink(l)?(l.target<0?84:50)+l.level*2+[0,22,12][l.style]:0
}
function building(c,p){
 const x=siteX(c,p),z=siteZ(c,p)
 return {x,z,w:p.d,d:p.w,c,p,name:nameText(p.customName)||c.name||'Site '+(c.id+1),
  door:{x:x+sin(c.angle)*(p.d/2+1.95),z}}
}
// Project occupied bays into a frame along the span, facing out of the
// building. Prepare each floor once, then try several landing positions.
const halfRoof=1.53,halfDoor=1.125
function landing(b,level,axis,dir,centers){
 const {c,p,x,z}=b
 if(!p)return ()=>({wall:b.x,lip:0})
 const plan=p.plan,layer=plan?.layers?.[level-1]
 if(!plan)return ()=>({wall:(axis?z:x)+dir*(axis?b.d:b.w)/2,lip:0})
 if(plan.layers&&(!layer||layer.kind==='canopy'))return ()=>undefined
 const frame=layer&&layerFrame(p,layer),bays=[]
 for(let i=0;i<36;i++){
  if(layer?!layer.cells[i]:(plan.cells[i][0]<level||plan.cells[i][3]>=level))continue
  const X=p.w*(i%6/6-.5),Z=p.d*(Math.floor(i/6)/6-.5)
  const points=(layer?layerPolygon(p,layer,i,frame):
   [[X,Z],[X+p.w/6,Z],[X+p.w/6,Z+p.d/6],[X,Z+p.d/6]]).map(([u,v])=>{
    const a=x+u*cos(c.angle)+v*sin(c.angle),b=z-u*sin(c.angle)+v*cos(c.angle)
    return axis?[dir*b,a]:[dir*a,b]
   })
  bays.push(points)
  centers.add(points.reduce((sum,p)=>sum+p[1],0)/points.length)
 }
 return across=>{
  // Find the frontmost wall anywhere across the roof, so the sides of
  // the bridge cannot run through a nearer wing on a stepped floor.
  let outer=-Infinity
  const edges=[]
  for(const points of bays)for(let j=0;j<points.length;j++){
   let [a,u]=points[j],[b,v]=points[(j+1)%points.length]
   if(u>v){[a,b]=[b,a];[u,v]=[v,u]}
   const lo=max(u,across-halfRoof),hi=min(v,across+halfRoof)
   if(hi<lo)continue
   if(v-u<1e-8){outer=max(outer,a,b);continue}
   const m=(b-a)/(v-u),left=a+m*(lo-u),right=a+m*(hi-u)
   outer=max(outer,left,right)
   edges.push({lo,hi,left,right,m})
  }
  // The whole lift door must meet one continuous landing. Allow a short
  // return for angled facades, never a leap to the far side of a void.
  const limit=outer-2.5,intervals=[]
  for(let {lo,hi,left,right,m} of edges){
   if(max(left,right)<limit)continue
   if(left<limit)lo+=(limit-left)/m
   if(right<limit)hi-=(right-limit)/m
   intervals.push([lo,hi])
  }
  let reach=across-halfDoor
  for(const [u,v] of intervals.sort((a,b)=>a[0]-b[0])){
   if(u>reach+1e-6)break
   reach=max(reach,v)
   if(reach>=across+halfDoor-1e-6){
    const front=t=>edges.reduce((best,e)=>t<e.lo-1e-6||t>e.hi+1e-6?best:
      max(best,e.left+(t-e.lo)*e.m),-Infinity)
    const lip=outer-min(front(across-halfDoor),front(across),front(across+halfDoor))
    return {wall:outer*dir,lip:clamp(lip,0,2.5)}
   }
  }
 }
}
function bounds(s){
 // Include the trellis roof and the short overhangs at the lift doors.
 const x=s.dx?.14:halfRoof,z=s.dz?.14:halfRoof
 return [min(s.ax,s.bx)-x,max(s.ax,s.bx)+x,min(s.az,s.bz)-z,max(s.az,s.bz)+z]
}
function overlaps([x,X,z,Z],[u,U,v,V]){
 return x<U&&X>u&&z<V&&Z>v
}
function conflict(s,o){
 // A slab extends .38 m down and the roof rises up to 2.97 m, so bridges
 // just one 3.18 m story apart still intersect where they cross.
 if(abs(s.level-o.level)<=1&&overlaps(bounds(s),bounds(o)))return true
 if(s.target===o.target&&s.target<0&&abs(o.bz-s.bz)<3.4)return true
 const [lower,upper]=s.level<o.level?[s,o]:[o,s]
 return upper.target<0&&overlaps(bounds(lower),
  [upper.bx-1.11,upper.bx+1.11,upper.bz-1.18,upper.bz+1.18])
}
// The roof landing can meet a narrow wing anywhere along the platform.
// Below the roof, put the lift entrance in a clear bay between posts and
// away from the station signs, just around the corner from the shaft.
function stationDoor(b,z,other){
 return [-14,-2,2,14].map(d=>b.z+d)
  .filter(v=>!other.some(o=>o.target<0&&abs(o.liftZ-v)<3.4))
  .sort((u,v)=>abs(u-z)-abs(v-z))[0]
}
function positions(lo,hi,centers){
 const mid=(lo+hi)/2
 const out=new Set([mid,(lo+mid)/2,(mid+hi)/2,lo,hi])
 // A single bay can be only a few centimetres wider than the lift.
 for(const v of centers)if(between(lo,hi,v))out.add(v)
 for(let v=lo+.5;v<hi;v+=.5)out.add(v)
 return out
}
function layout(ctx,q,{target,level,style},other=[]){
 const {coords,index,state}=ctx
 const lots=state?.lots||ctx.lots
 if(index===target||!coords[index]||!operating(q)||level>q.h||state?.jobs?.some(j=>j.i===index))return
 const a=building(coords[index],q)
 const b=target<0?stations[-1-target]:coords[target]&&operating(lots[target])&&building(coords[target],lots[target])
 if(!b||b.p&&level>b.p.h||state?.jobs?.some(j=>j.i===target))return
 const axis=target>=0&&abs(b.z-a.z)>abs(b.x-a.x)
 const dir=Math.sign(axis?b.z-a.z:b.x-a.x)
 if(!dir||hypot(a.x-b.x,a.z-b.z)>49)return
 const lo=max(axis?a.x-a.w/2:a.z-a.d/2,!b.p?b.z-16:axis?b.x-b.w/2:b.z-b.d/2)+halfDoor
 const hi=min(axis?a.x+a.w/2:a.z+a.d/2,!b.p?b.z+16:axis?b.x+b.w/2:b.z+b.d/2)-halfDoor
 if(lo>hi)return
 const y=4.2+3.18*(level-1)
 // The same deck must clear trolley wire, trains and platform canopies.
 // Stations have their own short lift between the platform and roof landing.
 if(y<7||!axis&&between(a.x,b.x,-11,2.8)&&y<12.6||!b.p&&y<12.6)return
 const centers=new Set()
 const from=landing(a,level,axis,dir,centers),to=landing(b,level,axis,-dir,centers)
 for(const v of positions(lo,hi,centers)){
  const A=from(v),B=to(v)
  if(!A||!B)continue
  const start=A.wall,end=B.wall
  const length=(end-start)*dir
  if(length<3.2||length>39)continue
  const s={index,target,style,level,y,length,ax:axis?v:start,az:axis?start:v,bx:axis?v:end,bz:axis?end:v,
   dx:axis?0:dir,dz:axis?dir:0,a,b,lips:[A.lip,B.lip]}
  if(target<0){
   s.liftZ=stationDoor(b,s.bz,other)
   if(s.liftZ===undefined)continue
  }
  const rect=bounds(s)
  if(other.some(o=>conflict(s,o)))continue
  if(target>=0&&y<12.6&&stations.some(st=>overlaps(rect,[-18.6,-12.1,st.z-18,st.z+18])))continue
  // Do not bridge through an intervening address, even if it is vacant today.
  if(coords.some((c,k)=>{
   if(k===index||k===target||!lots[k])return false
   const r=building(c,state?.jobs?.find(j=>j.i===k)?.p||lots[k])
   return overlaps(rect,[r.x-r.w/2,r.x+r.w/2,r.z-r.d/2,r.z+r.d/2])
  }))continue
  return s
 }
}
function active(ctx){
 const {coords,index,state}=ctx,lots=state?.lots||ctx.lots
 const spans=[]
 for(let i=0;i<lots.length;i++){
  if(i===index||state?.jobs?.some(j=>j.i===i))continue
  const p=lots[i],link=p?.plan?.link
  if(!validLink(link))continue
  const s=layout({...ctx,index:i},p,link,spans)
  if(s)spans.push(s)
 }
 return spans
}
// Existing links survive a preservation order, but a new route cannot
// attach a lift to a protected building. Include the edited footprint and
// reserve space for commissioned links before offering the next route.
function available(ctx,q,target){
 const {index,state}=ctx,lots=state?.lots||ctx.lots
 return (!q.protected&&!lots[target]?.protected)||lots[index]?.plan?.link?.target===target
}
function reserved(ctx,q){
 const {index,state}=ctx
 const lots=(state?.lots||ctx.lots).map((p,i)=>i===index?q:state?.jobs?.find(j=>j.i===i)?.p||p)
 const future={...ctx,state:{lots}}
 return {future,others:active(future)}
}
// Assembly resolves crossings in lot order. Recheck any later route hit
// by this proposal so the preview cannot silently close a neighboring link.
function proposed(ctx,q,link,{future,others}){
 const taken=others.filter(s=>s.index<ctx.index)
 const span=layout(ctx,q,link,taken)
 if(!span)return
 taken.push(span)
 for(const s of others){
  if(s.index<ctx.index)continue
  if(taken.every(o=>!conflict(o,s)&&!(s.target<0&&o.liftZ===s.liftZ))){taken.push(s);continue}
  const alt=layout({...future,index:s.index},s.a.p,s,taken)
  if(!alt)return
  taken.push(alt)
 }
 return span
}
export function linkIssue(ctx,q){
 const l=q?.plan?.link
 if(!l)return ''
 if(!ctx||!validLink(l)||!available(ctx,q,l.target)||!proposed(ctx,q,l,reserved(ctx,q)))return 'Skywalk needs a clear span and occupied floors at both ends. Change the destination, height or remove the link.'
 return ''
}
export function choices(ctx,q){
 const out=[],others=reserved(ctx,q)
 const lots=ctx.state?.lots||ctx.lots
 for(const target of [-1,-2,...lots.keys()]){
  if(target===ctx.index||!available(ctx,q,target)||target>=0&&!operating(lots[target]))continue
  const levels=[]
  for(let level=2;level<=min(q.h,target<0?24:lots[target].h);level++){
   const s=proposed(ctx,q,{target,level,style:0},others)
   if(s)levels.push(s)
  }
  if(levels.length)out.push({target,name:levels[0].b.name,levels})
 }
 return out
}
export function linkEditor(container,context,q,change){
 container.replaceChildren()
 if(!context)return
 const l=q.plan?.link
 const options=choices(context,q),dest=options.find(o=>o.target===l?.target)
 function line(t,tag='p'){
  const e=document.createElement(tag)
  e.textContent=t;container.append(e)
  return e
 }
 function select(title,items,value,fn){
  const row=line(title,'label'),el=document.createElement('select')
  el.setAttribute('aria-label',title)
  for(const [key,label] of items)el.add(new Option(label,key))
  el.value=String(value);el.onchange=()=>fn(el.value)
  row.append(el)
 }
 line('Pedestrian skywalk','strong')
 const targets=[['','No connection'],...options.map(o=>[o.target,o.name])]
 if(l&&!dest)targets.push([l.target,'Closed span'])
 if(l||options.length)select('Link to',targets,l?.target??'',value=>{
  if(!value)return change(null)
  const o=options.find(o=>o.target===Number(value))
  if(o)change({target:o.target,level:o.levels[0].level,style:l?.style??0})
 })
 if(dest){
  const floors=dest.levels.map(s=>[s.level,'Floor '+s.level+' · '+Math.round(s.length)+' m'])
  if(!dest.levels.some(s=>s.level===l.level))floors.push([l.level,'Closed floor'])
  select('Landing',floors,l.level,v=>change({...l,level:Number(v)}))
  select('Structure',designs.map((n,k)=>[k,n]),l.style,v=>change({...l,style:Number(v)}))
 }
 if(l){
  const issue=linkIssue(context,q)
  line(issue||'Adds $'+linkCost(q)+'k. Walk up to either address and take the skywalk lift.'+(l.target<0?' Exit at the far end for the train.':'' )).className=issue?'problem':'floorInfo'
 }else line('Select a neighboring address on a common floor. Street crossings start on floor 2, rail crossings on floor 4. Only clear routes are listed.'+(!options.length?' No routes on this site yet.':'')).className='floorInfo'
}

function draw(s,{box,facade,sign,pole,end,quad},signs){
 const {style,y,length:L,dx,dz,ax,az,bx,bz}=s
 const color=[0x995637,0x28546c,0x872e39][style]
 const copper=[0xe6a55e,0xc6e7f5,0xe0a368][style]
 const light=style===1?0xc6f2fb:0xffdc9d
 const angle=atan2(dx,dz),n=ceil(L/3.1)
 facade(ax,az,angle,()=>{
  box(0,y-.19,L/2,2.74,.38,L+.26,color)
  box(0,y-.05,L/2,2.47,.11,L+.04,0xbdac96)
  const roof=2.88
  for(const side of [-1,1]){
   box(side*1.36,y-.19,L/2,.06,.11,L,light,1)
   box(side*1.28,y+1.07,L/2,.11,.12,L,copper)
   box(side*1.28,y+.34,L/2,.07,.53,L,color)
   if(style===1){
    const x=side*1.26
    quad([x,y+.46,0],[x,y+.46,L],[x,y+roof,L],[x,y+roof,0],0x88cae8,4)
   }
   for(let j=0;j<=n;j++){
    const z=L*j/n
    box(side*1.26,y+1.43,z,.13,2.86,.15,color)
    if(style===2&&j<n){
     const x=side*1.29,b=z+L/n
     for(const [a,c] of [[.59,2.7],[2.7,.59]])quad([x,y+a,z],[x,y+c,b],[x,y+c+.12,b],[x,y+a+.12,z],copper,0)
    }
   }
  }
  if(style===2){
   for(let j=0;j<=n*3;j++)box(0,y+2.87,j*L/(n*3),3.06,.15,.28,color)
   for(let side of [-1,1])box(side*1.26,y+2.77,L/2,.22,.18,L,copper)
  }else box(0,y+roof,L/2,3,.18,L+.12,style===1?0xb4ccd4:0x355b57)
  for(let j=0;j<n;j++){
   const z=(j+.5)*L/n
   if(style===0){
    pole(0,y+2.54,z,.34,.43,light,1)
    pole(0,y+2.76,z,.13,.2,color)
   }else box(0,y+2.76,z,1.88,.06,.12,light,1)
  }
  // Each end is an elevator door set in the receiving facade. An extra
  // shaft extends from the train-shed roof for the station interchange.
  // Return the sill to the wall on curved and oblique landings.
  s.lips.forEach((depth,k)=>{
   if(depth>.02)box(0,y-.13,k?L+depth/2:-depth/2,2.25,.26,depth+.1,color)
  })
  for(const j of [.19,L-.19]){
   box(0,y+1.31,j,2.25,2.66,.25,0x193e41)
   for(const d of [-1,1])box(d*.45,y+1.1,j,.855,2.2,.29,0x99b3b8)
  }
  sign(0,y+2.42,.36,1.86,.36,'LIFT  /  STREET')
 })
 if(s.target<0){
  box(bx,(y+12)/2,bz,2.21,y-12,2.35,0x536168)
  // A corresponding entrance beside the platform's back railing.
  facade(-16.98,s.liftZ,PI/2,()=>{
   box(0,9.67,0,2.17,3.68,.4,color)
   for(const d of [-1,1])box(d*.42,8.94,.21,.805,2.32,.09,0x96a8aa)
   sign(0,10.47,.23,2,.48,'SKYWALK  /  '+s.level)
  })
 }
 facade(bx,bz,angle+PI,()=>sign(0,y+2.42,.36,1.86,.36,s.target<0?'SOUND LINE':'LIFT  /  STREET'))
 for(const b of [s.a,s.b])if(b.door&&signs.has(b.c)){
  const label=signs.get(b.c)
  signs.delete(b.c)
  const {x,z}=b.door
  facade(x,z,b.c.angle,()=>{
   for(const d of [-1,1])box(d*1.17,1.35,0,.08,2.7,.09,color)
   box(0,2.91,0,2.62,.54,.16,color)
   sign(0,2.91,.09,2.54,.46,label)
  })
 }
 end()
}

export function buildLinks(state,coords,index,draft,kit){
 const lots=draft?state.lots.map((p,i)=>i===index?draft:p):state.lots
 const spans=active({coords,state:{lots,jobs:state.jobs},index:-1})
 if(kit){
  const signs=new Map()
  for(const s of spans)for(const b of [s.a,s.b])if(b.door){
   signs.set(b.c,signs.has(b.c)?'SKYWALK LIFTS':'SKYWALK  /  '+s.level)
  }
  for(const s of spans)draw(s,kit,signs)
 }
 return spans
}
function entrances(spans,p,platform){
 const list=[]
 for(const s of spans){
  if(platform){
   if(s.target<0&&platform===s.b.z&&abs(p.z-s.liftZ)<=5)list.push([s,1])
   continue
  }
  const distance=b=>b.door?hypot(p.x-b.door.x,p.z-b.door.z):Infinity
  const a=distance(s.a),b=distance(s.b)
  if(min(a,b)<=5)list.push([s,b<a?1:0])
 }
 return list
}
const ends=(s,pos)=>along(s,pos)>s.length/2?1:0
export function prompt(spans,pos,platform,btn,prior){
 if(platform>=1000){
  const s=spans.find(s=>s.index===platform-1000)
  if(!s)return btn('sky-leave','Skywalk closed · Street')
  const back=ends(s,pos)
  return btn('sky-leave',back&&s.target<0?'Lift to platform':'Lift to street · '+(back?'Far end':'Near end'))
 }
 const near=entrances(spans,pos,platform)
 let html=''
 for(const [s,back] of near)html+=btn('sky-enter-'+s.index,'Skywalk · '+(back?s.a.name:s.b.name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'))
 return html+prior
}
export function travel(id,spans,pos,platform){
 if(id==='sky-leave'&&platform>=1000){
  const s=spans.find(s=>s.index===platform-1000)
  if(!s)return {x:pos.x,z:pos.z,yaw:0}
  const b=ends(s,pos)?s.b:s.a
  if(!b.door)return {platform:b.z,x:-14.76,y:9.43,z:s.liftZ,yaw:0}
  return {...b.door,yaw:-b.c.angle}
 }
 const entrance=entrances(spans,pos,platform).find(([s])=>id==='sky-enter-'+s.index)
 if(!entrance)return
 const [s,back]=entrance
 return {...at(s,back?s.length-1:1),y:s.y+1.67,platform:1000+s.index,
  yaw:atan2(s.dx,-s.dz)+(back?PI:0)}
}
export function step(spans,platform,pos,x,z,crouch=0){
 const s=spans.find(s=>s.index===platform-1000)
 if(!s)return false
 const alongDeck=clamp(along(s,{x,z}),.61,s.length-.61)
 const lane=clamp((x-s.ax)*s.dz-(z-s.az)*s.dx,-.91,.91)
 Object.assign(pos,at(s,alongDeck,lane),{y:s.y+1.67-crouch})
 return true
}
export function walkers(spans,t,person){
 for(const s of spans){
  const duration=s.length/1.37
  for(let j=0;j<2;j++){
   const progress=((t+j*duration*.72+s.index*1.75)%(duration+4))/duration
   if(progress>=1)continue
   const p=at(s,(j?1-progress:progress)*s.length,j?.46:-.46)
   person((s.index*7+j*3)%33,p.x,s.y+.015,p.z,atan2(s.dx,s.dz)+(j?PI:0))
  }
 }
}

// Short field watches inspired by The Nature of Southeast Alaska, pp.130–131,
// 169–170. Keep the actors, the observer's clues and the notebook on one clock.
// Replay only resets an outing, never the civic clock or a saved animal's age.
import {tideOffset} from './tides.js'
import {dressWalker,walkLegs} from './streetlife.js'
import {ports} from './passage.js'
const {sin,cos,PI,hypot,floor,abs,min,max}=Math
const clip=x=>min(1,max(0,x))
const ease=x=>{const a=clip(x);return a*a*(3-2*a)}
const starts=new WeakMap(),calls=new WeakMap()
const sites={
 0:{key:'seals',name:'Seals & orcas',view:[-64.64,3.7,-1.693,-.184],x:-76,z:2.35,period:57,
  clue:'Two kinds of orca pass the Quay. Watch the seals between the first splash and the second fin.'},
 3:{key:'jay',name:'Jay & songbirds',view:[32,-27.15,0,-.082],x:32,z:-30,period:26,
  clue:'Look for a blue crest above the feeder. Who gets to eat after the hawk call?'},
 6:{key:'eagle',name:'Eagle & gull',view:[-70.45,46,-PI/2,.055],x:-78,z:46,period:27,
  clue:'From the end of the fishing pier, follow the silver fish. Which bird carries it home?'}
}
const clock=(s,d,t)=>max(0,t-(starts.get(s)?.[d]??0))%sites[d].period
export const watchClock=(s,t)=>clock(s,0,t)
export function panel(s,d,btn){
 const site=sites[d]
 if(!site)return ''
 return '<small>Animal interactions</small><p>'+site.clue+'</p>'+
  btn('nature-encounters-'+site.key,'Watch · '+site.name,'action')+
  (d===0?btn('orca','Orca watch · Water level','action'):'')
}
export function action(s,d,key,api){
 const site=sites[d]
 if(!site||site.key!==key)return
 starts.set(s,{...starts.get(s),[d]:api.t})
 calls.delete(s)
 api.walkAt(...site.view)
 api.note(site.clue)
}

// The first pod breaches on the existing harbor clock. The second surfaces
// quietly, after the seals have looked up and scrambled clear of the water.
function phase(d,u){
 if(d===0){
  if(u>=1.5&&u<6)return ['breach','The orca came right out of the water. The seals went on bobbing in the swell.']
  if(u>=7&&u<10)return ['alarm','Three heads turned together. The seals are scrambling up the rock. What did they hear?']
  if(u>=10&&u<14)return ['pass','A fin cut through without a splash. The seals waited on the ledge until it passed. A mammal hunter?']
 }else if(d===3){
  if(u>=3&&u<6)return ['scatter','One blue crest, a hawk’s cry, then the whole flock lifted. I couldn’t find a hawk in the sky.']
  if(u>=6&&u<12)return ['feast','The jay that made the call has the feeder to itself.']
 }else if(d===6){
  if(u>=2&&u<6)return ['chase','A gull came up with a fish. An eagle folded its wings and gave chase.']
  if(u>=6&&u<10)return ['catch','Silver flashed between the birds. The eagle caught the falling fish before it reached the water.']
 }
}
export function watchFocus(s,d,pos,t){
 const site=sites[d]
 if(!site||hypot(pos.x-site.view[0],pos.z-site.view[1])>9)return
 return phase(d,clock(s,d,t))&&site
}
export function observations(s,d,pos,t){
 const site=watchFocus(s,d,pos,t)
 if(!site||pos.y>5)return []
 const [stage,text]=phase(d,clock(s,d,t))
 return [{id:'watch-'+site.key,title:site.name,kind:d?'bird':'animal',phase:stage,text,x:site.x,z:site.z}]
}

export function kit({tri,box,end}){
 const take=()=>end(0,0,0,0,false)
 // Small faceted bodies with the long axis along local +Z.
 function oval(x,y,z,w,h,b,color){
  const ring=a=>[x+w*cos(a),y+h*sin(a),z]
  for(let i=0;i<8;i++){
   const a=ring(i*PI/4),c=ring((i+1)*PI/4)
   tri(a,c,[x,y,z+b],color,0,0,.87+.1*sin(i*PI/4))
   tri(c,a,[x,y,z-b],color,0,0,.81+.1*sin(i*PI/4))
  }
 }
 const white=0xfff5dc,black=0x15222b,gold=0xf5b136,blue=0x2375c5
 oval(0,-.43,0,1.6,.92,2.62,0x485256)
 oval(.05,.14,-1.24,1,.46,1.07,0x626869)
 const rock=take()
 oval(0,0,0,.36,.36,.86,0x726e67)
 oval(0,.22,.51,.265,.28,.3,0xb6aba0)
 oval(0,.19,.72,.176,.123,.135,white)
 for(const i of [-1,1]){
  oval(i*.126,.276,.68,.057,.058,.056,black)
  oval(i*.046,.215,.818,.031,.028,.037,black)
  tri([i*.07,.01,-.6],[i*.33,-.03,-.97],[0,.05,-.86],0x485256)
  tri([i*.21,.05,.41],[i*.55,-.22,-.12],[i*.24,-.16,-.15],0x485256)
  for(let k=0;k<4;k++)oval(i*.157,.27-.023*k,-.15*k,.064,.041,.053,0x494846)
 }
 const seal=take()
 oval(0,-.54,0,.92,.98,3.28,black)
 for(let i=0;i<17;i++){
  const z=(i-8)*.24
  tri([-.69,.025,z],[.64,.02,z],[.12,.12,z-.33],0xb4cecd)
 }
 tri([0,0,-.87],[0,.13,.45],[0,1.91,-.73],black)
 for(let i of [-1,1])oval(i*.39,.015,1.21,.089,.107,.43,white)
 const fin=take()
 box(0,.53,0,.08,1.08,.08,0x815640)
 box(0,1.385,0,1.15,.075,.61,0xbb8e65)
 for(let i=0;i<26;i++)oval(.45*cos(i*1.37),1.43,.24*sin(i*4.08),.018,.012,.024,i%2?gold:0x896046)
 const feeder=take()
 function bird(r,body,head,wing,beak,crest=false){
  return [-.8,-.4,0,.4,.8,null].map(lift=>{
   oval(0,0,0,r*.34,r*.38,r,body)
   oval(0,r*.29,r*.6,r*.3,r*.34,r*.34,head)
   oval(0,r*.27,r*.97,r*.11,r*.105,r*.31,beak)
   if(crest)tri([0,.5*r,.37*r],[0,.55*r,.77*r],[0,.97*r,.29*r],black)
   for(const i of [-1,1]){
    oval(i*.22*r,.35*r,.72*r,r*.052,r*.057,r*.057,head===black?white:black)
    tri([0,0,-.51*r],[.36*i*r,.06*r,-1.57*r],[0,.02*r,-1.41*r],wing)
    if(lift===null)oval(i*.24*r,.06*r,-.18*r,r*.17,r*.25,r*.87,wing)
    else{
     const span=i*r*(2.83-.5*abs(lift)),y=lift*r
     const shoulder=[0,.12*r,.43*r],elbow=[span*.46,.24*r+y*.5,.66*r],tip=[span,y*1.46,-.45*r],back=[span*.44,y*.46,-.43*r]
     tri(shoulder,elbow,back,wing)
     tri(shoulder,back,[0,0,-.63*r],wing)
     tri(elbow,tip,back,wing)
     for(let k=0;k<4;k++)tri(elbow,[span*(.98-.06*k),y*1.5,(-.31-.14*k)*r],back,wing)
    }
   }
   return take()
  })
 }
 const jay=bird(.153,blue,black,0x254488,black,true)
 const sparrow=bird(.085,0xd0aa71,0x744c32,0x674730,black)
 const gull=bird(.231,white,white,0x909faa,gold)
 const eagle=bird(.39,0x472d21,white,0x342821,gold)
 oval(0,0,0,.077,.119,.48,0xd1f2f2)
 tri([0,0,-.27],[0,.14,-.57],[0,-.14,-.57],0xb7dede)
 const fish=take()
 return {rock,seal,fin,jay,sparrow,gull,eagle,fish,feeder}
}
const flap=(t,hz)=>Math.round(2+2*sin(t*hz))
function seals({models:m,push,t,s},u,boat){
 const x=boat?-153:-76,z=boat?3.15:2.35,y=ports[0].water+tideOffset(s,0)
 const face=boat?-1:1
 push(m.rock,x,y,z,0)
 // Stagger each seal's turn, swim to the rock and clamber ashore.
 for(let i=-1;i<=1;i++){
  const q=u-i*.155
  const swim=ease((q-7.36)/1.39)-ease((q-13.55)/1.25)
  const lift=ease((q-8.24)/.64)-ease((q-13.46)/.59)
  const alert=ease((q-7)/.24)-ease((q-7.68)/.4)
  const choppy=.055*sin(t*3+i)
  push(m.seal,x+face*(3.55-3.29*swim+.49*sin(t+i)*(1-swim)),
   y-.121+choppy+.17*alert+lift*(.805-.12*abs(i))+.14*sin(PI*swim),
   z+1.13*i+(.17*cos(t+i)-.48)*(1-swim),face*(1.1+.59*sin(t*.95+i)-2.64*ease((q-7)/.43)+2.54*ease((q-8.7)/.93)+.1*ease((q-13.85)/.85)))
 }
 const v=clip((u-10)/3.31)
 if(v>0&&v<1)push(m.fin,boat?-148:-84,y-1.94+2.25*sin(v*PI),z-6+16*v,0)
}

function feeder({s,t,pos,push,models:m,jayCall},u){
 push(m.feeder,32,0,-30,0)
 if(u>=3&&u<3.6&&jayCall&&hypot(pos.x-32,pos.z+30)<15&&t-(calls.get(s)??-2)>1){
  calls.set(s,t)
  jayCall()
 }
 // The small birds scatter at the call, leaving the tray unguarded.
 for(let i=-1;i<=1;i++){
  const f=ease((u-3.14-i*.105)/1.7)-ease((u-12.6-i*.26)/2.04)
  if(f>=1)continue
  push(m.sparrow[f>0?flap(t+i,43):5],32+i*(.35+f*4),
   1.474+3*f+.041*max(0,sin(7*t+i)),-29.87-5*f,i*-1.45)
 }
 const q=ease((u-4.19)/1.5)-ease((u-10.45)/1.71)
 push(m.jay[q>0&&q<1?flap(t,31):5],33.13-q*1.13,1.425+.48*sin(PI*q)+.07*q+.02*sin(t*4)*q,-30+.11*q,-1.45+.24*sin(t*2))
}

function theft({push,models:m,s,t},u){
 // The transfer is continuous. Share the falling fish's velocity at release,
 // then time the eagle's intercept to the drop, just above the waves.
 const y=ports[6].water+tideOffset(s,6),z=46+(u-6)*2.98,x=-78
 const plunge=clip((6-u)/5),rise=clip((u-6)/4)
 const height=y+3.15-4.905*.58**2+.17+9*plunge**2+3*clip((6-u)/1.1)+7*rise
 const q=clip((u-5.42)/.58)
 const gy=y+1.89+1.35*ease((u-2)/3.42)+3.8*ease((u-5.42)/2)
 push(m.gull[flap(t,19)],x+.65+3.7*ease((u-5.42)/2),gy,z-.27,.25)
 push(m.eagle[plunge>.7||rise>.3?flap(t,11):2],x,height,z,0)
 const fy=q===0?gy-.09:q<1?y+3.15-4.905*(q*.58)**2:height-.17
 push(m.fish,x+.72*(1-q),fy,z-.07,.23)
}
function witnesses({actors,pos,push,s},u){
 if(!actors?.people||s.minute<355||s.minute>=1260)return
 // One passerby slows for the splash, stays until the smaller fin passes.
 const z=2+1.22*(min(u,3)+max(0,u-14))
 if(abs(z-pos.z)>28||hypot(pos.x+63.49,pos.z-z)<.87)return
 const angle=-PI/2*(ease((u-2)/1.35)-ease((u-13.5)/1.4))
 const o=actors.people[28]
 dressWalker(o,28,s.minute,s.weather===0||s.weather===3,true,push,-63.49,0,z,angle)
 walkLegs(o,true,push,-63.49,0,z,angle,z*5,u<3||u>14)
}

export function draw(scene){
 const {s,d,pos,t,excursion}=scene,site=sites[d]
 if(!site)return
 if(d===0&&excursion?.kind==='orca')return seals(scene,(t-excursion.start)%15,true)
 if(hypot(pos.x-site.view[0],pos.z-site.view[1])>75)return
 const u=clock(s,d,t)
 if(d===0){seals(scene,u,false);witnesses(scene,u)}
 if(d===3)feeder(scene,u)
 if(d===6&&u<13)theft(scene,u)
}

import {facilities,civicFloors} from './communitySites.js'
const {sin,cos,PI}=Math
const ink=0x233441,brass=0xe2ab55,milk=0xf5edd1
export function civicBuilding(f,{name,box,wall,flat,sign,win,wood,paving,bench,custom}){
 const k=facilities.indexOf(f),levels=civicFloors(f),top=levels*3.5
 flat(0,.075,0,15,13,0xbcbbaa,5,paving,4,4)
 if(custom)custom()
 else{
 box(0,top/2,-1,13,top,9,k<3?0xd9c5a5:0x784e42,0,wood)
 box(0,top+.17,-1,13.7,.34,9.6,ink)
 }
 for(const j of [-1,1]){
  if(!custom)for(let floor=0;floor<levels;floor++)for(let i=0;i<3;i++){
   const x=j*(2.45+1.5*i),y=1.86+3.5*floor
   box(x,y,3.54,1.47,2.37,.16,f.color)
   wall(x,y,3.64,1.27,2.08,0xffffff,2,win[1],.125,.125,i/8,floor/8)
   box(x,y-.99,3.68,1.49,.09,.23,milk)
  }
  box(.67*j,1.47,3.56,1.32,2.94,.15,f.color)
  box(.67*j,1.82,3.65,1.07,1.7,.05,ink)
  box(.18*j,1.21,3.71,.05,.58,.06,brass)
  box(j*2.48,1.55,4.77,.12,3.1,.12,f.color)
  if(k<3)bench(j*4.78,4.23)
  else for(let i=0;i<4;i++)box(j*(2.9+i),3.21,3.72,.16,.16,.19,brass,1)
 }
 box(0,3.14,4.21,5.6,.2,1.86,f.color)
 sign(0,3.47,5.17,5.68,.69,name||f.name.toUpperCase(),'#203a40','#ffe9b8')
 if(k===0)for(let i=0;i<7;i++)flat(i-3,.088,5.77,.77,.76,[brass,0x47947e,0xbb6546][i%3])
 if(!custom&&k===4)for(let i=-3;i<=3;i++)box(i*.4,5,3.65,.18,1.3+.8*cos(i*2),.23,brass,1)
}
export function communityKit({box,quad,end}){
 const finish=()=>end(0,0,0,0,false)
 function wheel(x,y,z,r){
  for(let j=0;j<12;j++){
   const pt=(i,h)=>[x,y+sin(i*PI/6)*h,z+cos(i*PI/6)*h]
   quad(pt(j,r),pt(j+1,r),pt(j+1,r*.72),pt(j,r*.72),ink)
  }
  box(x,y,z,.058,r*.22,2*r,0xaeb7bc)
 }
 for(const k of [-1,1]){
  wheel(k*.32,.32,0,.32);wheel(k*.26,.09,.4,.09)
  box(k*.27,.46,.11,.04,.4,.04,ink)
  box(k*.29,.66,.07,.08,.05,.42,ink)
 }
 box(0,.4,.12,.53,.08,.45,0x20465b)
 box(0,.68,-.16,.52,.58,.08,0x20465b)
 const chair=finish()
 for(const k of [-1,1])for(const z of [-.12,.56])wheel(k*.25,.13,z,.13)
 box(0,.19,.22,.53,.1,.91,0xb74d39)
 box(0,.38,.03,.47,.12,.37,ink)
 box(0,.64,.55,.063,.91,.08,0xb74d39)
 box(0,1.07,.54,.52,.05,.06,ink)
 const scooter=finish()
 for(const k of [-1,1]){
  for(const z of [.11,.51]){
   box(k*.29,.44,z,.04,.82,.04,0x91b3b8)
   wheel(k*.29,.075,z,.075)
  }
  box(k*.29,.86,.31,.06,.065,.52,ink)
 }
 box(0,.66,.51,.6,.052,.06,0x91b3b8)
 const walker=finish()
 box(.3,.44,.16,.034,.88,.035,0x995636)
 box(.3,.88,.14,.046,.06,.19,ink)
 const cane=finish()
 box(0,.68,.47,.032,1.34,.032,ink)
 box(0,1.365,.409,.065,.091,.23,ink)
 box(0,.03,.47,.35,.03,.35,ink)
 const mic=finish()
 // Two bouts, rosette, bridge and tuning head.
 for(const [x,r] of [[.17,.245],[-.04,.19]]){
  for(let j=-5;j<=5;j++){
   const width=2*r*Math.sqrt(1-(j/5.6)**2)
   box(x,1.04+j*r/5.5,.36,width,r/5.4,.13,0xd89849)
  }
 }
 box(.01,1.05,.432,.135,.135,.01,0x301f1d)
 box(.24,1.05,.431,.032,.18,.01,ink)
 box(-.785,1.09,.36,.16,.15,.075,0x813e21)
 box(-.32,1.09,.36,.86,.1,.08,ink)
 for(let i=0;i<3;i++)box(-.23,1.06+.02*i,.449,.98,.008,.01,milk)
 const guitar=finish()
 box(0,1,.44,1,.21,.37,ink)
 for(let i=-6;i<=6;i++)box(i*.071,1.12,.44,.061,.03,.32,milk)
 for(const k of [-1,1])box(k*.32,.52,.44,.057,1,.058,ink)
 return {aids:[chair,walker,cane,scooter],instruments:[mic,guitar,finish()]}
}
export function playBeat(v,beat,pos,tone){
 if(!v.live)return false
 const volume=.064*Math.max(0,1-Math.hypot(pos.x-v.venue.x,pos.z-v.venue.z)/20)
 if(!volume)return false
 const root=[146.83,164.81,196,130.81][v.venue.d%4]
 const step=[0,4,7,11,9,7,4,2,0,2,5,9,7,4,2,-3][(beat+v.a.albums*4)%16]
 tone(root*2**(step/12),volume,1.3,0,.18,'triangle')
 if(beat%2===0)tone(root*.5,volume*.8,.85,0,-.2)
 if(beat%4===0)tone(root*1.5,volume*.55,1.85)
 return true
}

import {walkBody,walkLegs} from './streetlife.js'

const {sin,cos,PI,atan2,abs,min,max,round}=Math
const clamp=v=>max(0,min(1,v))
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t

export function everydayKit({box,ball,pole,quad,tri,end},people){
 const part=()=>end(0,0,0,0,false)
 // Silver temples, a balding crown and wire spectacles.
 ball(0,1.62,-.045,.254,.168,.255,0xd5d3c6,9)
 for(const k of [-1,1]){
  ball(k*.101,1.559,-.013,.052,.139,.171,0xd5d3c6,9)
  for(const j of [-1,1]){
   box(k*.055,1.536+j*.024,.141,.082,.008,.009,0x392d26,9)
   box(k*.055+j*.039,1.536,.141,.007,.05,.009,0x392d26,9)
  }
 }
 box(0,1.543,.141,.028,.008,.008,0x392d26,9)
 const glasses=part()
 // Scalloped rain canopy, biased a little toward the owner.
 pole(.19,1.61,.2,.023,1.03,0x413732,9)
 const rim=(i,r,y)=>[.19+r*cos(i*PI/6),y,.2+r*.85*sin(i*PI/6)]
 for(let i=0;i<12;i++){
  const color=i%2?0xd95035:0xffac49
  tri([.19,2.29,.2],rim(i,.48,2.18),rim(i+1,.48,2.18),color,9)
  quad(rim(i,.48,2.18),rim(i,.87,1.965),rim(i+1,.87,1.965),rim(i+1,.48,2.18),color,9)
  tri(rim(i,.87,1.965),rim(i+.5,.84,1.895),rim(i+1,.87,1.965),color,9)
 }
 pole(.19,2.31,.2,.039,.095,0x342f2e,9)
 const canopy=part()
 // Raised forearms meet the phone or follow a short wave.
 function arm(side,u,h,v,skin){
  const x=side*.24,y=1.04,z=.12
  const length=Math.hypot(u-x,h-y,v-z)
  const point=(j,t)=>{
   const a=j*PI/3,b=.054*cos(a),c=.054*sin(a)
   const tilt=atan2(v-z,h-y),slope=Math.asin((u-x)/length)
   return [x+t*(u-x)+b*cos(slope),y+t*(h-y)-b*sin(slope)*cos(tilt)-c*sin(tilt),
    z+t*(v-z)-b*sin(slope)*sin(tilt)+c*cos(tilt)]
  }
  for(let j=0;j<6;j++)quad(point(j,0),point(j,1),point(j+1,1),point(j+1,0),0x27333c,9)
  box(u,h,v,.083,.095,.084,skin,9)
 }
 const camera=[],wave=[]
 for(let j=0;j<=8;j++){
  const t=j/8,y=1.16+.37*t,z=.405-.055*t
  for(const k of [-1,1])arm(k,k*.1,y,z,people[28].skin)
  box(0,y,z,.22,.125,.03,0x13222e,9)
  box(0,y,z-.017,.2,.106,.008,0xffa763,1)
  box(.062,y+.021,z+.017,.045,.046,.012,0x74a5b0,9)
  camera.push(part())
  arm(-1,-.24,.91,.34,people[8].skin)
  arm(1,.36+.12*sin(t*2*PI),1.5+.04*cos(t*2*PI),.18,people[8].skin)
  wave.push(part())
 }
 return {glasses,canopy,camera,wave}
}

// Both pedestrians inherit the same stop and restart clock as the other
// sidewalk conversations. The two dry-weather walkers face the Sound in turn.
export function together(actors,push,id,beat,rain,close,x,y,z,heading,phase,glow){
 const {walking,elapsed}=beat
 const sunset=glow>.28&&id===28&&!walking
 if(!sunset&&!rain)return false
 const p=actors.people[id],other=actors.people[(id+13)%33]
 const bob=walking?.028*abs(sin(phase)):0
 if(rain){
  const gap=.682+.045*cos(phase*.47),dx=gap*cos(heading)
  const a=heading+.35*beat.turn
  walkBody(p,close,push,x,y+bob,z,a)
  walkLegs(p,close,push,x,y,z,a,phase,walking)
  walkBody(other,close,push,x+dx,y+bob,z-.09*cos(heading),heading-.35*beat.turn)
  walkLegs(other,close,push,x+dx,y,z-.09*cos(heading),heading-.35*beat.turn,phase+.38,walking)
  push(actors.everyday.canopy,x,y+bob,z,heading)
  return true
 }
 const look=clamp(min(elapsed-1.05,5.85-elapsed)/.82)
 const a=turn(heading,-PI/2,beat.turn),b=turn(heading,-PI/2,look)
 const lift=clamp(min(elapsed-.48,5.27-elapsed)/.74)
 // The pair stands side by side along the rail once both are looking west.
 const bx=x-1.05*cos(look*PI/2),bz=z+.92*sin(look*PI/2)
 push(p.smock,x,y,z,a)
 push(p.work.face,x,y,z,a)
 if(p.down)push(p.down,x,y,z,a)
 push(actors.everyday.camera[round(lift*8)],x,y,z,a)
 walkLegs(p,close,push,x,y,z,a,phase,false)
 walkBody(other,close,push,bx,y,bz,b)
 walkLegs(other,close,push,bx,y,bz,b,phase+elapsed*6+.67,look>0&&look<1)
 return true
}

// The west-facing promenade looks across the Sound. Fade the light at both
// ends of the clear evening, leaving the rain and aurora palettes alone.
export const eveningGlow=(minute,weather)=>weather===2?clamp(1-abs(minute-1070)/54):0
export function paintEvening(pixels,glow){
 for(let x=1024;x<2048;x++){
  const strength=glow*sin((x-1024)*PI/1024)**3
  for(let y=88;y<348;y++){
   const i=(2048*y+x)*4,w=strength*clamp((y-88)/166)*clamp((348-y)/65)
   pixels[i]+=w*104
   pixels[i+1]-=w*13
   pixels[i+2]-=w*78
  }
 }
}

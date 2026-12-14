import {coats} from './cats.js'

const {sin,cos,PI,min,max,abs,round,floor}=Math
const ink='#261f30'
const hex=n=>'#'+n.toString(16).padStart(6,'0')

// One 512x64 strip per coat. Leave a transparent border around each pose
// for the texture filters. The same quads serve every window in the district.
function paint(c,[fur,bib,muzzle,ear,iris,collar],coat,frame){
 const oval=(x,y,w,h,color,angle=0)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fill()
 }
 function line(x,y,u,v,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 const walk=frame>=12,lick=frame>=9&&!walk
 const step=(frame-12)*PI/4,swish=frame<8?frame/7:frame===8?.5:.3
 const nod=lick?(frame-9)/2:0
 c.save()
 c.translate(24+48*(frame%10),30+32*floor(frame/10))
 c.lineCap='round'
 // A curling tail, held higher while crossing the sill.
 const tip=walk?-18+2*cos(step):-18+7*swish
 const height=walk?-23+2*sin(step):-5-13*swish
 for(const [color,width] of [[ink,4.6],[fur,3.1]]){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  c.moveTo(-5,walk?-10:-3)
  c.bezierCurveTo(-19,-1,tip-6*swish,height-4,tip,height);c.stroke()
 }
 oval(tip,height,1.65,1.65,coat===2||coat===5?bib:fur)
 if(walk){
  for(const s of [-1,1])for(const leg of [-1,1]){
   const gait=step+(s*leg===1?0:PI)
   const x=s*6+3.6*sin(gait),y=-1-2.6*max(0,cos(gait))
   line(s*6,-9,x,y,leg===1?fur:ink,3.6)
   oval(x+.4,y,2.1,1.2,leg===1?bib:ink)
  }
  oval(0,-10,11.6,6.6,ink)
  oval(0,-10,10.8,5.9,fur)
  oval(8,-9,3.8,4.7,bib)
 }else{
  oval(-1,-8,8,9,ink);oval(-1,-8,7.2,8.4,fur)
  oval(1,-8,4.7,6,bib)
  for(const s of [-1,1])oval(1+s*3,-1.3,2.6,1.6,bib)
 }
 // Turn toward the street while seated, and lower the muzzle to a raised paw.
 c.save()
 c.translate(walk?10:lick?3:1,walk?-15+.7*cos(2*step):-17+nod*3)
 if(lick)c.rotate(.22+.18*nod)
 for(const s of [-1,1]){
  c.fillStyle=ink;c.beginPath();c.moveTo(s*8,0);c.lineTo(s*7,-10)
  c.lineTo(s*1,-5);c.fill()
  line(s*5,-4,s*6.5,-7,ear,2.3)
 }
 line(-4,6,5,6,collar,2.2);oval(1,7,1.25,1.35,'#ffd35c')
 oval(0,0,8.6,7.2,ink);oval(0,0,7.9,6.5,fur)
 if([1,3,5].includes(coat))for(const x of [-2,0,2])line(x,-5,x*.8,-3,coat===1?'#ab542b':'#52414b',1.1)
 const look=walk?2:lick?1:1.2*sin(swish*PI*2)
 for(const s of [-1,1]){
  const x=look+s*3.6
  oval(look+s*1.3,2.9,2.1,1.6,muzzle)
  if(frame===8||lick)line(x-1.4,.5,x+1.4,.2,ink,1.3)
  else{
   oval(x,0,2.2,2.6,iris);oval(x,0,1.65,2.15,ink)
   oval(x-.4,-.9,.68,.68,'white')
  }
 }
 oval(look,2,1.1,.8,'#ec8982')
 if(lick)oval(look,4.8,1,1.6,'#ef7a88')
 c.restore()
 if(lick){
  line(5,-3,8,-9,bib,3.8);oval(7,-10,2.8,2.6,bib)
 }
 c.restore()
}

export function windowKit({tex,wall,end}){
 return coats.map((colors,i)=>{
  const palette=colors.map(hex)
  const sheet=tex(512,64,c=>{
   for(let j=0;j<20;j++)paint(c,palette,i,j)
  })
  return Array.from({length:20},(_,j)=>{
   wall(0,.31,0,.96,.64,0xffffff,9,sheet,48/512,.5,48*(j%10)/512,floor(j/10)/2)
   return end(0,0,0,0,false)
  })
 })
}

// Mirror the flat pose on the return trip. Each cat sets its own pace.
// Keep a margin for ears, tail and paws even in narrow regional buildings.
export function windowPose({width,phase,coat},time){
 const t=(time*(.91+(phase%7)*.03)+phase*1.73)%24
 const span=max(0,min(.84,width/2-.49))
 const dir=t<12||span<=.12?1:-1,beat=t%12
 const moving=beat>8&&span>.12
 let offset=-span*dir,lift=0,frame
 if(moving){
  const f=(beat-8)/4,progress=f*f*(3-2*f)
  offset+=dir*2*span*progress
  const leap=(phase+coat)%3===0&&t<12
  if(leap&&abs(beat-10)<.39)lift=.48*(1-((beat-10)/.39)**2)
  frame=12+floor(progress*span*40)%8
 }else if(beat>=4&&beat<6.4){
  frame=9+round(1-cos((beat-4)*PI*2.5))
 }else{
  frame=beat>=2.3&&beat<2.5?8:round(3.5+3.5*sin(t*2.6))
 }
 return {offset,lift,frame,dir}
}

export function windowActors(seats,kit,time,eye,push){
 for(const seat of seats){
  const {x,y,z,a,coat}=seat,dx=eye.x-x,dy=eye.y-y,dz=eye.z-z
  if(dx*dx+dy*dy+dz*dz>48*48)continue
  const s=sin(a),c=cos(a)
  if(dx*s+dz*c<=0)continue
  const {offset,lift,frame,dir}=windowPose(seat,time)
  push(kit[coat][frame],x+offset*c,y+lift,z-offset*s,a+(dir<0?PI:0))
 }
}

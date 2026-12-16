import {Vector3} from './three.js'

// The apartment mesh is already in world coordinates. For a moving cat,
// transform the ray into each mesh's local space using its last drawn pose.
const up=new Vector3(0,1,0)
export function touchesCat(ray,parts,roomMesh,mem){
 if(!parts?.length||!roomMesh)return false
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),point=new Vector3()
 function nearest(r,mesh,limit=0){
  const data=new Float32Array(mem,mesh.p,mesh.n*20)
  let depth=Infinity
  for(let j=0;j<data.length;j+=20){
   a.fromArray(data,j);b.fromArray(data,j+5);c.fromArray(data,j+10)
   if(!r.intersectTriangle(a,b,c,false,point))continue
   const d=r.origin.distanceTo(point)
   if(d<=.06)continue
   if(d<limit)return d
   depth=Math.min(depth,d)
  }
  return depth
 }
 let hit=Infinity
 for(const [mesh,x,y,z,angle] of parts){
  const center=a.set(x,y,z)
  if(ray.distanceToPoint(center)>mesh.rad)continue
  const local=ray.clone()
  local.origin.sub(center).applyAxisAngle(up,-angle)
  local.direction.applyAxisAngle(up,-angle)
  hit=Math.min(hit,nearest(local,mesh))
 }
 return hit<Infinity&&nearest(ray,roomMesh,hit)>=hit
}

// Pause the patrol where the cat was touched. Repeated strokes extend the
// pause without advancing the walk cycle or stacking several reactions.
const duration=1.8,playDuration=5.6
// Freeze the walk cycle under a toy just as we do when the player pets
// a cat. A new interaction takes over at the exact pose of the previous one.
export function playCat(cat,time){
 if(!cat||time-(cat.playAt??-Infinity)<.4)return false
 cat.delay=time-catMotion(cat,time).clock
 delete cat.petAt
 cat.playAt=time
 return true
}
export function petCat(cat,time){
 if(!cat||cat.petAt!=null&&time-cat.petAt<.35)return false
 cat.delay=time-catMotion(cat,time).clock
 delete cat.playAt
 cat.petAt=time
 return true
}
export function catMotion(cat,time){
 const elapsed=time-(cat.petAt??time)
 const held=cat.petAt==null?0:Math.min(duration,elapsed)
 const stroke=Math.max(0,Math.min(1,held/.23,(duration-held)/.45))
 const play=cat.playAt==null?0:Math.min(playDuration,Math.max(0,time-cat.playAt))
 const chase=Math.max(0,Math.min(1,play/.28,(playDuration-play)/.36))
 return {clock:time-(cat.delay||0)-held-play,stroke,held,play,chase}
}

// One short breath of filtered noise pulsed at a cat's purring frequency.
export function purr(audio,master,noise){
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 const now=audio.currentTime
 source.buffer=noise
 filter.type='bandpass';filter.frequency.value=145;filter.Q.value=1.3
 gain.gain.setValueAtTime(0,now)
 for(let j=0;j<36;j++){
  const t=j/24,amp=.35*Math.sin(Math.PI*j/36)
  gain.gain.linearRampToValueAtTime(amp,now+t+.01)
  gain.gain.linearRampToValueAtTime(.15*amp,now+t+.04)
 }
 gain.gain.linearRampToValueAtTime(0,now+1.52)
 source.connect(filter).connect(gain).connect(master)
 source.start(now);source.stop(now+1.53)
 return ()=>{gain.gain.cancelScheduledValues(audio.currentTime);gain.gain.setTargetAtTime(0,audio.currentTime,.025)}
}

// Anchor the heart just above the eyes, in the same projected canvas space
// on both renderers. It briefly floats upward and fades out.
export function drawPetHeart(ctx,project,height,[,x,y,z],elapsed){
 if(elapsed>=1.2)return
 const [cx,cy,d]=project(x,y+.24,z)
 if(d<=.06)return
 const u=elapsed/1.2,size=Math.min(26,Math.max(10,height*.025))
 ctx.save()
 ctx.globalAlpha=Math.min(1,u*10,(1-u)*3)
 ctx.translate(cx,cy-height*(.015+.056*u))
 ctx.scale(size,size)
 ctx.beginPath();ctx.moveTo(0,.46)
 ctx.bezierCurveTo(-1,-.16,-.37,-.78,0,-.32)
 ctx.bezierCurveTo(.37,-.78,1,-.16,0,.46)
 ctx.lineWidth=.09;ctx.strokeStyle='#692b3c';ctx.stroke()
 ctx.fillStyle='#ff8ca6';ctx.fill();ctx.restore()
}

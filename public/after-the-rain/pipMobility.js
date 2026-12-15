import {worksDone} from './communitySites.js'

const {sin,cos,min,max,hypot,PI}=Math
// Keep the obstacle budget local. A resident's route already follows the
// street grid. Check just this frame's travel, including the space between
// the two poses on slow frames. Hold the same turn past a blocked corner.
function steer(ctx,u,target){
 const {loc,profile}=u
 if(!ctx.blocked||!loc||!Number.isFinite(loc.x))return target
 const dx=target.x-loc.x,dz=target.z-loc.z,len=hypot(dx,dz)
 if(len<.001)return target
 const step=min(len,target.speed*min(.25,ctx.dt??.05))
 const checks=max(1,Math.ceil(step/.32))
 const foot=min(target.y,loc.y??target.y)-.27
 const open=(x,z)=>{
  for(let j=1;j<=checks;j++){
   const px=loc.x+x*j/checks,pz=loc.z+z*j/checks
   if(profile.flying&&ctx.clearance?ctx.clearance(px,pz,foot):ctx.blocked(px,pz))return false
  }
  return true
 }
 const x=step*dx/len,z=step*dz/len
 if(open(x,z))return target
 const preferred=loc.detour||((profile.id&1)?1:-1)
 for(const k of [preferred,-preferred,2*preferred,-2*preferred]){
  // Turn 45 or 90 degrees. Bias toward the previous side to avoid wobble.
  const a=k*PI/4,h=x*cos(a)-z*sin(a),v=x*sin(a)+z*cos(a)
  if(!open(h,v))continue
  loc.detour=Math.sign(k)
  return {...target,x:loc.x+h,z:loc.z+v,note:'Skirting an obstacle'}
 }
 return {...target,x:loc.x,z:loc.z,note:'Waiting for a clear path'}
}

export function motion(ctx,u,intent){
 const {s,d,wind=0,wet=0,snow,t}=ctx
 const {profile,inside,loc,task}=u
 const docked=intent.kind==='charge'||intent.kind==='charging'
 const idle=intent.kind==='rest'||intent.kind==='wait'||docked
 const following=intent.kind==='follow'||intent.kind==='return'
 const built=i=>!!s?.community?.towns&&worksDone(s,d,i)
 let {x,z}=intent
 let speed=intent.speed??(profile.flying?3.65:2.8),note=''
 let height=.006
 // Idle Pips can duck beneath a nearby awning. Stay within sight and
 // leave explicit jobs, interactions and dock appointments alone.
 if(!inside&&(wet>.58||profile.flying&&wind>.68)&&(idle&&!docked||intent.kind==='explore')){
  let dist=3.7
  for(const v of ctx.targets||[]){
   if(v.kind!=='shelter')continue
   const r=hypot(v.x-u.x,v.z-u.z)
   if(r<dist){x=v.x;z=v.z;dist=r;note='Taking cover'}
  }
 }
 if(profile.flying){
  const settled=idle&&hypot(x-loc.x,z-loc.z)<.48
  const bob=.065*sin(t*2.63+profile.id)
  height=intent.height??(settled?.32:1.42+bob)
  if(inside){
   height=min(height,1.02+bob*.4)
   if(settled)note='Perched indoors'
  }else if(wind>.68||wet>.58){
   const gusts=wind>.68
   height=min(height,(gusts?.66:.92)+bob*.38)
   speed*=gusts?.77:.93
   if(!settled&&!note)note=gusts?'Staying low in gusts':'Flying low in rain'
   // Stay in the lee of the walker, away from exposed pavement.
   if(following&&gusts){
    x=u.x+(x-u.x)*.76
    z=u.z+(z-u.z)*.76
   }
  }
  height=max(.28,height)
 }else{
  if(!inside&&snow){
   speed*=built(1)?.78:.58
   note='Careful on snow'
  }else if(!inside&&wet>.58&&following){
   speed*=.91
   note='Rolling close in rain'
   x=u.x+(x-u.x)*.82
   z=u.z+(z-u.z)*.82
  }
  if(u.steps&&following){
   if(built(3))note='Using the step-free entrance'
   else{
    // Wait at the door instead of climbing stairs behind a resident.
    x=u.x+1.15*sin(u.a)
    z=u.z+1.15*cos(u.a)
    note='Waiting by the steps'
   }
  }
  if((task==='bus'||task==='train'||task==='boat')&&built(4))note='Taking the boarding ramp'
  if(!inside&&Math.abs(u.x)<1&&built(0)&&following&&!u.steps){
   speed*=1.12
   note='Taking the curb ramp'
  }
 }
 // Measure the local beach elevation at the current pose, not at a
 // destination several metres down the strand. Upstairs rooms stay level.
 const floor=u.y+(inside||u.y>1?0:ctx.floor?.(loc.x,loc.z)??0)
 return steer(ctx,u,{x,z,y:floor+height,speed,note})
}

// Local and observation cars have different seat layouts, both in car
// coordinates. Leave the centre aisle and the driver's view unobstructed.
export function trainCompanions(actors,push,t,x,z,spin,regional){
 const {friends}=actors.fleet
 const put=(mesh,side,y,along,a)=>push(mesh,x+cos(spin)*side+sin(spin)*along,y,z-sin(spin)*side+cos(spin)*along,spin+a)
 const turn=.16*sin(t*.84)
 if(regional){
  put(actors.seated,-1.1,8.56,-2.5,0)
  put(friends[0],-1.09,8.04,-1.21,turn)
  put(friends[3],1.2,9.16+.033*sin(t*2),-1.74,PI/2+turn)
 }else{
  put(actors.seated,-1.31,8.47,-4,PI/2)
  put(friends[0],-.73,8.001,-3.08,PI/2+turn)
  put(friends[3],1.17,9.15+.033*sin(t*2),-1,PI/2+turn)
 }
}

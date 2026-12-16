import {walkBody,walkLegs} from './streetlife.js'
const {sin,cos,PI,min,max,floor,round}=Math
const clamp=v=>max(0,min(1,v))

// A fingertip follows these outlines in the mist. Coordinates in window metres.
const drawings=[
 [[0,-.17],[-.19,.02],[-.19,.1],[-.14,.16],[-.07,.16],[0,.1],[.07,.16],[.14,.16],[.19,.1],[.19,.02],[0,-.17]],
 [[-.22,-.12],[-.05,.18],[.12,-.12],[.22,-.12],[.1,.1],[.04,.01],[-.02,.06],[-.05,.02],[-.1,.08]],
 [[-.18,.05],[-.18,.18],[-.08,.1],[.08,.1],[.18,.18],[.18,-.05],[.1,-.14],[0,-.16],[-.1,-.14],[-.18,-.05],[-.18,.05],null,[-.09,.01],[-.09,-.02],null,[.09,.01],[.09,-.02],null,[-.03,-.06],[0,-.08],[.03,-.06]],
 [[-.19,.06],[-.14,.12],[.14,.12],[.19,.06],[.19,-.06],[.14,-.12],[-.14,-.12],[-.19,-.06],[-.19,.06],null,[-.07,.03],[-.07,-.03],null,[.07,.03],[.07,-.03],null,[0,.12],[.06,.19],[.1,.19]]
]
export function busLifeKit({box,ball,quad,end,stampMesh}){
 const part=()=>end(0,0,0,0,false)
 box(0,0,0,.026,.602,.782,0xd2e7ed,4)
 for(const k of [-1,1]){
  box(0,0,.41*k,.024,.605,.051,0xbacfd4,4)
  box(0,.314*k,0,.024,.041,.784,0xbacfd4,4)
 }
 for(const j of [-3,-1,0,2,3])box(0,-.31,.108*j,.031,.042+.01*j,.019,0x759397,9)
 const mist=part()
 // Mirror the free sleeve so the child draws with the right hand.
 stampMesh('freeHand',{coat:0xedac36,skin:0xcf9066},-.742,.75,.735)
 ball(0,1.21,-.025,.206,.152,.22,0x245462)
 ball(0,1.287,-.042,.066,.068,.062,0x245462)
 ball(0,.875,-.154,.264,.376,.17,0x245462)
 box(0,.838,-.226,.175,.025,.018,0xeee2cb)
 const child=part()
 const traces=drawings.map(path=>{
  const strokes=[]
  for(let i=1;i<path.length;i++){
   if(!path[i]||!path[i-1])continue
   const [a,b]=path[i-1],[u,v]=path[i]
   const n=.013/Math.hypot(u-a,v-b),dy=n*(u-a),dz=n*(b-v)
   const pt=(z,y,k)=>[0,y+k*dy,z+k*dz]
   quad(pt(a,b,1),pt(u,v,1),pt(u,v,-1),pt(a,b,-1),0x205061,9)
   const mesh=part()
   // Reach from the right shoulder to the moving fingertip.
   const elbow=[.17,-.22+v*.4,(u-.34)/2]
   const joints=[[.29,-.15,-.34],elbow,[.071,v,u]]
   const point=(j,k)=>{
    const [x,y,z]=joints[k],r=[.064,.053,.038][k]
    return [x+r*cos(j*PI/4),y+r*sin(j*PI/4),z-r*cos(j*PI/4)]
   }
   for(let k=0;k<2;k++)for(let j=0;j<8;j++)
    quad(point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),0xedac36,0,0,1,1,.85+.1*sin(j))
   strokes.push({mesh,arm:part(),u,v})
  }
  return strokes
 })
 // A small mitten and the cuff at the child's wrist, visible on both sides.
 ball(0,0,0,.076,.085,.069,0xe6a566,9)
 box(.045,-.044,0,.095,.082,.085,0xe89728,9)
 const hand=part()
 box(0,0,0,.09,2.19,1.16,0x1a2b32,9)
 box(0,-.88,0,.11,.052,1.16,0xe6b544,9)
 return {mist,traces,hand,child,open:part()}
}

export function busLife(actors,push,b,onboard,slot,seconds,wet,minute){
 const {x,z,angle:a,runner}=b,c=cos(a),s=sin(a)
 const put=(mesh,u,h,v,turn=0)=>push(mesh,x+c*u+s*v,.088+h,z+c*v-s*u,a+turn)
 const kit=actors.busLife
 if(onboard){
  const driver=actors.people[13]
  put(actors.work.chairLegs,.73,.49,3.49)
  put(driver.smock,.73,.19,3.49)
  put(driver.work.face,.73,.19,3.49,runner==null?0:-.84*clamp(min(runner,3.55-runner)*2))
  put(driver.work.gestures[0],.73,.19,3.49)
  put(driver.work.arms[1],.73,.19,3.49)
 }
 if(wet>.1&&minute>=390&&minute<1260){
  const clock=((seconds+slot*6)%56+56)%56,trace=kit.traces[floor(clock/14)%4]
  const elapsed=clock%14,count=min(trace.length,floor(elapsed*trace.length/6)+1)
  const panel=onboard?-1.18:-1.326
  put(kit.mist,panel,2.14,2.27)
  const glass=panel+(onboard?.021:-.021)
  for(let i=0;i<count;i++)put(trace[i].mesh,glass,2.14,2.27)
  if(onboard){
   const kid=actors.residents.kids[0]
   put(elapsed<6.6?kit.child:kid.body,-.87,1.01,1.76,-PI/2)
   for(const side of [-1,1])put(kid.leg,-.87,1.01,1.76+side*.086,-PI/2)
  }
  if(elapsed<6.6){
   const {arm,u,v}=trace[count-1]
   if(onboard)put(arm,glass,2.14,2.27)
   put(kit.hand,glass+(onboard?.048:-.039),2.14+v,2.27+u)
  }
 }
 if(runner==null)return
 if(!onboard)put(kit.open,-1.4,1.57,3.61)
 const p=actors.people[8],phase=runner*10
 const approach=clamp(runner/2.12),cross=clamp((runner-1.84)/.62)
 const step=clamp((runner-3.04)/.38),u=-3.94+2.16*cross+1.41*step
 const v=3.61+6.35*(1-approach),heading=PI-cross*PI/2
 const h=.42*step
 if(step>=1)return
 if(runner>=2.46&&runner<3.04){
  put(p.smock,u,h,v,heading)
  put(p.work.face,u,h,v,heading)
  put(actors.everyday.wave[round((runner-2.46)/.58*8)],u,h,v,heading)
  walkLegs(p,true,put,u,h,v,heading,phase,false)
 }else{
  walkBody(p,true,put,u,h+.044*Math.abs(sin(phase)),v,heading)
  walkLegs(p,true,put,u,h,v,heading,phase)
 }
}

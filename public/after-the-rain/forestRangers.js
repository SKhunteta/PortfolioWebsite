// One circuit per trailhead. Coordinates are metres on the forest survey.
// The smaller Mill River loop stays inside the existing trailhead setback.
import {correction} from './robotMotion.js'
const {sin,cos,PI,hypot,min,max,floor}=Math
export const rangers=[
 {site:1,name:'Bracken',moss:true,paint:0x33766a,radius:11,first:0,nest:true,detail:'Moss hangs from Bracken’s shoulders. A wren has built a nest between the rails of Bracken’s pack.'},
 {site:5,name:'Sedge',paint:0xca873b,radius:10,first:1,nest:false,detail:'Look for the ochre shell on the east side of the bog boardwalk.'},
 {site:0,name:'Rowan',paint:0xa45239,radius:6,first:2,nest:true,detail:'A russet ranger checks a fawn just off the old logging road.'}
]
export const duties=[
 ['Sampling soil','A narrow corer takes a plug of soil and retracts into the instrument housing.'],
 ['Pulling invasive balsam','The gripper lifts the flowering stems out of the ground, roots and all.'],
 ['Checking a hurt fawn','The ranger lowers its head beside the fawn and checks its wrapped leg.']
]
export const pace=1.32,rest=7
const turn=2*PI/3
export const period=r=>3*rest+2*PI*r.radius/pace
const unit=x=>max(0,min(1,x))
export const ease=x=>{const t=unit(x);return t*t*(3-2*t)}
export function pointOnTrail(r,site,a){
 return {x:site.x+3+r.radius*(1-cos(a)),z:site.z+5+r.radius*sin(a),a}
}
export function patrol(r,site,t){
 const lap=period(r),span=lap/3,clock=t+span-rest-4
 const section=floor(clock/span),at=clock-section*span
 const walk=span-rest
 const elapsed=at-walk
 const task=(r.first+section)%3
 const idle=elapsed>=0
 // Ease both ends of each walk. Integrate velocity to keep feet planted.
 const ramp=.65
 const u=min(at,walk)
 const metres=r.radius*turn
 const covered=metres*(u<ramp?u*u/(2*ramp):u>walk-ramp?walk-ramp-(walk-u)**2/(2*ramp):u-ramp/2)/(walk-ramp)
 const a=(section-1)*turn+covered/r.radius
 const action=idle?ease(elapsed/1.5)*ease((rest-elapsed)/1.6):0
 const cycle=floor(section/3)
 let label=idle?duties[task][0]:'On patrol'
 if(idle&&cycle&&task===1)label='Checking for regrowth'
 if(idle&&cycle&&task===2)label='Rechecking the fawn'
 return {...pointOnTrail(r,site,a),r,site,task,cycle,label,elapsed,idle,action,lift:correction(t,r.site*.7),
  distance:section*metres+covered,progress:unit(elapsed/rest),
  stride:min(1,u/ramp,(walk-u)/ramp)}
}
export function nearbyRanger(sites,p,t){
 for(const r of rangers){
  const site=sites[r.site]
  if(Math.abs(site.x-p.x)>85||Math.abs(site.z-p.z)>85)continue
  const q=patrol(r,site,t)
  if(hypot(p.x-q.x,p.z-q.z)<52)return q
 }
 return null
}
export function onCircuit(site,x,z){
 const r=rangers.find(a=>a.site===site.r)
 return !!r&&Math.abs(hypot(x-site.x-3-r.radius,z-site.z-5)-r.radius)<3.9
}
export function cameraFor(q,angle,tilt,portrait){
 // Swing towards the front at the wildlife stop so the fawn and ranger
 // appear side by side. Ease in before the ranger comes to a standstill.
 const care=q.task===2?ease((q.elapsed+3)/3)*ease((rest-q.elapsed)/2):0
 const d=(portrait?5.65:4.1)+care*(portrait?1.22:.63)
 const a=q.a+angle-.58*care
 const x=q.x+d*sin(a),z=q.z+d*cos(a)
 // Aim slightly ahead so the animal or tool stays in frame.
 const lead=.24*q.action+.60*care,side=.98*care
 const dx=lead*sin(q.a)+side*cos(q.a),dz=lead*cos(q.a)-side*sin(q.a)
 return {x,z,yaw:Math.atan2(q.x+dx-x,z-q.z-dz),pitch:tilt}
}
export function observeDuty(f,q){
 if(!q.idle||q.progress<.52||q.progress>.94||q.cycle&&q.task===1)return false
 const bit=1<<(rangers.indexOf(q.r)*3+q.task)
 if(f.rangerNotes&bit)return false
 f.rangerNotes|=bit
 return true
}
export function rangerPanel(f,sites,btn){
 let count=0
 const cards=rangers.map((r,i)=>{
  const entries=duties.map(([name,note],j)=>{
   if(!(f.rangerNotes&(1<<(i*3+j))))return ''
   count++
   return '<p><b>'+name+'</b> · '+note+'</p>'
  }).join('')
  return '<div class="lwcard"><small>'+sites[r.site].name+'</small><h3>'+r.name+'</h3><p>'+r.detail+'</p>'+
   btn('patrol'+i,'Follow '+r.name,i===0?'primary':'action')+entries+'</div>'
 }).join('')
 return '<p>Stay near a ranger at each stop to save field notes. '+count+' / 9 observations.</p>'+cards
}

// A scaled silhouette for the survey view on devices without WebGL 2.
export function paintPatrol(g,q,p,yaw,horizon,camera,height){
 const dx=q.x-p.x,dz=q.z-p.z,d=dx*sin(yaw)-dz*cos(yaw)
 if(d<.5)return
 const scale=260/d
 g.save()
 g.translate(240+scale*(dx*cos(yaw)+dz*sin(yaw)),horizon+scale*(camera-height(q.x,q.z)))
 g.scale(scale,scale)
 const color='#'+q.r.paint.toString(16)
 const h=1.35-q.action*.28+q.lift
 g.lineWidth=.14;g.strokeStyle='#253737'
 for(const side of [-1,1])for(const leg of [-1,1]){
  const x=side*.52+leg*.18,swing=q.stride*sin(q.distance*4.76)*side*leg
  g.beginPath();g.moveTo(x,-h);g.lineTo(x+side*.16,-.62);g.lineTo(x+.16*swing,-.05-.2*max(0,swing));g.stroke()
 }
 g.fillStyle=color;g.fillRect(-.83,-h-.35,1.66,.63)
 if(q.r.moss)for(const k of [-1,1]){
  g.fillStyle='#7d993f';g.fillRect(.62*k-.2,-h-.43,.4,.18)
  g.fillStyle='#b6c957';g.fillRect(.71*k-.055,-h-.39,.11,.28)
 }
 g.fillStyle='#e3d5ad';g.fillRect(-.45,-h-.59,.9,.57)
 g.fillStyle='#162c30';g.fillRect(-.38,-h-.48,.76,.36)
 g.fillStyle='#91ffdc'
 for(const side of [-1,1])g.fillRect(side*.17-.043,-h-.37,.086,.135)
 if(q.r.nest){g.fillStyle='#966633';g.fillRect(-.35,-h-.7,.7,.15);g.fillRect(-.16,-h-.89,.31,.23)}
 if(q.idle){
  if(q.task===2){
   g.fillStyle='#b27b4c';g.fillRect(.81,-.65,.84,.45);g.fillRect(.85,-.9,.32,.3)
   for(const k of [.93,1.48])g.fillRect(k,-.31,.08,.32)
  }else{
   g.fillStyle='#edaa43';g.fillRect(-.051,-h,.102,q.action*h)
   if(q.task===1&&!q.cycle&&q.elapsed<5.65){
    g.fillStyle='#bf528a';g.fillRect(-.19,-.45-.48*ease((q.elapsed-3.5)/2.15),.38,.32)
   }
  }
 }
 g.restore()
}

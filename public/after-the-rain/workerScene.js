import {wearHood} from './streetlife.js'
const {cos,sin,PI,max,min,round}=Math
const ink=0x253441,paper=0xffedcd
// Fold the forearm toward the mouth, keeping the wrist on the same arc
// for the sleeve, hand, lunch and cigarette. Coordinates relative to shoulder.
function wrist(frame){
 const angle=.14+frame*.173
 return [ .205-.018*frame,1.06+.04*frame/9+.36*sin(angle),.19+.24*cos(angle)]
}
// Pivot the glass around the hand as the rim reaches the mouth. All poses
// share their wrist coordinates with the sleeves in the worker kit.
export const steps=14
export function drinkPose(i){
 const u=i/steps
 if(i<0)return [.17+.15*u,1.19-.164*u,.392-.18*u,0] // a toast
 return [.17-.145*u,1.19+.236*u,.392-.156*u+.047*sin(PI*u),.79*min(1,max(0,3*u-2))]
}
export function workerKit(actors,{walker,box,quad,tri,wall,end}){
 const mesh=()=>end(0,0,0,0,false)
 const [vertices,faces]=walker
 // Retain the resident's own coat, face and hair. Replace the umbrella
 // sleeves with articulated arms and the walk cycle with seated legs.
 const torso=faces.slice(0,faces.findIndex(f=>f[3]!=='coat'))
 const head=faces.filter(f=>f[3]!== 'coat'&&vertices[f[0]][1]>=1.33)
 function limb(x,y,z,X,Y,Z,r,c){
  const a=Math.atan2(Z-z,Y-y)
  function ring(i,b){
   const t=i*PI/3,u=r*cos(t),v=r*sin(t)
   return [(b?X:x)+u,(b?Y:y)-v*sin(a),(b?Z:z)+v*cos(a)]
  }
  for(let i=0;i<6;i++)quad(ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1),c,9,0,1,1,.78+.16*sin(i))
 }
 const skinMeshes=new Map()
 for(const p of [...actors.people,...actors.regulars]){
  const {skin,coat}=p
  for(const [a,b,c,,l] of torso)tri(vertices[a],vertices[b],vertices[c],coat,9,0,l)
  for(const k of [-1,1])limb(k*.19,1.325,0,k*.24,1.04,.128,.088,coat)
  p.smock=mesh()
  if(!skinMeshes.has(skin)){
   for(const [a,b,c,col,l] of head)tri(vertices[a],vertices[b],vertices[c],col==='skin'?skin:col,9,0,l*.82)
   box(0,1.475,.142,.056,.008,.008,0x633a32,9)
   const face=mesh(),arms=[]
   for(let i=-1;i<10;i++){
    const [x,y,z]=wrist(max(0,i)),k=i<0?-1:1
    limb(k*.24,1.035,.11,k*x,y,z,.064,ink)
    box(k*x,y,z,.089,.085,.107,skin,9)
    arms.push(mesh())
   }
   const sips=[],gestures=[]
   for(let i=-steps;i<=steps;i++){
    const [x,y,z]=drinkPose(i)
    limb(.24,1.035,.11,x+.057,y,z,.06,ink)
    box(x+.057,y,z,.08,.085,.1,skin,9)
    sips.push(mesh())
   }
   for(let i=0;i<=8;i++){
    const h=i/8,x=-.21-.13*h,y=1.126+.25*h,z=.411-.127*h
    limb(-.24,1.035,.11,x,y,z,.06,ink)
    box(x,y,z,.071,.092,.115,skin,9)
    gestures.push(mesh())
   }
   skinMeshes.set(skin,{face,arms,sips,gestures})
  }
  p.work=skinMeshes.get(skin)
 }
 for(const k of [-1,1]){
  box(k*.116,.5,.16,.18,.18,.48,ink)
  box(k*.116,.27,.36,.17,.46,.17,ink)
  box(k*.116,.069,.42,.18,.133,.3,0x151f27)
 }
 const seated=mesh()
 // Lower dining chairs have a shorter seat pan than the office benches.
 for(const k of [-1,1]){
  box(k*.11,.447,.12,.17,.16,.42,ink)
  box(k*.11,.254,.276,.153,.42,.15,ink)
  box(k*.11,.067,.34,.16,.13,.27,0x151f27)
 }
 const chairLegs=mesh()
 box(0,1.47,.148,.051,.026,.008,0x4a2926,9)
 for(const k of [-1,1])box(k*.031,1.478,.139,.016,.012,.009,0x4a2926,9)
 const smile=mesh()
 box(0,0,.062,.02,.02,.135,paper,9)
 box(0,0,.137,.023,.023,.019,0xff6835,1)
 const smoke=mesh()
 wall(0,0,0,.059,.073,0xc7cfcf,4)
 const wisp=mesh()
 for(const k of [-1,1])box(0,k*.034,0,.16,.045,.12,0xc88844,9)
 box(0,0,0,.17,.031,.13,0x679044,9)
 const lunch=mesh()
 box(0,0,0,.58,.03,.38,0x455b5e)
 for(let j=-1;j<=1;j++){box(j*.18,.095,0,.13,.17,.13,paper,9);box(j*.18,.19,0,.14,.022,.14,ink)}
 const serve=mesh()
 box(0,0,0,.47,.33,.35,0xc49052)
 box(0,.005,0,.082,.34,.36,0xefd6a7)
 box(.12,.03,.178,.13,.091,.012,paper)
 const pack=mesh()
 box(0,0,0,.24,.28,.16,0xe6b247)
 box(0,0,.083,.21,.12,.01,paper)
 const scan=mesh()
 box(0,0,0,.52,.36,.25,0x286070)
 for(const k of [-1,1])box(k*.18,-.18,0,.065,.072,.085,ink)
 box(0,.21,0,.16,.068,.06,ink)
 box(.1,.02,.13,.09,.14,.018,paper)
 const bags=mesh()
 box(0,0,0,.44,.04,.35,0x704636)
 box(0,.027,0,.39,.02,.29,paper,9)
 for(let i=-2;i<=2;i++)box(0,.04,i*.04,.26,.008,.009,ink)
 const notes=mesh()
 box(0,.06,0,.042,.24,.042,0xcc6329,9)
 box(0,.222,0,.12,.086,.078,0x9bafaf,9)
 const repair=mesh()
 box(0,0,0,.015,.015,.19,0xe38332)
 const pencil=mesh()
 // Glass must render after the occupants in both depth-buffered renderers.
 const panes=new Map()
 // Port Ellis uses 7.6 m. Alderton permits every integer from 8 to 18 m, including split lots.
 for(const w of [7.6,8,9,10,11,12,13,14,15,16,17,18]){
  for(const key of ['wide','shop','floor']){
   if(key==='floor')wall(0,1.72,0,w,2.49,0x91b1ba,4)
   else for(const k of [-1,1]){
    const gap=key==='wide'?w/6:w/18
    wall(k*(w/2+gap)/2,1.82,0,w/2-gap,2.82,0x91b1ba,4)
   }
   panes.set(key+w,mesh())
  }
 }
 return {seated,chairLegs,smile,smoke,lunch,wisp,serve,pack,scan,bags,notes,repair,pencil,panes}
}

export function working(actors,m,p,q,task,time,push,inside=!!(q.desk||q.counter)){
 const g=actors.work,{x,z,a,desk}=q,y=q.y??.075,t=time+p.id%71
 const put=(obj,u,h,v,turn=0)=>push(obj,x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a),a+turn)
 const look=max(0,sin(t*.72)-.56),bob=.016*sin(t*3),base=desk||q.mobile?-.28:0
 if(q.mobile)put(g.chairLegs,0,0,0)
 else if(desk)put(g.seated,0,0,0)
 else for(const k of [-1,1])put(m.leg,k*.123,0,0,k*.11)
 const bite=task==='smoke'||task==='lunch'
 const frame=bite?round(9*min(1,max(0,1.75*sin(t*(task==='lunch'?1.2:.76))))):0
 const [u,h,v]=wrist(frame)
 const tap=desk?.019*sin(t*14):.045*sin(t*4)
 const reach=desk?.043*cos(t*5):.064*sin(t*3)
 put(m.smock,0,base+bob,0)
 put(m.work.face,0,base+bob,.02+.028*sin(t*1.7),look*1.47)
 wearHood(m,inside,put,base+bob,look*1.47)
 put(m.work.arms[0],0,base-tap,0,reach)
 put(m.work.arms[frame+1],0,base+tap*(bite?0:1),0,-reach*(bite?0:1))
 if(desk||task==='music'||task==='travel')return
 if(bite){
  put(g[task],u,h+base,v)
  if(task==='smoke')for(let i=0;i<3;i++){
   const f=(t*.73+i/3)%1
   put(g.wisp,u+.11*f+.038*sin(t*3+i),h+base+.53*f,v+.14+.063*f)
  }
 }else if(task==='serve')put(g.serve,0,1.145+bob,.45,.17*sin(t*2))
 else if(task==='scan')put(g.scan,.24*sin(t*3),1.16+bob,.47)
 else if(task==='bags')put(g.bags,0,1.09+.085*sin(t*2),.5+.08*cos(t*2))
 else if(task==='pack')put(g.pack,0,1.16+bob,.42+.08*sin(t*2))
 else{
  put(task==='books'?actors.book:g.notes,-.082,1.156+bob,.45)
  put(task==='repair'?g.repair:g.pencil,.14+reach,1.19+tap,.41,reach*6)
 }
}

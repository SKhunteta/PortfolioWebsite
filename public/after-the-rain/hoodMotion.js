// A walker approaches with the left hand free. The right hand stays on
// its original grip throughout, even when carrying a book or takeaway cup.
const {sin,cos,PI,hypot,sqrt,max}=Math
const blend=(a,b,u)=>a+(b-a)*u
const smooth=u=>u*u*(3-2*u)
export const keepsHood=i=>i%6===1

// Blender emits the coat torso first, followed by the collar, head, sleeves
// and hands. Separate only the left sleeve and hand, once per loaded kit.
export function splitSleeve([points,faces]){
 const body=[],sleeve=[]
 let torso=true
 for(const face of faces){
  const [i,,,color]=face,[x,y]=points[i]
  if(color!=='coat')torso=false
  const arm=!torso&&x<0&&(color==='coat'||color==='skin'&&y<1)
  ;(arm?sleeve:body).push(face)
 }
 return {freeHand:[points,body],leftSleeve:[points,sleeve]}
}

// Ring centres and radii of the fabric folded over the shoulders. The
// same rings form the raised hood. Pull the rim clear of the hair before
// letting the crown settle down the back.
const folded=[
 [-.232,1.29,0,0],[-.231,1.29,.091,.059],[-.204,1.3,.156,.086],
 [-.17,1.307,.184,.107],[-.122,1.327,.19,.088],
 [-.084,1.353,.198,.069],[-.042,1.37,.186,.054],[-.055,1.368,.174,.039]
]
export function foldPoint(index,angle,x,y,z,u){
 const [back,h,w,r]=folded[index],top=max(0,sin(angle))
 // The opening sweeps back first. The seam at the nape moves last.
 const sweep=sin(PI*u)*index/7
 return [blend(x,w*cos(angle),u),
  blend(y,h+r*sin(angle),u)+sweep*(.055+.127*top),
  blend(z,back,u)-sweep*(.115+.078*top)]
}

// Cubic paths through the reach, grip, pull, release and relaxed stride.
// Units are local metres, in the same +Z frame as the rain shell.
function arc(a,b,c,d,u){
 const v=1-u
 return a.map((n,i)=>v*v*v*n+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i])
}
const rest=[-.24,.755,.04],grip=[-.148,1.577,.118],release=[-.204,1.411,-.073]
export function pullPose(frame){
 let hand,fold
 if(frame<11){
  hand=arc(rest,[-.28,.82,.455],[-.27,1.56,.37],grip,smooth(frame/11))
  fold=0
 }else if(frame<24){
  const u=smooth((frame-11)/13)
  hand=arc(grip,[-.197,1.651,-.016],[-.213,1.51,-.229],release,u)
  fold=u
 }else{
  hand=arc(release,[-.37,1.4,.16],[-.36,.955,.33],rest,smooth((frame-24)/12))
  fold=1
 }
 // Solve two fixed-length arm segments, bending the elbow outwards.
 const shoulder=[-.21,1.326,0]
 const delta=hand.map((v,i)=>v-shoulder[i]),length=hypot(...delta)
 const axis=delta.map(v=>v/length)
 const pole=[-1,-.6,-.53],dot=axis.reduce((sum,v,i)=>sum+v*pole[i],0)
 const normal=pole.map((v,i)=>v-axis[i]*dot)
 const reach=sqrt(max(0,.29**2-(length/2)**2))/hypot(...normal)
 const elbow=shoulder.map((v,i)=>v+delta[i]/2+reach*normal[i])
 return {shoulder,elbow,hand,fold}
}

// Taper the sleeve along the arm. The elbow ring is shared by both halves.
function sleeve({shoulder,elbow,hand},coat,tri){
 // Keep a common axis normal to the bend, even when the elbow passes
 // shoulder height. Independent rings can twist through the forearm.
 const direction=(a,b)=>{
  const v=b.map((n,i)=>n-a[i]),length=hypot(...v)
  return v.map(n=>n/length)
 }
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const normal=direction([0,0,0],cross(direction(shoulder,elbow),direction(elbow,hand)))
 const ring=(p,a,b,r)=>{
  const tangent=cross(direction(a,b),normal)
  return Array.from({length:8},(_,i)=>{
   const u=r*cos(i*PI/4),v=r*sin(i*PI/4)
   return p.map((n,j)=>n+u*normal[j]+v*tangent[j])
  })
 }
 const rings=[ring(shoulder,shoulder,elbow,.079),ring(elbow,shoulder,hand,.077),ring(hand,elbow,hand,.052)]
 for(let j=1;j<rings.length;j++)for(let i=0;i<8;i++){
  const k=(i+1)%8,a=rings[j-1],b=rings[j],shade=.83+.12*cos(i*PI/4)
  if(j===1)tri([-.17,1.37,0],a[k],a[i],coat,0,0,shade)
  tri(a[i],a[k],b[i],coat,0,0,shade)
  tri(b[i],a[k],b[k],coat,0,0,shade)
 }
}

export function makePull(coat,panels,{tri,end}){
 const part=()=>end(0,0,0,0,false)
 return Array.from({length:37},(_,frame)=>{
  if(!frame||frame===36)return null
  const pose=pullPose(frame)
  sleeve(pose,coat,tri)
  const arm=part()
  let fabric
  if(pose.fold>0&&pose.fold<1){
   panels(pose.fold)
   fabric=part()
  }
  return {arm,fabric,hand:pose.hand,fold:pose.fold}
 })
}

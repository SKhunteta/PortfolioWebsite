// Forest coordinates are metres. Only short pieces near a streamed tile or
// a camera need to be tested, even on the longest regional alignments.
import {surveyForest,key,inside} from './longwater.js'
const {floor,ceil,min,max,hypot,abs}=Math
// Width of the right of way in metres, cost per km in thousands, travel speed.
export const facilities={
 trail:['Hiking trail',3,5,5],cycle:['Bike path',5,12,18],single:['Single track',10,42,90],
 power:['Transmission line',15,22,0],road:['Two-lane road',18,26,65],double:['Double track',22,67,110],
 highway:['Four-lane highway',36,54,100],exit:['Interchange',94,140,55],
 estate:['Subdivision',264.58,510,0],airstrip:['Airfield',180,510,0]
}
export const methods={
 select:['Selective harvest',.36,16,19],clear:['Clear-cut',1,9,8],
 thin:['Thin the stand',.19,10,13],salvage:['Salvage windthrow',.08,5,6]
}
export const alignments=['Direct','Logged valley','Tunnel','Viaduct','Existing corridor']
export const isCut=w=>Object.hasOwn(methods,w.type)
export const labelOf=w=>w.name||(facilities[w.type]||methods[w.type])[0]
export const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z)
export const point=p=>({x:p.x,z:p.z})
export const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
export const lineLength=ps=>ps.slice(1).reduce((n,p,i)=>n+dist(ps[i],p),0)
export function boundsOK(a,b,r,need=2){
 const {zone}=surveyForest()
 // Test every land-use cell touched by the swept box, including corners.
 for(const x of [min(a.x,b.x)-r,max(a.x,b.x)+r])for(const z of [min(a.z,b.z)-r,max(a.z,b.z)+r])
  if(!inside(x,z)||zone[key(x,z)]<need)return false
 return true
}
// The surveyed corridor stops 90 m from either town to keep clear of
// buildings. Bend the last stretch into one of the two ends of Main Street,
// clearing the houses even when the trunk road approaches from due east.
// Regional gates have no houses, so their approach goes straight to the gate.
function approach(site,outer,gate){
 if(gate)return [site]
 const sign=outer.z<site.z?-1:1
 const end={x:site.x,z:site.z+sign*23}
 if(abs(outer.x-site.x)<1)return [end]
 const bend={x:site.x,z:site.z+sign*44}
 const path=[]
 for(let i=0;i<8;i++){
  const t=i/8
  path.push(lerp(lerp(end,bend,t),lerp(bend,outer,t),t))
 }
 return path
}
// Keep the original surveyed points in saves. Approaches are reconstructed
// from validated settlement links, including roads built before this fix.
const streetPaths=new WeakMap()
export function workPath(w){
 if(!w.access)return w.points
 if(!streetPaths.has(w)){
  const {from,to,gate}=w.access
  streetPaths.set(w,[...approach(from,w.points[0],gate),...w.points,...approach(to,w.points.at(-1),false).reverse()])
 }
 return streetPaths.get(w)
}
// Narrow the 12.96 m road to meet the village's 5 m lane at right angles.
const taper=(site,v)=>5+(facilities.road[1]*.72-5)*min(1,max(0,(dist(site,v)-35)/55))
const paths=new WeakMap()
export function pieces(w){
 if(paths.has(w))return paths.get(w)
 const ps=workPath(w),out=[],{height}=surveyForest()
 if(ps.length===1){
  const a=ps[0]
  out.push({a,b:a,m:a,length:0,r:32,w,y:height(a.x,a.z)})
 }else{
  const total=lineLength(ps),first=ps.indexOf(w.points[0]),last=first+w.points.length-1
  let offset=0
  for(let i=1;i<ps.length;i++){
   const p=ps[i-1],q=ps[i],d=dist(p,q),n=ceil(d/48)
   const site=i<=first?w.access.from:i>last?w.access.to:null
   for(let j=0;j<n;j++){
    const a=lerp(p,q,j/n),b=lerp(p,q,(j+1)/n),m=lerp(a,b,.5)
    const y=height(m.x,m.z),width=facilities[w.type][1]
    const widthA=site?taper(site,a):0,widthB=site?taper(site,b):0
    const r=site?max(widthA,widthB)/2+1.5:width*(w.style===4?.29:w.style===3?.22:.5)
    const t=(offset+(j+.5)*d/n)/total
    const below=w.style===2&&t>.06&&t<.94
    const bore=below||!boundsOK(a,b,(site?r:width/2)+1)||y<2||y>1060||
     abs(height(a.x,a.z)-height(b.x,b.z))>d/n*.43
    const seg={a,b,m,r,w,y,bore,length:d/n,t}
    if(site)Object.assign(seg,{approach:true,site,widthA,widthB})
    out.push(seg)
   }
   offset+=d
  }
 }
 paths.set(w,out)
 return out
}
export function nearest(seg,x,z){
 const {a,b,length}=seg
 if(!length)return max(abs(x-a.x),abs(z-a.z))
 const t=min(1,max(0,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(length*length)))
 return hypot(a.x+(b.x-a.x)*t-x,a.z+(b.z-a.z)*t-z)
}
const indices=new WeakMap()
export function footprint(f){
 if(!f?.works?.length)return ()=>null
 const old=indices.get(f)
 if(old?.list===f.works&&old.n===f.works.length)return old.at
 const index=new Map()
 for(const w of f.works)for(const s of pieces(w)){
  if(s.bore)continue
  const h=s.length/2+s.r+2
  for(let i=floor((s.m.x-h)/256);i<=floor((s.m.x+h)/256);i++)
   for(let j=floor((s.m.z-h)/256);j<=floor((s.m.z+h)/256);j++){
    const k=i+j*1000
    if(!index.has(k))index.set(k,[])
    index.get(k).push(s)
   }
 }
 function at(x,z){
  const list=index.get(floor(x/256)+floor(z/256)*1000)
  if(!list)return null
  let saved=null
  for(let i=list.length-1;i>=0;i--){
   const s=list[i]
   if(nearest(s,x,z)>s.r)continue
   if(s.w.retired==null)return s
   saved??=s
  }
  return saved
 }
 indices.set(f,{list:f.works,n:f.works.length,at})
 return at
}
export function appearance(f,w){
 if(w.retired!=null)return 'Restoration'
 if(isCut(w))return f.day<w.due?'Harvesting':methods[w.type][0]
 return w.open?'Open':'Clearing'
}
export const workPoint=w=>{
 const list=pieces(w).filter(s=>!s.bore)
 return list[floor(list.length/2)]?.m||w.points[0]
}

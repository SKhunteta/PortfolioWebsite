import {layerFrame,layerPolygon} from './layerTransform.js'
import {drawModule} from './layerModules.js'
import {roofDetail,roofIndex} from './rooftops.js'

const story=3.18,palette=[0xf6bfaa,0xffdfa6,0xd6d8d1,0x45627b],ink=0x192e39
const {min,max,cos,sin}=Math

// Use the same exposed-edge order as the apartment window picker.
function neighbors(i){return [i+6,i%6===5?-1:i+1,i-6,i%6?i-1:-1]}
function aligned(a,b){
 return a?.kind==='rooms'&&a.angle===b.angle&&a.x===b.x&&a.z===b.z&&a.shape===b.shape
}

// Keep every corner of a planter or utility inset from its roof polygon.
// Cropping a bay on a chamfer or curve can make its usable area very small.
function roofSpace(poly,x,z,f){
 const c=cos(f.a),s=sin(f.a),w=f.w/6,d=f.d/6
 let size=.8
 for(const [i,[u,v]] of poly.entries()){
  const [a,b]=poly[(i+1)%4],dx=a-u,dz=b-v
  const reach=w*Math.abs(dz*c+dx*s)+d*Math.abs(dx*c-dz*s)
  size=min(size,2*(dx*(z-v)-dz*(x-u))/reach)
 }
 return [w*size-.1,d*size-.1]
}

function rooms(p,l,j,f,y,kit){
 const {quad,win,materials,turn,tree,box}=kit
 const {layers,trim}=p.plan,above=layers[j+1],below=layers[j-1]
 const flatAbove=aligned(above,l)&&f.scale===layerFrame(p,above).scale
 const flatBelow=aligned(below,l)&&f.scale===layerFrame(p,below).scale
 const finish=parseInt(trim.slice(1),16),roof=roofIndex(p)
 // A rising roof is external. It must never pierce the next occupied floor.
 const pitch=above?0:l.slope,top=y+story
 const rise=([x,z])=>pitch*(.5-((x-f.x)*cos(f.a)-(z-f.z)*sin(f.a))/f.w)
 let gardens=0
 for(let i=0;i<36;i++){
  const code=l.cells[i]
  if(!code)continue
  const m=(code-1)>>2,g=(code-1)&3,poly=layerPolygon(p,l,i,f)
  if(!flatAbove||!above.cells[i]){
   quad(...poly.map(q=>[q[0],top+rise(q),q[1]]),0xb7b6ad,0,materials[2],f.w/24,f.d/24)
   if(!above&&!pitch&&roof&&gardens<6&&(gardens===0||i*7%11<2)){
    const x=poly.reduce((s,v)=>s+v[0],0)/4,z=poly.reduce((s,v)=>s+v[1],0)/4
    const [w,d]=roofSpace(poly,x,z,f)
    if(w>.3&&d>(roof===4?.55:.3)){
     turn(x,z,f.a,()=>{
      if(roof>1)roofDetail(roof,0,top+.01,0,w,d,box)
      else{
       box(0,top+.21,0,w,.42,d,0xab7854)
       // tree() fans the canopy out by .24 or .41 times the height
       // on each side. Keep its widest pair of leaves over the planter.
       const type=i%3,span=type?.82:.48
       tree(0,0,min(2.6+type*.4,min(w,d)/span),type,top+.42)
      }
     })
     gardens++
    }
   }
  }
  // The underside is visible through courtyards and between hovering wings.
  // Leave a small gap where two different footprints overlap coplanarly.
  if((j||p.plan.ground)&&(!flatBelow||!below.cells[i])){
   quad(...poly.map(([x,z])=>[x,y+(j?.009:0),z]),finish,0,0,1,1,.66)
  }
  for(const [k,other] of neighbors(i).entries()){
   if(l.cells[other])continue
   const a=poly[3-k],b=poly[(6-k)%4]
   const width=Math.hypot(b[0]-a[0],b[1]-a[1])
   const shade=[1,.81,.73,.91][k]
   const left=top+rise(a),right=top+rise(b)
   // Recess the cladding and windows behind the floor edge. Keeping every
   // vertex inside the property also makes 45° tips meet cleanly.
   function pt(t,h,depth=0){
    const u=t/width,v=depth/width
    const x=a[0]+(b[0]-a[0])*u+(b[1]-a[1])*v
    const z=a[1]+(b[1]-a[1])*u-(b[0]-a[0])*v
    // Recesses beside a cut through a curved floor can cross a lot edge.
    return [max(-p.w/2,min(p.w/2,x)),h,max(-p.d/2,min(p.d/2,z))]
   }
   function strip(low,high,color,inset=0,depth=0,mat=0){
    quad(pt(inset,high,depth),pt(width-inset,high,depth),
     pt(width-inset,low,depth),pt(inset,low,depth),color,mat,0,1,1,shade)
   }
   const gap=min(.065,width*.09)
   quad(pt(0,left,.052),pt(width,right,.052),pt(width,y,.052),pt(0,y,.052),
     palette[m],0,materials[m],width/4,story/4,shade)
   // Corner posts close the small joint between neighboring recessed walls.
   for(const [x,h] of [[0,left],[width,right]]){
    quad(pt(x,h),pt(x,h,.061),pt(x,y,.061),pt(x,y),finish,0,0,1,1,shade)
   }
   const margin=max(gap,width*[.19,.115,.028,.025][g])
   const low=y+[.58,.32,.8,.18][g],high=top-[.39,.18,.54,.12][g]
   strip(low-.048,high+.055,ink,margin-gap,.038)
   quad(pt(margin,high,.022),pt(width-margin,high,.022),
    pt(width-margin,low,.022),pt(margin,low,.022),
    0xffffff,2,win[g%2],.123,.123,1,((i+5*j)%8)/8,((j+k*2)%8)/8)
   if(g===1){
    for(const x of [0,width-gap])quad(pt(x,top),pt(x+gap,top),pt(x+gap,y),pt(x,y),finish)
   }
   strip(y,y+(g===2?.36:.15),finish)
   if(g===3)strip(y+.12,y+.155,0xffcd89,0,0,1)
   if(!above){
    quad(pt(0,left),pt(width,right),pt(width,right-.18),pt(0,left-.18),finish,0,0,1,1,shade)
   }
  }
 }
}

export function drawLayers(p,kit){
 // Keep the ceiling over the original storefront when only the upper
 // floors were edited. Custom open ground plans have their own support.
 if(!p.plan.ground)kit.box(0,4.08,0,p.w,.24,p.d,parseInt(p.plan.trim.slice(1),16))
 p.plan.layers.forEach((layer,j)=>{
  const f=layerFrame(p,layer),y=4.2+j*story
  if(layer.kind==='rooms')rooms(p,layer,j,f,y,kit)
  else kit.turn(f.x,f.z,f.a,()=>drawModule({...p,w:f.w,d:f.d},layer,kit,y,story,j))
 })
}

// The same elevation field drives the printed relief, the close-up contours
// and the streamed 3D forest. Cache only bare terrain, never simulation state.
import {surveyForest,width,length,clamp,hash} from './longwater.js'
const {min,max,floor,ceil}=Math
const size=96,cache=new Map()
let base

// Interpolate once into a lookup table at one-eighth metre intervals.
const stops=[
 [-450,13,43,61],[-165,19,65,84],[-45,31,98,115],[-6,70,151,158],[-1,109,182,177],
 [0,222,206,152],[6,146,166,112],[26,76,127,92],[110,45,99,78],[310,40,86,71],
 [620,79,114,85],[870,133,150,112],[1110,150,149,128],[1330,135,146,147],
 [1510,175,200,205],[1690,211,232,228],[2300,249,249,232]
]
const precision=8,palette=new Uint8Array(3*2751*precision)
for(let i=1;i<stops.length;i++){
 const a=stops[i-1],b=stops[i]
 for(let y=a[0];y<=b[0];y+=1/precision)for(let k=0;k<3;k++){
  palette[3*(450+y)*precision+k]=a[k+1]+(b[k+1]-a[k+1])*(y-a[0])/(b[0]-a[0])
 }
}

// Smooth lighting across survey-cell edges without moving a contour line
// or changing which side of the waterline a parcel falls on.
let slopes
function slope(x,z,survey){
 if(!slopes)slopes=survey.map((_,i)=>{
  const x=i%width
  return (survey[x===width-1?i:i+1]-survey[x===0?i:i-1]+
    survey[i>=survey.length-width?i:i+width]-survey[i<width?i:i-width])/2000
 })
 const u=clamp(x*.001-.5,0,width-1.001),v=clamp(z*.001-.5,0,length-1.001)
 const k=floor(u)+floor(v)*width,i=u%1,j=v%1
 return (slopes[k]*(1-i)+slopes[k+1]*i)*(1-j)+(slopes[k+width]*(1-i)+slopes[k+width+1]*i)*j
}

function relief(left,top,w,h,step){
 const {height,h:survey}=surveyForest()
 const tile=document.createElement('canvas')
 tile.width=w;tile.height=h
 const g=tile.getContext('2d'),image=g.createImageData(w,h),rgba=image.data
 const north=new Float32Array(w)
 const interval=step>=250?500:step>=60?100:step>=15?50:step>=4?20:5
 for(let j=0;j<h;j++){
  let west
  for(let i=0;i<w;i++){
   const x=left+(i+.5)*step,z=top+(j+.5)*step
   const y=step===1000?survey[j*width+i]:height(x,z)
   const gradient=(i?y-west:0)+(j?y-north[i]:0)
   const coast=y>=0&&((i&&west<0)||(j&&north[i]<0))
   const contour=step<250&&y>0&&((i&&floor(west/interval)!==floor(y/interval))||
    (j&&floor(north[i]/interval)!==floor(y/interval)))
   north[i]=west=y
   const grain=hash(i+floor(left/step),j+floor(top/step))-.5
   const light=y>0?gradient*.28/step+slope(x,z,survey)*.77:0
   const shade=y<0?1+grain*.034:
    (1+clamp(light,-.34,y>1300?.095:.32)+grain*.1)*(contour?.84:1)
   const a=3*floor((450+clamp(y,-450,2300))*precision),k=4*(j*w+i)
   for(let c=0;c<3;c++)rgba[k+c]=palette[a+c]*shade+(coast?33:0)
   rgba[k+3]=255
  }
 }
 g.putImageData(image,0,0)
 return tile
}

// Draw an immediate survey while finer contours arrive. A one-sample gutter
// keeps slope shading and isolines continuous across tile boundaries.
function detail(g,view){
 const {x,z,scale,w,h,project,redraw}=view
 const resolution=max(.95,Math.sqrt(w*h/425000))
 const level=floor(Math.log2(scale*1000/resolution))
 if(level<1)return
 const step=1000/2**level,span=step*size
 const left=max(0,floor((x-w/(2*scale))/span)),right=ceil(min(width*1000,x+w/(2*scale))/span)
 const top=max(0,floor((z-h/(2*scale))/span)),bottom=ceil(min(length*1000,z+h/(2*scale))/span)
 let more=false,created=0
 const start=performance.now()
 for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
  const key=level+'/'+i+'/'+j
  let tile=cache.get(key)
  if(tile)cache.delete(key)
  else if(redraw&&created&&performance.now()-start>5){
   more=true
   // During zoom, fall back to a cached lower level instead of blowing
   // up one kilometre squares to the size of the screen.
   for(let n=1;n<level;n++){
    const r=2**n
    const coarse=cache.get((level-n)+'/'+floor(i/r)+'/'+floor(j/r))
    if(!coarse)continue
    const [u,v]=project(i*span,j*span),k=size/r
    g.drawImage(coarse,1+i%r*k,1+j%r*k,k,k,u,v,span*scale+.5,span*scale+.5)
    break
   }
   continue
  }else{
   tile=relief(i*span-step,j*span-step,size+2,size+2,step)
   created++
   if(cache.size>=160)cache.delete(cache.keys().next().value)
  }
  cache.set(key,tile)
  const [a,b]=project(i*span,j*span)
  g.drawImage(tile,1,1,size,size,a,b,span*scale+.5,span*scale+.5)
 }
 if(more)redraw()
}

export function drawTerrain(g,view){
 const {w,h,scale,project}=view
 if(!w||!h||!(scale>0))return
 const [a,b]=project(0,0),W=width*1000*scale,H=length*1000*scale
 g.save()
 g.fillStyle='#0c2330';g.fillRect(0,0,w,h)
 g.save();g.beginPath();g.rect(a,b,W,H);g.clip()
 g.imageSmoothingEnabled=true
 base??=relief(0,0,width,length,1000)
 g.drawImage(base,a,b,W,H)
 detail(g,view)
 g.restore()
 // The survey margin is deliberately distinct from navigable water.
 g.strokeStyle='#b7dcd329';g.lineWidth=.75
 g.strokeRect(a,b,W,H)
 const interval=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000,100000]
  .find(d=>scale*d>=105)
 if(interval){
  const step=interval*scale
  g.strokeStyle='#d3ecd21b';g.beginPath()
  for(let i=a%step;i<w;i+=step){g.moveTo(i,0);g.lineTo(i,h)}
  for(let j=b%step;j<h;j+=step){g.moveTo(0,j);g.lineTo(w,j)}
  g.stroke()
 }
 g.restore()
}

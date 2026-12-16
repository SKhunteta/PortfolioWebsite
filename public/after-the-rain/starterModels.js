// Miniatures share the game's ground and floor geometry. Keep the diagrams
// independent of the live camera, weather, WebGL and the player's proposal.
import {drawGround} from './layerGround.js'
import {drawLayers} from './layerGeometry.js'
import {blueprint} from './layerModules.js'

const {min,max,cos,sin,ceil,floor}=Math
const width=360,height=264

// Orthographic depth test so rotated wings and terraces can occlude
// one another even when the drawing kit emits their surfaces out of order.
function raster(data){
 const depth=new Float32Array(width*height).fill(-Infinity)
 return function triangle([x,y,z],[a,b,c],[i,j,k],color,shade){
  a-=x;b-=y;c-=z;i-=x;j-=y;k-=z
  const det=a*j-i*b
  if(Math.abs(det)<.00001)return
  const x0=max(0,ceil(x+min(0,a,i))),x1=min(width-1,floor(x+max(0,a,i)))
  const y0=max(0,ceil(y+min(0,b,j))),y1=min(height-1,floor(y+max(0,b,j)))
  const red=(color>>16)*shade,green=(color>>8&255)*shade,blue=(color&255)*shade
  for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){
   const q=((u-x)*j-(v-y)*i)/det,r=((v-y)*a-(u-x)*b)/det
   if(q<0||r<0||q+r>1)continue
   const d=z+q*c+r*k,n=v*width+u
   if(d<depth[n])continue
   depth[n]=d
   data[4*n]=red;data[4*n+1]=green;data[4*n+2]=blue;data[4*n+3]=255
  }
 }
}
export function drawStarter(canvas,id,site){
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const image=ctx.createImageData(width,height),triangle=raster(image.data)
 const plan=blueprint(id),p={w:site.w,d:site.d,plan}
 const h=4.2+plan.layers.length*3.18
 const lift=h<15?.46:.3,vertical=cos(lift),pitch=sin(lift)
 const angle=id==='gardens'?.36:.59
 const span=(p.w+1)*cos(angle)+(p.d+1)*sin(angle)
 const tall=(h+1)*vertical+((p.d+1)*cos(angle)+(p.w+1)*sin(angle))*pitch
 const scale=min((width-24)/span,(height-14)/tall)
 let X=0,Z=0,A=-angle
 function point([x,y,z]){
  const u=X+x*cos(A)+z*sin(A),v=Z+z*cos(A)-x*sin(A)
  return [width/2+u*scale,height/2+((h/2-y)*vertical+v*pitch)*scale,v*vertical+y*pitch]
 }
 function turn(x,z,a,draw){
  const oldX=X,oldZ=Z,oldA=A
  X+=x*cos(A)+z*sin(A);Z+=z*cos(A)-x*sin(A);A+=a
  draw()
  X=oldX;Z=oldZ;A=oldA
 }
 let pane=0
 function quad(a,b,c,d,color,kind=0){
  const u=point(a),v=point(b),w=point(c),r=point(d)
  const horizontal=a[1]===c[1]&&a[1]===d[1]
  const light=horizontal?1.12:u[0]<w[0]?.95:.69
  if(kind===2)color=(++pane*7)%13<4?0xffcc76:0x407989
  const shade=kind===1?1:light*(.86+.16*a[1]/h)
  triangle(u,v,w,color,shade);triangle(u,w,r,color,shade)
 }
 function flat(x,y,z,w,d,color){
  quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],color)
 }
 function wall(x,y,z,w,h,color,kind){
  quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],color,kind)
 }
 function box(x,y,z,w,h,d,color,kind){
  const X=w/2,Z=d/2
  flat(x,y+h/2,z,w,d,color)
  const ring=[[X,Z],[-X,Z],[-X,-Z],[X,-Z]]
  for(let i=0;i<4;i++){
   const [a,b]=ring[i],[c,e]=ring[(i+1)%4]
   quad([x+a,y+h/2,z+b],[x+c,y+h/2,z+e],[x+c,y-h/2,z+e],[x+a,y-h/2,z+b],color,kind)
  }
 }
 function tree(x,z,size,type,y){
  const shade=[0x459e77,0xafbe61,0x5eac72][type]
  box(x,y+size*.34,z,size*.08,size*.68,size*.08,0x754736)
  box(x,y+size*.59,z,size*.61,size*.51,size*.55,shade)
  box(x,y+size*.9,z,size*.39,size*.23,size*.39,shade)
 }
 const kit={turn,quad,flat,wall,box,tree,warm:0xffdc96,sign(){},win:[0,0],materials:[0,0,0,0],
  tri:(a,b,c,color)=>triangle(point(a),point(b),point(c),color,1)}
 box(0,-.37,0,p.w+.88,.78,p.d+.88,0x518481)
 drawGround(p,kit)
 drawLayers(p,kit)
 ctx.putImageData(image,0,0)
}

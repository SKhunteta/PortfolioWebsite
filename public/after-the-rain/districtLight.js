// A single 512² lighting field per active district. Two texels per metre,
// centred on the developed area. Keep open sea and route tiles outside it dark.
export const fieldSize=512
export const fieldSpan=448

// Mesh positions already include all parcel rotation, scale and setback.
// Cache emitters per static mesh, never per camera pose. Quantise so a
// lantern with many triangles casts only one pool of light.
export function sources(faces){
 const points=new Map()
 for(let n=0;n<faces.length;n+=20){
  const m=faces[n+18],tex=faces[n+19]
  if(m!==1&&m!==2&&m!==4&&!(m===9&&tex>=12))continue
  const y=faces[n+1]
  if(y<.35||y>6.2)continue
  const x=faces[n],z=faces[n+2],dx=faces[n+5]-x,dz=faces[n+7]-z
  const ex=faces[n+10]-x,ez=faces[n+12]-z
  const area=Math.abs(dx*ez-dz*ex)
  const window=m===2||m===9
  if(m===4&&area<.8)continue
  // Ignore tiny specular details and rear window faces.
  if(window&&(Math.abs(faces[n+11]-y)<.28||y>4.8))continue
  const cx=Math.round(x+(dx+ex)/3),cz=Math.round(z+(dz+ez)/3)
  if(Math.abs(cx)>fieldSpan/2||Math.abs(cz)>fieldSpan/2)continue
  const kind=m===4?2:window?1:0
  const id=(cx+256)*2048+(cz+256)*4+kind
  if(!points.has(id))points.set(id,[cx,cz,kind])
 }
 return [...points.values()]
}

// R and G carry warm and cool bounce. B is rain cover, A is occlusion.
export function lightField(groups,lamps,town,width,pixels=new Uint8Array(fieldSize**2*4)){
 pixels.fill(0)
 const s=fieldSize/fieldSpan
 function pool(x,z,w,h,r,g,b,ao){
  x=x*s+fieldSize/2;z=z*s+fieldSize/2;w*=s;h*=s
  for(let j=Math.max(0,Math.floor(z-h));j<Math.min(fieldSize,z+h);j++){
   const dy=(j+.5-z)/h
   for(let i=Math.max(0,Math.floor(x-w));i<Math.min(fieldSize,x+w);i++){
    const dx=(i+.5-x)/w,k=(j*fieldSize+i)*4,q=1-dx*dx-dy*dy
    if(q<=0)continue
    const f=255*q*q*q
    pixels[k]=Math.min(255,pixels[k]+r*f)
    pixels[k+1]=Math.min(255,pixels[k+1]+g*f)
    pixels[k+2]=Math.min(255,pixels[k+2]+b*f)
    pixels[k+3]=Math.min(255,pixels[k+3]+ao*f)
   }
  }
 }
 for(const group of groups)for(const [x,z,kind] of group){
  if(kind===2)pool(x,z,5,5,0,.024,.82,0)
  else if(kind===1)pool(x,z,4,4,.105,.013,0,.08)
  else pool(x,z,4.2,4.2,.22,.038,0,0)
 }
 for(const [x,h,z] of lamps){
  pool(x,z,h*1.32,h*1.32,.63,.018,0,0)
  pool(x,z,1.48,1.48,0,0,0,.65)
 }
 if(!town){
  for(const stop of [12,-65]){
   for(let z=stop-14;z<=stop+17;z+=3)pool(-8.42,z,5.6,6,.055,.06,1.52,0)
   for(let z=stop-14;z<=stop+17;z+=6)pool(-10.75,z,1.88,1.88,0,0,0,.78)
  }
  for(const k of [-1,1])for(let z=-94;z<48;z+=1.6){
   if(Math.abs(z-50*Math.round(z/50))>5)pool(k*width,z,1.14,3,0,0,0,.34)
  }
 }else if(town<6){
  for(let z=8;z<=16;z+=2)pool(-9.4,z,3.6,4,.072,0,.84,0)
 }
 return pixels
}

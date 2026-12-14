import {retreat,moraine} from './glacierLife.js'
// The head of the valley, seen from the canal and from the far side of
// the pass in Foxglove. One broad mesh keeps its crest and toe together
// across the renderer's distance cutoff. No geometry enters the town.
export function ice(a){
 if(a.id!==3&&a.id!==4)return
 const {tri,concrete,end}=a
 const {abs,sin,cos,min,max,floor,hypot}=Math
 const second=a.id===3,shift=retreat(a.day)
 // Keep detail stable across town growth, weather and travel.
 let seed=second?92609:841771
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 const sat=x=>min(1,max(0,x))
 const rgb=(r,g,b)=>floor(sat(r/255)*255)*65536+floor(sat(g/255)*255)*256+floor(sat(b/255)*255)
 const pt=(x,h,d)=>[second?59-x:40.5+x,h*(second?.96:1),-d-(second?38:0)]
 const rockUV=p=>[...p,p[0]/23,(p[1]+p[2]*.3)/29]
 const channels=[[-332,-16],[-294,42],[-250,62],[-197,107],[-156,83],[-123,142],[-94,106],[-74,133],[-58,160],[-41,126],[-19,114],[-4,120],[19,133],[32,122],[57,148],[67,140],[82,160],[97,125],[134,89],[172,118],[222,67],[267,53],[324,-18]]
 function crest(x){
  let j=1
  while(j<channels.length-1&&x>channels[j][0])j++
  const [l,u]=channels[j-1],[r,v]=channels[j]
  return u+(v-u)*(x-l)/(r-l)
 }
 // Aspect-dependent snow deposition. Use the actual triangle slope to
 // expose rock on steep sections and leave snow in high cols and gullies.
 function crag(p,q,r){
  const u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
  const x=r[0]-p[0],y=r[1]-p[1],z=r[2]-p[2]
  const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x,n=hypot(nx,ny,nz)||1
  const aspect=nx/n*(nz<0?-1:1),grade=abs(ny/n)
  const h=(p[1]+q[1]+r[1])/3,s=(p[0]+q[0]+r[0])/3
  const snow=sat((h+grade*29+10*sin(s*.17+h*.12)+6*sin(s*.41+h*.14)+noise()*8-110)/15)
  const k=15+grade*55+aspect*22+noise()*16+snow*(141+42*grade)
  const green=1-sat((h-16)/30)
  const tint=rgb(k+6,k+14+green*15,k+24-green*4)
  tri(rockUV(p),rockUV(q),rockUV(r),tint,0,concrete)
 }
 function tile(p,q,r,s,paint){
  if(noise()<0){paint(p,q,r);paint(p,r,s)}
  else{paint(p,q,s);paint(q,r,s)}
 }
 // Adaptive lateral sampling concentrates the triangles around the pass.
 const columns=[]
 for(let j=-66;j<=66;j++){
  const x=j*2.66+Math.sign(j)*max(0,abs(j)-35)**2*.16
  columns.push(x+noise()*1.48)
 }
 let last=[]
 for(let i=0;i<=15;i++){
  const row=[]
  for(let j=0;j<columns.length;j++){
   const t=(i+(i===0||i===15?0:.61*noise()))/15
   const x=columns[j]+(1-t)*sin(columns[j]*.1)*5+noise()*1.34
   const d=146+112*t+sin(x*.062)*7*t+noise()*4
   const cut=sat((42-abs(x))/20)*sat((1-t)*4)
   const ribs=7*sin(.18*x+.01*d)+4*sin(x*.67-d*.058)+4*sin(.26*x+.057*d)
   const shelf=sat(1-abs(t-.17)/.31)*sat((62-abs(x))/23)*sat(t*8)*31
   const h=-4+t*(crest(x)+5)+(ribs+noise()*7)*min(1,t*3)+shelf-cut*(18*t+7)
   // Keep the cirque fixed. The low channel under the 2042 tongue
   // becomes the floor of the exposed lake after the ice draws back.
   const basin=sat((33-abs(x+4))/9)*sat((229-d)/10)
   row.push(pt(x,h-(max(0,h)+2)*basin,d))
   if(i&&j)tile(last[j-1],last[j],row[j],row[j-1],crag)
  }
  last=row
 }
 // Abrupt changes in bed gradient produce two cascades of fractured ice.
 // The lowermost row folds down into a scalloped blue terminal cliff.
 const W=32
 const rows=[...Array.from({length:9},()=>[0,0]),[.035,1],[.08,0],[.09,-3],[.13,1],[.14,0],[.19,-4],[.2,1.5],[.23,0],[.26,-4],[.28,2],[.31,0],[.36,-2],[.39,1],[.43,0],[.5,0],[.54,-2],[.56,3],[.59,-6],[.61,3],[.635,-4],[.66,2],[.7,-3],[.71,1],[.76,0],[.83,0],[.91,0],[1,0],[1.11,-4]]
 const margins=[[],[]]
 const edge=Array.from({length:W+1},()=>noise())
 last=[]
 for(let i=0;i<rows.length;i++){
  const [t,step]=rows[i],row=[]
  for(let j=0;j<=W;j++){
   const f=j/W*2-1,n=abs(f)
   const s=t+.026*sin(f*5+2*t)+n*n*.158*(1-t)+.007*edge[j]
   const x=-6+sin(s*7.4)*9+f*(9+15*s+8*sat((s-.48)*4)+3*sin(12*s))+noise()*.73
   const wall=sat(1-i/8)
   const d=164+shift*sat(1-s)+72*s+noise()*.7+wall*(1.4*sin(j*.78+i*.58)+noise()*3)
   const bed=43+32*s+16*sat((s-.16)/.17)+18*sat((s-.51)/.2)
   const h=bed+step+(1-n*n)*2+edge[j]*(2.29+max(0,.26-t)*9)+noise()*1.39
   // Ground the foot of the cliff. Thin the lower tongue while leaving
   // the upper icefall, ridge and camera registration unchanged.
   const p=pt(x,(h-shift*.36*sat(1-s))*(1-wall)-wall,d)
   row.push(p)
   if(i&&j){
    const f0=(j-.5)/W*2-1
    const dirt=(abs(f0+.251+.038*sin(t*9))<.042||abs(f0-.543+.04*cos(t*8))<.03||n>.91)?1:0
    const cliff=i<=8,fracture=step-rows[i-1][1]
    const tone=(cliff?192-50*wall+21*sin(j*.83+i):219)+noise()*25+20*sin(j*1.68+t*.51)+sat(t)*18
    const blue=cliff?.66:sat(.085+fracture*.09+(n-.67)*.27)
    const c=tone-(cliff?35:106)*dirt-74*blue
    const tint=rgb(c-16*blue,c+5+30*blue,c+12+39*blue)
    const paint=(p,q,r)=>tri(p,q,r,tint,0,0,.83+.039*noise())
    tile(last[j-1],last[j],row[j],row[j-1],paint)
   }
  }
  margins[0].push(row[0]);margins[1].push(row[W])
  if(i)for(let j of [0,W]){
   const lo=p=>[p[0]+(p[0]<(second?59:40.5)?6:-6),p[1]-45,p[2]-.27]
   const tint=rgb(61+noise()*17,84+noise()*26,96+noise()*26)
   tile(last[j],row[j],lo(row[j]),lo(last[j]),(p,q,r)=>tri(p,q,r,tint))
  }
  last=row
 }
 // Fractured bedrock rises along each ice margin. The ice and the top
 // of its moraine share an edge before the rocks merge with the cirque.
 for(const [k,chain] of margins.entries()){
  const sign=(k?1:-1)*(second?-1:1)
  last=[]
  for(let j=0;j<chain.length;j++){
   const [x,y,z]=chain[j],row=[chain[j]],t=rows[j][0]
   for(let i=1;i<=10;i++){
    const s=i*.1
    const shoulder=sin(s*3.14)
    const u=x+sign*(37*s+noise()*2.3)
    const d=z+12*s+3*noise()+sin(i)*1.8
    const h=y*(1-.26*s)+shoulder*(22+4*sin(i*3.6)+12*sin(8*t+k)-27*sat(.38-t)*2.6)+noise()*6
    row.push([u,h,d])
    if(j)tile(last[i-1],last[i],row[i],row[i-1],crag)
   }
   last=row
  }
 }
 end()
 if(!second&&a.flat)moraine(a)
}

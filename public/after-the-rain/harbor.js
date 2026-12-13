const {PI,cos,sin,exp}=Math
export function harbor({end,tri,quad,box,ball,pole}){
 const part=()=>end(0,0,0,0,false),black=0x101c26,ivory=0xeef1e9,green=0x12574f,glass=0x193041
 // Double-ended car deck, paired bridges, running lights, ladders and lifebuoys.
 box(0,-.31,0,12.38,1.45,40,green)
 box(0,.56,0,12.68,.37,40.23,black)
 box(0,.91,0,12.63,.4,40.1,ivory)
 box(0,4.25,0,12.95,.38,38,green)
 box(0,5.71,0,11.71,2.93,32.42,ivory)
 box(0,7.21,0,13.02,.33,38.36,green)
 for(let k of [-1,1]){
  box(0,.41,k*21,9.83,1.34,2.2,green)
  box(k*5.89,2.13,0,.84,2.2,29,ivory)
  for(let j=-9;j<=9;j++){
   box(k*6.3,2.6,j*2,.16,3.23,.18,ivory)
   box(k*6.41,3.34,j*2,.18,.26,.24,0xffce89,1)
   box(k*6.42,5,j*2,.072,1.17,.08,ivory)
   box(k*6.42,7.89,j*2,.072,1.17,.08,ivory)
  }
  for(let j=-14;j<=14;j++){
   box(k*5.89,5.78,j*1.087,.18,1.52,1.06,glass)
   box(k*6,5.79,j*1.087,.08,.93,.88,0xffd69d,9)
  }
  for(let j of [-12,-6,0,6,12]){
   box(k*6.46,1.56,j,.36,2.92,.39,black)
   ball(k*6.52,5,j,.18,.76,.76,0xf56a31)
   ball(k*6.62,5,j,.052,.4,.4,ivory)
  }
  for(let h of [5.01,5.55,7.79,8.41]){
   box(k*6.42,h,0,.072,.081,38.27,ivory)
   box(0,h,k*19,12.93,.084,.083,ivory)
  }
  for(let j of [-1,1]){
   box(j*2,1.63,k*16,2.13,1.1,4.13,k*j>0?ivory:0xb54c32)
   box(j*2,2.51,k*16,1.94,.91,2.88,glass)
   ball(j*4.51,9,k*15,.27,.29,.29,k*j>0?0x42ff9f:0xff4932,1)
  }
  box(0,8.34,12.5*k,8.45,2.18,5.7,ivory)
  box(0,9.71,12.5*k,9,1.4,6,glass)
  for(let j=-4;j<=4;j++)box(j,9.7,15.55*k,.1,1.45,.14,ivory)
  box(0,10.58,12.5*k,9.72,.37,6.6,green)
  pole(0,12.65,12.5*k,.19,4.28,ivory)
  box(0,13.4,12.5*k,3.18,.11,.13,ivory)
  ball(0,14.85,12.5*k,.37,.34,.36,0xffdeb3,1)
  box(k*3.32,9.39,0,2,4.34,3.24,green)
  box(k*3.32,10.76,0,2.1,.52,3.38,ivory)
  box(k*3.32,11.56,0,2.13,1.2,3.42,black)
 }
 let ferry=part(),poses=[]
 // Sample the bending spine once, keeping the same meshes for reflections and CPU rendering.
 for(let i=0;i<39;i++){
  const u=i/38,a=1.33-2.31*u,roll=.13+.43*sin(u*PI),bend=.51*sin(6*u)
  function pt(x,y,z){
   y+=bend*(Math.max(0,-z)/3)**2
   let v=x*sin(roll)+y*cos(roll)
   return [x*cos(roll)-y*sin(roll),v*cos(a)+z*sin(a),z*cos(a)-v*sin(a)]
  }
  const rings=[[-3.87,.09],[-3.51,.149],[-2.9,.244],[-2.14,.43],[-1.45,.59],[-.46,.765],[.52,.82],[1.43,.768],[2.02,.65],[2.52,.49],[2.9,.297],[3.05,.04]]
  let prev
  for(let [z,r] of rings){
   let row=Array.from({length:15},(_,k)=>pt(.94*r*cos(k*PI/7),r*sin(k*PI/7),z))
   if(prev)for(let j=0;j<14;j++)quad([...prev[j]],[...prev[j+1]],[...row[j+1]],[...row[j]],j>8&&j<12&&z>-2.18?ivory:black)
   prev=row
  }
  function fin(points,col=black){
   const v=points.map(p=>pt(...p))
   for(let i=2;i<v.length;i++)tri(v[0],v[i-1],v[i],col)
  }
  fin([[0,.54,.15],[0,1.35,-.42],[0,2,-.94],[0,1,-.81],[0,.51,-1.04]])
  for(let s of [-1,1]){
   fin([[0,0,-3.19],[s*1.07,0,-3.58],[s*1.38,0,-4.12],[s*.31,0,-4.01],[0,0,-3.77]])
   fin([[s*.52,-.2,1.19],[s*1.32,-.88,.26],[s*1.48,-1.12,-.3],[s*1.21,-1.14,-.41],[s*.44,-.38,.45]])
   for(let j=0;j<16;j++){
    let patch=b=>{
     let z=1.76+.47*cos(b),y=.183+.129*sin(b)+.071*cos(b)
     let r=.77-(z-1.43)*.211
     return pt(s*(Math.sqrt(r*r-y*y)*.94+.039),y,z)
    }
    tri(pt(s*.704,.183,1.76),patch(j*PI/8),patch((j+1)*PI/8),ivory,9)
   }
  }
  poses.push(part())
 }
 const foam=[]
 for(let j=0;j<16;j++){
  const t=j/15
  for(let k=0;k<112;k++){
   let a=k*2.4,r=(1.2+3.7*t)*(.69+.31*sin(41*k)),h=.06+(1-t)*t*(2.4+1.7*cos(25*k))
   let x=r*cos(a),z=1.34*r*sin(a)
   tri([x-.24,.03,z],[x+.29,.03,z+.36],[x*1.12,h,z*1.19],k%2?0xbedde0:0xe1f5ff,9)
   tri([x*1.72-.045,h*1.6,z*1.67],[x*1.72+.051,h*1.6,z*1.67],[x*1.72,h*1.6+.16,z*1.67],ivory,9)
  }
  foam.push(part())
 }
 return {ferry,poses,foam}
}
export function seaLife(kit,push,clock,watch){
 const u=watch?clock%15:clock%57
 const x=watch?-148:-87,z=watch?4:10
 const a=(u-3.18)*.59
 if(Math.abs(a)<1.16)push(kit.poses[Math.round(38*(a+1.16)/2.32)],x+1.68*a,-1.45+3.13-4.905*a*a,z+5.45*a,.31)
 for(let [s,b] of [[1.53,-4.7],[4.03,4.55],[4.39,3.25]]){
  const q=(u-s)/1.98
  if(q>=0&&q<1)push(kit.foam[Math.floor(q*16)],x+.32*b,-1.435,z+b,.26)
 }
}

// Fine spray above the opaque foam in the water-level watch view.
export function spray(ctx,project,f,age){
 const noise=i=>{let n=sin(i*531.03)*51423.26;return n-Math.floor(n)}
 ctx.save()
 for(let [s,b,scale] of [[1.53,-4.7,.66],[4.03,4.55,1],[4.39,3.25,.88]]){
  const time=(age-s)*.61
  if(time<0||time>2.1)continue
  ctx.fillStyle='#d6f5ffbb';ctx.beginPath()
  for(let j=1;j<950;j++){
   let t=time-noise(j+760)*.27
   if(t<0)continue
   let a=noise(j+90)*PI*2,r=(noise(j+17)*1.32+t*(1.44+noise(j+60)*3.72))*scale
   let height=t*(scale*(2.4+noise(j)*6.32)-4.905*t)
   if(height<=0)continue
   let [x,y,d]=project(-148+b*.32+cos(a)*r,-1.45+height,4+b+sin(a)*r*1.18+t)
   if(d<=1)continue
   let size=Math.max(.47,(.012+.077*noise(j+94)**4)*f/d)
   ctx.moveTo(x+size,y);ctx.arc(x,y,size,0,PI*2)
  }
  ctx.fill()
 }
 ctx.restore()
}

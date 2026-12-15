import {lastChance,grade,bridgeRise} from './lastChance.js'
// The Howe braces are between two continuous laminated arches. The timber
// stringers, posts and rails share the same parabolic profile as the walker.
export function span({owns,box,fir,rock,near,winter,paint}){
 const {x:X,z:Z}=lastChance
 const cedar=0x985536,heart=0x623623,green=0x255448,cap=winter?0xebf2f1:0xbb8050
 const deck=m=>grade(m)+2.64*bridgeRise(m)
 for(let m=492;m<528;m++){
  if(!owns(X,Z-m))continue
  const y=deck(m),v=Z-m,slope=deck(m+1)-y
  const strut=(x,h,end,width,color,depth=width)=>{
   const a=end-h
   box(X+x,(end+h)/2,v-.5,width,depth,Math.hypot(1,a)+.035,color,Math.atan(a))
  }
  if(near){
   for(let k=0;k<4;k++)box(X,y+.157+slope*(k+.5)/4,v-(k+.5)/4,4.96,.19,.244,k%2?0xa57752:0x926143,Math.atan(slope))
  }else strut(0,y,y+slope,5,cedar,.42)
  for(const side of [-1,1]){
   const x=2.23*side
   strut(x,y-.18,y+slope-.18,.33,heart,.52)
   strut(x,y+1.43,y+slope+1.43,.22,cap,.16)
   strut(x,y+.54,y+slope+.54,.13,cedar)
   if(m%2===0)box(X+x,y+.85,v,.22,1.56,.22,heart)
   if(near)for(const d of [-1,1])strut(x,y+1+d*.37,y+slope+1-d*.37,.088,cedar)
   const arch=n=>grade(n)-6.12+5.52*bridgeRise(n)
   strut(x,arch(m),arch(m+1),.51,cedar,.64)
   if(m%2===0)box(X+x,(arch(m)+y)/2,v,.28,y-arch(m),.29,heart)
   if(m%6===0){
    box(X+x,y+1.73,v,.24,.73,.24,green)
    box(X+x,y+2.12,v,.42,.57,.42,0xffce7c)
    fir(X+x,y+2.54,v,.67,.38,.67,green)
    for(const dx of [-.2,.2])box(X+x+dx,y+2.11,v,.055,.63,.43,heart)
   }
  }
  if(m%3===0)box(X,y-.36,v,5.47,.32,.37,heart)
 }
 if(owns(X,Z-510)){
  box(X,grade(510)-7.31,Z-510,92,.18,12,0x31747b)
  for(let i=0;i<96;i++){
   const x=X+39*Math.sin(i*12.443),v=Z-510+Math.sin(i*1.7)*5.7
   box(x,grade(510)-7.2,v,1.35+i%4,.04,.11,0x7eb5b4)
   if(i%3===0)rock(x,grade(510)-7.33,v,1.17,.84,.89,0x586368)
  }
  for(const side of [-1,1]){
   for(let j=0;j<16;j++){
    const x=X+Math.sin(j*32)*18
    rock(x,grade(510)-6.99,Z-510+side*(5.4+Math.sin(j)),1.46,.87,.92,j%2?0x47534a:0x667164)
   }
   for(let j=0;j<7;j++)box(X,grade(510)-6.25+.91*j,Z-510+side*(17+j*.27),6.27-j*.11,.84,4.8,0x65594c)
  }
  for(const side of [-1,1])for(let j=0;j<6;j++){
   const x=X+side*(1.9+j*.46)
   box(x,grade(510)-7.04,Z-510+j*.29,.24,.68,.24,heart)
  }
 }
 if(owns(X,Z-492)){
  for(const side of [-1,1])box(X+side*2.33,grade(492)+2.37,Z-492,.39,5.21,.39,heart)
  box(X,grade(492)+4.36,Z-492,6.4,1.05,.54,green)
  paint('TWO BASKETS',X,grade(492)+4.36,Z-491.69,5.67,.93)
  box(X,grade(492)+5,Z-492,6.98,.21,1.36,cap)
 }
 for(const k of [-1,1])for(let i=0;i<108;i++){
  const u=X+k*(8.2+(i%6)*4.1+Math.sin(i*3.2)*1.38)
  const m=468+Math.floor(i/6)*4.6+1.4*Math.cos(i*7)
  if(!owns(u,Z-m)||Math.abs(m-510)<11)continue
  const h=11+14*(.5+.5*Math.sin(i*17.31+k)),y=grade(m)-Math.max(0,Math.min(1,(16-Math.abs(m-510))/8))*8
  box(u,y+h*.33,Z-m,.47,h*.74,.47,0x503828)
  for(let j=0;j<4;j++)fir(u,y+h*(.38+j*.158),Z-m,h*(.201-j*.034),h*.48,h*(.201-j*.034),winter?0xb8d1ce:[0x153f35,0x1b5042,0x215d47,0x307057][j])
  if(near)rock(u,y+.21,Z-m,1.28,.77,1.13,winter?0xe4f4eb:0x5a733e)
 }
}

// Canvas atlas mode uses the same deck profile and the same lantern spacing.
// Paint the beams back to front and trim faces at the near edge of the view.
export function sketchSpan(g,p,yaw,camera,horizon,winter){
 const m=lastChance.z-p.z,u=lastChance.x-p.x
 if(Math.abs(m-510)>105||Math.abs(u)>80)return
 const c=Math.cos(yaw),s=Math.sin(yaw),pieces=[]
 function poly(color,...pts){
  const screen=pts.map(([x,y,v])=>[(x+u)*c+(m-v)*s,camera-y,(x+u)*s-(m-v)*c])
  const clipped=[]
  for(let i=0;i<screen.length;i++){
   const a=screen[i],b=screen[(i+1)%screen.length]
   if(a[2]>.32)clipped.push(a)
   if((a[2]>.32)!==(b[2]>.32)){
    const f=(.32-a[2])/(b[2]-a[2])
    clipped.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),.32])
   }
  }
  if(clipped.length<3)return
  pieces.push([clipped.reduce((sum,a)=>sum+a[2],0)/clipped.length,color,clipped])
 }
 const h=grade(510)
 poly('#40828a',[-35,h-7.2,503],[35,h-7.2,503],[35,h-7.2,517],[-35,h-7.2,517])
 for(let n=492;n<528;n++){
  const a=h+bridgeRise(n)*2.64+.26,b=h+bridgeRise(n+1)*2.64+.26
  poly(n%2?'#97684b':'#875c40',[-2.44,a,n],[2.44,a,n],[2.44,b,n+1],[-2.44,b,n+1])
  for(const k of [-1,1]){
   const x=2.23*k
   poly('#d59d69',[x,a+1.1,n],[x,a+1.26,n],[x,b+1.26,n+1],[x,b+1.1,n+1])
   poly('#653b29',[x,a-.5,n],[x,a,n],[x,b,n+1],[x,b-.5,n+1])
   const lamp=n%6===0
   if(n%2===0){
    const top=a+(lamp?1.65:1.28)
    poly('#503a2a',[x-.1,a,n],[x+.1,a,n],[x+.1,top,n],[x-.1,top,n])
    if(lamp)poly('#ffcb77',[x-.23,top,n],[x+.23,top,n],[x+.23,top+.44,n],[x-.23,top+.44,n])
   }
   if(n%3===0){
    const dx=k*(8+2*Math.sin(n)),v=n<510?n-10:n+10
    for(let j=0;j<3;j++)poly(winter?'#d5e3e1':'#205445',[dx-3+j*.5,h+j*3,v],[dx+3-j*.5,h+j*3,v],[dx,h+10+j*3,v])
   }
  }
 }
 for(const [,color,pts] of pieces.sort((a,b)=>b[0]-a[0])){
  g.fillStyle=color;g.beginPath()
  for(const [x,y,z] of pts)g.lineTo(240+310*x/z,horizon+310*y/z)
  g.closePath();g.fill()
 }
}

// Alces alces. The positive Z axis runs from the rump toward the muzzle.
// Axial sections preserve the narrow chest, shoulder hump and drooping nose
// when the visitor walks around the animal. No texture or camera billboards.
const {sin,cos,PI,hypot,atan2,min,max,round}=Math
const tau=PI*2
const clamp=x=>min(1,max(0,x))
export function wildlifeKit({tri,end}){
 const finish=()=>end(0,0,0,0,false)
 function animal(bull){
  const scale=bull?1:.884
  const coat=bull?0x534033:0x80604a
  const mane=bull?0x3e3029:0x5f4639
  const beige=bull?0xb89e7a:0xc2a783
  const p=(x,y,z)=>[x*scale,y*scale,z*scale]
  function panel(a,b,c,d,tint){
   const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
   const x=d[0]-a[0],y=d[1]-a[1],z=d[2]-a[2]
   const i=v*z-w*y,j=w*x-u*z,k=u*y-v*x
   const f=.86+(.23*j-.085*i+.069*k)/max(.000001,hypot(i,j,k))
   tri(a,b,c,tint,0,0,f);tri(a,c,d,tint,0,0,f)
  }
  // Axis 0: longitudinal, 1: vertical, 2: lateral.
  function loft(axis,n,col,stations){
   let last
   for(let [x,y,z,r,h,tint] of stations){
    const ring=[]
    for(let i=0;i<n;i++){
     let a=tau*i/n,u=r*cos(a),v=h*sin(a)
     ring.push(axis===0?p(x+u,y+v,z):axis===1?p(x+v,y,z+u):p(x,y+u,z+v))
    }
    if(last)for(let i=0;i<n;i++){
     let j=(i+1)%n
     panel(last[i],last[j],ring[j],ring[i],tint||col)
    }
    last=ring
   }
  }
  function oval(x,y,z,w,h,d,color){
   loft(0,8,color,[-1,-.65,0,.65,1].map(t=>[x,y,z+d*t,w*Math.sqrt(1-t*t),h*Math.sqrt(1-t*t)]))
  }
  // Withers stand well above the haunches. The bell hangs free of the legs.
  loft(0,16,coat,[
   [0,1.42,-1.04,0,0],[0,1.438,-.99,.178,.242],
   [0,1.446,-.82,.31,.36],[0,1.438,-.61,.337,.396],
   [0,1.384,-.31,.344,.414],[0,1.379,.03,.36,.453],
   [0,1.46,.34,.351,.508],[0,1.535,.55,.33,.534],
   [0,1.526,.698,.298,.481,mane],[0,1.48,.812,.247,.36,mane],
   [0,1.504,.903,.17,.219,mane],[0,1.545,.944,0,0,mane]
  ])
  loft(1,7,mane,[[0,1.23,-1.032,0,0],[0,1.365,-1.042,.054,.053],[0,1.52,-.97,.064,.042]])
  for(let s of [-1,1])for(let j of [-1,1]){
   const x=s*.193,z=j===1 ? .546:-.687
   loft(1,9,coat,[
    [x,.836,z,.05,.06],[x,.995,z-j*.055,.134,.117],
    [x,1.232,z-j*.064,.206,.164],[x,1.418,z,.231,.162],[x,1.721,z,.094,.057]
   ])
  }
  const torso=finish()
  // The head turns about the base of the neck rather than the nose.
  loft(0,12,mane,[
   [0,1.55,-.18,.212,.302],[0,1.586,.111,.234,.383],
   [0,1.663,.33,.187,.302],[0,1.75,.506,.154,.194],[0,1.783,.63,.12,.145]
  ])
  loft(1,8,0x342723,[
   [0,bull ? .861:1.09,.365,0,0],[0,1.18,.359,.058,.059],
   [0,1.32,.363,.129,.094],[0,1.536,.446,.116,.113]
  ])
  loft(0,12,coat,[
   [0,1.75,.35,.127,.123],[0,1.803,.486,.172,.223],
   [0,1.809,.59,.185,.229],[0,1.759,.706,.167,.201],
   [0,1.664,.846,.145,.171],[0,1.543,.984,.147,.195,0x826653],
   [0,1.49,1.064,.146,.157,0x927460],[0,1.465,1.129,.097,.107,0x624b40],
   [0,1.471,1.158,0,0,0x564039]
  ])
  for(let s of [-1,1]){
   oval(.159*s,1.835,.689,.029,.034,.046,0x1c1514)
   oval(.18*s,1.843,.704,.008,.008,.009,0xf5e4ce)
   oval(.114*s,1.525,1.093,.024,.034,.042,0x281f20)
   const ear=[p(.107*s,1.929,.5),p(.197*s,2.104,.469),
     p(.383*s,2.183,.397),p(.327*s,2.052,.45),p(.212*s,1.948,.473)]
   for(let i=0;i<ear.length;i++){
    tri(ear[i],ear[(i+1)%5],p(.243*s,2.058,.488),0xb39478)
    tri(ear[i],ear[(i+1)%5],p(.242*s,2.061,.41),mane)
   }
   if(!bull)continue
   // The beam fans out to a cupped palm. Each tine has a broad root,
   // a paler outer edge and a tip that hooks inward.
   loft(2,7,0xa78a61,[[s*.068,1.972,.61,.065,.06],[s*.235,2.056,.63,.054,.054],
     [s*.37,2.1,.571,.052,.102],[s*.54,2.218,.518,.047,.17]])
   const rim=[[.36,2.088,.602],[.44,2.129,.769],[.565,2.207,.786],
    [.674,2.277,.675],[.767,2.344,.541],[.793,2.389,.385],
    [.756,2.407,.238],[.68,2.355,.119],[.54,2.25,.171],[.442,2.148,.324]]
   const left=p(s*.56,2.285,.47),right=p(s*.605,2.213,.47)
   for(let i=0;i<rim.length;i++){
    let [x,y,z]=rim[i],[a,b,c]=rim[(i+1)%rim.length]
    let v=p(s*x,y,z),w=p(s*a,b,c)
    tri(left,v,w,0xceae7b,0,0,.92+.06*sin(i))
    tri(right,v,w,0xa68255)
    if(i===0||i>8)continue
    let rise=.159+.077*cos(i*3.2),r=.11*sin(i*.48)
    loft(1,5,0xcdaa75,[
     [s*x,y-.035,z,.049,.04],[s*(x+r*.7),y+rise*.46,z+(z-.43)*.18,.028,.023],
     [s*(x+r*.62),y+rise,z+(z-.43)*.31,0,0,0xe6cda4]
    ])
   }
  }
  const head=finish()
  // Reuse lower leg poses across the four feet. The actor offsets remove
  // quantisation at heel strike while keeping the femur inside its socket.
  const legs=[]
  for(let j=-5;j<=5;j++){
   let dz=j*.078
   loft(1,7,beige,[
    [0,.002,dz+.034,.118,.072,0x302b29],[0,.079,dz+.018,.098,.066,0x3a332d],
    [0,.14,dz,.067,.052,0x594735],[0,.201,dz-.018,.052,.045],
    [0,.481,dz*.58,.049,.04],[0,.603,dz*.41,.076,.063],
    [0,.724,dz*.28,.07,.056,0x886d56],[0,.97,dz*.087,.089,.081,coat],
    [0,1.142,0,.119,.11,coat]
   ])
   legs.push(finish())
  }
  return {torso,head,legs,scale}
 }
 return [animal(true),animal(false)]
}

// Traffic on Willow Lane pushes the animals deeper into the fields.
// Closing the lane makes the shorter meadow routes attractive again.
export function wildlifeActors({id,t,push,wildlife,pos,life,estates}){
 if(id<2||id>4)return
 const pressure=clamp((estates||0)/3*.68+min(1,(life?.traffic||0)/120)*.32)
 const retreat=life?.filtered ? .2*pressure:pressure
 for(let i=0;i<2;i++){
  const {torso,head,legs,scale}=wildlife[i]
  // Stay in the grassy margins. The east lane in Foxglove lies between
  // the outer orchard trellis and Route 2. Stillwater's grove ends at x=-21.
  const span=i?47:id===3?27:45
  const seconds=span/(i ? .88:1.04),rest=i?7:10,half=seconds+rest
  const now=t+id*13.15+i*21.1,pass=Math.floor(now/half),back=pass%2
  const local=now%half,turn=clamp((local-seconds-2.5)/3.35)
  const rotation=PI*(back+turn*turn*(3-2*turn))
  // Ease through the first and last metre, then coast at walking speed.
  const u=min(local,seconds),m=min(u,seconds-u,1)
  const ramp=u<1 ? .5*u*u:u>seconds-1?seconds-1-.5*(seconds-u)**2:u-.5
  const along=ramp/(seconds-1)
  const z=-(i?40:36)-(back?along:1-along)*span-retreat*(id===3&&!i?6:10)
  const lane=i?-14.8-retreat*2.7:10.34+retreat*(id===3 ? .91:6.4)
  let x=lane+.55*sin(.153*z+i*2.2)
  const near=hypot(pos.x-x,pos.z-z,pos.y-1.25)
  if(near>118)continue
  const alert=clamp((11-near)/7)
  if(near<3.6)x+=clamp((3.6-near)*.48)*(pos.x>x?-1:1)*.69
  const yaw=rotation+.083*cos(.153*z+i*2.2)
  const distance=pass*span+along*span
  const cycle=distance/(1.32*scale)
  const bob=.022*sin(2*tau*cycle)*m+.006*sin(2.1*now)
  const y=i?-.078:-.044
  const dx=sin(yaw),dz=cos(yaw)
  push(torso,x,y+bob,z,yaw)
  let watch=atan2(pos.x-x,pos.z-z)-yaw
  watch=max(-.5,min(.5,atan2(sin(watch),cos(watch))))
  const look=alert*watch+(1-alert)*(.14*sin(now*.482)+.065*cos(now*.8))
  const dip=(1-m)*(1-alert)*.101
  push(head,x+.603*scale*dx,y+bob*1.28-dip,z+.603*scale*dz,yaw+look)
  for(let s of [-1,1])for(let k of [-1,1]){
   // Four-beat lateral sequence. The planted hoof moves back at exactly the
   // ground speed. Flexion and clearance occur only on the swing phase.
   const phase=(cycle+(s>0 ? .5:0)+(k>0 ? .74:0))%1
   const swing=clamp((phase-.59)/.41)
   const stride=(.3894-1.32*min(.59,phase)+.7788*swing*swing*(3-2*swing))*m
   const lift=.13*sin(PI*swing)*m
   const key=round(stride/.078)
   const a=s*.193*scale,b=((k>0 ? .546:-.687)+stride-key*.078)*scale
   push(legs[key+5],x+a*dz+b*dx,y+lift*scale,z+b*dz-a*dx,yaw)
  }
 }
}

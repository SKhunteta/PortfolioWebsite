// Local axes are +Z forward and +Y up. The service clock stops on the map.
const {sin,cos,PI,abs,min,max,hypot,floor}=Math
export const period=161,boarding=18
const phase=t=>(t%period+period)%period
const smooth=u=>u*u*(3-2*u)
const mix=(l,h,u)=>l+(h-l)*u
const hermite=(a,b,v,w,u)=>mix(a,b,smooth(u))+u*(1-u)*((1-u)*v-u*w)
export function service(t){
 const s=phase(t)
 if(s<boarding)return 'Boarding'
 if(s<32)return 'Taxiing'
 if(s<48)return 'Takeoff'
 if(s<91)return 'Over the Sound'
 if(s<108)return 'Approach'
 if(s<120)return 'Landing'
 return 'Arriving'
}
export function airliner(t){
 const s=phase(t),E=PI/2,W=-E
 if(s<18)return [-23,0,-184,W]
 if(s<32){
  const a=PI*hermite(0,1,0,1,(s-18)/14)
  return [-23-40*sin(a),0,-224+40*cos(a),a-E]
 }
 if(s<48){
  const u=(s-32)/16
  return [hermite(-23,457,144,816,u),62*smooth(max(0,(u-.68)/.32)),-264,E]
 }
 if(s<60){
  const a=(s-48)*PI/12
  return [457+195*sin(a),62+41*smooth(a/PI),-69-195*cos(a),E-a]
 }
 if(s<79)return [457-50*(s-60),103,126,W]
 if(s<91){
  const a=(s-79)*PI/12
  return [-493-195*sin(a),103-49*smooth(a/PI),-69+195*cos(a),W-a]
 }
 if(s<108){
  const u=(s-91)/17
  return [hermite(-493,280,867,527,u),54*(1-smooth(min(1,u/.84))),-264,E]
 }
 if(s<120)return [hermite(280,440,372,125,(s-108)/12),0,-264,E]
 if(s<132){
  const a=PI*(s-120)/12
  return [440+40*sin(a),0,-224-40*cos(a),E-a]
 }
 const u=(s-132)/29
 return [hermite(440,-23,-304,0,u),0,-184,W]
}
export function bagPose(time,index){
 const a=(time*.76+index*4.37)%22.67
 // Two straights joined by the half circles at the ends of the belt.
 const len=6.4,r=(22.67-2*len)/(2*PI),b=a<11.335?a:a-11.335,d=a<11.335?1:-1
 const q=max(0,b-len)/r
 return [-18+d*(min(b,len)-len/2+r*sin(q)),.935,-143+d*r*cos(q),(d<0?PI:0)+q]
}
// Cut the crew vests to the same shoulder and waist profiles as the walkers.
// The stripes follow the fin so the ground team is legible across the hall.
export function crewVest({box,quad,end},inlet=false){
 const cloth=inlet?0xa13624:0x187272,trim=inlet?0xf0e9d4:0xe59637
 const rings=[[.81,.232,.181,-.018],[.96,.205,.166,0],[1.1,.19,.146,0],
  [1.27,.225,.169,.012],[1.355,.239,.139,0],[1.392,.15,.114,0]]
 const pt=([y,w,d,z],i)=>[w*cos(i*PI/6),y,z+d*sin(i*PI/6)]
 for(let j=1;j<rings.length;j++){
  const a=rings[j-1],b=rings[j]
  for(let i=0;i<12;i++)quad(pt(a,i),pt(a,i+1),pt(b,i+1),pt(b,i),j===1?0x213957:cloth,9,0,1,1,.88+.11*sin(i*PI/6))
 }
 for(let k of [-1,1]){
  quad([0,1.25,.187],[k*.024,1.25,.186],[k*.112,1.384,.104],[k*.07,1.384,.12],trim)
 }
 box(-.092,1.267,.167,.091,.046,.014,0x213957)
 for(let i=0;i<2;i++){
  const x=-.122+i*.029
  quad([x,1.25,.176],[x+.018,1.25,.176],[x+.039,1.284,.176],[x+.021,1.284,.176],i?0xf0e9d4:trim)
 }
 return end(0,0,0,0,false)
}
export function airportModels({quad,tri,box,pole,ball,end}){
 const white=0xe4edee,navy=0x213957,sea=0x187272,orange=0xe59637,black=0x1b242a,glass=0x173242,alloy=0xa4b0b1
 const part=()=>end(0,0,0,0,false)
 // Cross-sections of a high-wing, 24 metre commuter turboprop.
 function shell(cx,cy,profile,n,paint){
  const at=([z,r,y],j)=>[cx+r*sin(j*2*PI/n),cy+y+r*cos(j*2*PI/n),z]
  for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){
   const a=profile[i-1],b=profile[i]
   const c=paint(i,cos((j+.5)*2*PI/n))
   quad(at(a,j),at(a,j+1),at(b,j+1),at(b,j),c,c===glass?3:0,0,1,1,.86+.14*cos(j*2*PI/n))
  }
 }
 function wheel(x,z,r){
  for(let j=0;j<12;j++){
   const u=k=>r*cos(k*PI/6),v=k=>r*(1+sin(k*PI/6))
   const at=(s,k)=>[x+s*.13,v(k),z+u(k)]
   quad(at(-1,j),at(-1,j+1),at(1,j+1),at(1,j),black)
   for(let k of [-1,1])tri([x+.13*k,r,z],at(k,j),at(k,j+1),black)
  }
  for(let k of [-1,1])box(x+.14*k,r,z,.03,r,r,alloy)
 }
 shell(0,2.52,[[-12,.09,1.04],[-10.6,.57,.73],[-8.4,.88,.33],[-6.5,1.17,.06],[-5.3,1.26,0],[6.75,1.26,0],[7.9,1.21,-.04],[8.86,1.04,-.19],[9.93,.78,-.39],[10.73,.46,-.48],[11,.086,-.53]],28,(i,k)=>i<3?sea:k<-.48?navy:k<-.29?sea:k<-.18?orange:white)
 for(let s of [-1,1]){
  for(let j=0;j<14;j++){
   box(s*1.239,2.71,-4.76+j*.796,.063,.53,.414,glass,3)
   box(s*1.24,3,-4.76+j*.796,.03,.043,.443,alloy)
  }
  quad([s*1.21,2.72,7.33],[s*1.04,3.36,7.27],[s*.87,3.31,8.24],[s*1.06,2.71,8.87],glass,3)
  quad([s*1.03,2.71,8.9],[s*.83,3.34,8.27],[s*.044,3.43,8.35],[s*.058,2.75,9.61],glass,3)
  // Cabin door and handle.
  box(s*1.255,2.47,6.34,.049,1.68,1.01,alloy);box(s*1.29,2.47,6.34,.037,1.59,.91,white)
  box(s*1.315,2.7,6.34,.025,.4,.25,glass);box(s*1.318,2.29,6.63,.027,.045,.18,navy)
  // Tapered aerofoil and horizontal stabilizer.
  for(const [x,y,z,b,h] of [[12.7,3.73,0,1.81,.42],[4.61,6.65,-10.76,1.07,.22]]){
   const at=(u,k,d)=>[s*u*x,y+d*h*(1-u*.56)+u*.12,z-u*.39+k*b*(1-u*.49)]
   for(let k of [-1,1]){
    quad(at(0,-1,k),at(0,1,k),at(1,1,k),at(1,-1,k),k>0?white:alloy)
    quad(at(0,k,-1),at(1,k,-1),at(1,k,1),at(0,k,1),k>0?alloy:navy)
   }
   quad(at(1,-1,-1),at(1,1,-1),at(1,1,1),at(1,-1,1),orange)
  }
  box(s*12.66,3.98,.49,.12,.17,.18,s<0?0x50eeb3:0xff3b22,1)
  const p=(i,y,z)=>[i*s,y,z]
  quad(p(.1,3.13,-7.5),p(.1,6.67,-10.06),p(.1,6.67,-11.98),p(.1,3.13,-11.77),sea)
  // Ellis Air's two dock-crane stripes, gold aft and white forward.
  for(const [z,w,c] of [[-11.66,.61,orange],[-10.77,.42,white]])
   quad(p(.113,4.11,z),p(.113,4.11,z+w),p(.113,6.44,z+w+.41),p(.113,6.44,z+.41),c)
  quad(p(.1,3.13,-7.5),p(-.1,3.13,-7.5),p(-.1,6.67,-10.06),p(.1,6.67,-10.06),navy)
  shell(s*3.76,3.02,[[-2.49,.21,.48],[-1.35,.57,.12],[.81,.71,.02],[2.62,.65,0],[3.21,.48,0],[3.45,.28,0]],16,(i,k)=>i===5?black:k>.1?white:sea)
  ball(s*3.76,3.03,3.62,.57,.57,1.03,alloy)
  box(s*3.76,2.74,3.36,.25,.14,.14,0xfff1c4,1)
 }
 const plane=part(),rotors=[]
 for(let s of [-1,1]){
  box(s*3.76,1.39,-.78,.18,2.11,.25,alloy)
  for(let k of [-1,1])wheel(s*3.76+k*.19,-.78,.46)
  wheel(s*.151,7.6,.31)
 }
 box(0,.97,7.6,.13,1.39,.17,alloy)
 const gear=part()
 // Recessed sill on the starboard side, behind the wing.
 for(let i=0;i<40;i++){
  const at=(k,r,d)=>[-1.37-d,2.587+.241*r*sin(k*PI/20),-3.73+.348*r*cos(k*PI/20)]
  for(const [a,b,u,v,c] of [[1,1.06,.401,.382,navy],[1.06,1.23,.382,.33,alloy],[1.23,6,.33,.33,0xcfc4a5]]){
   quad(at(i,a,u),at(i+1,a,u),at(i+1,b,v),at(i,b,v),c)
  }
 }
 const windowFrame=part()
 for(let i=0;i<8;i++){
  for(let side of [-1,1])for(let j=0;j<5;j++){
   const a=(j+i/8)*2*PI/5
   const pt=(r,k)=>[side*3.76+cos(a)*r-sin(a)*k,3.02+sin(a)*r+cos(a)*k,3.54]
   quad(pt(.22,-.075),pt(.22,.1),pt(1.78,.19),pt(1.78,-.02),black)
   quad(pt(1.78,-.02),pt(1.78,.19),pt(1.97,.17),pt(1.97,-.01),orange)
  }
  rotors.push(part())
 }
 for(let j=0;j<8;j++)box(0,.14+j*.178,j*.29,1.15,.204,.302,alloy)
 for(let s of [-1,1]){
  for(let j of [0,3,7])box(.57*s,.62+j*.178,j*.29,.052,1,.05,navy)
  for(let j=0;j<7;j++)box(.57*s,1.15+j*.178,j*.29,.066,.06,.39,orange)
 }
 const stairs=part()
 const bags=[0xa74b35,0xcb942e,navy,0x347974,0x504144].map(c=>{
  box(0,.161,0,.52,.28,.71,c);box(0,.15,0,.531,.016,.716,black)
  for(let j=-1;j<=1;j++)box(j*.12,.309,0,.048,.016,.52,c)
  box(0,.17,.381,.24,.052,.062,alloy);box(.14,.326,-.18,.094,.01,.16,white)
  return part()
 })
 return {plane,gear,windowFrame,rotors,stairs,bags,uniform:crewVest({box,quad,end})}
}

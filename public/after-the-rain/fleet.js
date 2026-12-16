import {correction} from './robotMotion.js'
import {inks} from './bus.js'
const {PI}=Math
export function streetFleet({box,ball,pole,end,sign,facade}){
 const part=()=>end(0,0,0,0,false),dark=0x17252c,white=0xeeeadd,warm=0xffe1ad,glass=0x203645
 const buses=[],friends=[],chassis=[],aerials=[]
 let coach
 for(const [i,colour] of [...inks,'#f4aa36'].entries()){
  const paint=parseInt(colour.slice(1),16)
  // A short, low-floor electric city bus.
  box(0,.99,0,2.42,1.18,8.58,white)
  box(0,.63,0,2.46,.43,8.64,0x1b554f)
  box(0,1.96,0,2.45,1.47,8.61,glass)
  box(0,2.79,0,2.47,.28,8.64,white)
  box(0,3.02,-.36,2.14,.28,5.96,0x5f7475)
  box(0,1.18,0,2.49,.2,8.7,paint,9)
  for(let k of [-1,1]){
   for(let j=-3;j<=3;j++){
    box(k*1.235,1.93,j*1.17,.062,1.17,1.01,0xd9b780,9)
    box(k*1.27,1.86,j*1.17,.026,.043,1.06,dark)
    if(j%3)ball(k*1.276,1.72,j*1.17,.035,.57,.35,0x58453a)
   }
   for(let z of [-2.64,2.84]){
    pole(k*1.16,.493,z,.967,.3,0x171c22,0,PI/2)
    pole(k*1.325,.493,z,.557,.045,0x88989a,0,PI/2)
    pole(k*1.35,.493,z,.252,.052,dark,0,PI/2)
   }
   box(k*.93,.84,4.34,.37,.156,.06,warm,1)
   box(k*.93,.91,-4.34,.23,.32,.06,0xff5236,1)
   box(k*1.32,2.33,4.09,.33,.49,.17,dark)
  }
  for(let z of [-1.05,3.61])for(let k of [-1,1]){
   box(-1.293,1.55,z+k*.287,.063,2.23,.58,dark)
   box(-1.329,1.64,z+k*.287,.03,1.83,.46,0x40575e)
  }
  const line=i===inks.length?'SHORE TOUR':'B'+(i+1)+'   LOCAL'
  sign(0,2.49,4.318,2.14,.39,line,'#122326',colour)
  facade(0,0,PI,()=>sign(0,2.49,4.318,2.14,.39,line,'#122326',colour))
  const bus=part()
  if(i===inks.length){coach=bus;continue}
  pole(0,1.45,0,.09,2.91,dark)
  box(0,2.52,0,.53,.84,.117,paint,9)
  for(let a of [0,PI])facade(0,0,a,()=>{
   // Raised route numeral, legible from either approach.
   box(0,2.52,.064,.424,.584,.019,dark)
   const mask=[6,91,79,102,109,125][i]
   for(let j=0;j<7;j++)if(mask&(1<<j)){
    const [x,y]=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]][j]
    box(x*.083,2.52+y*.091,.078,x?.039:.184,x?.178:.044,.02,paint,1)
   }
  })
  box(0,1.47,0,.42,.52,.12,white)
  for(let j=0;j<4;j++)box(0,1.35+.08*j,0,.27,.024,.13,dark)
  buses.push({bus,stop:part()})
  const wheels=i%2===0,y=wheels?.557:0
  if(wheels){
   box(0,.226,0,.465,.219,.581,paint)
   for(let s of [-1,1])for(let q of [-1,1]){
    pole(s*.24,.151,q*.17,.289,.097,dark,0,PI/2)
    pole(s*.292,.151,q*.17,.137,.026,paint,0,PI/2)
   }
   pole(0,.367,0,.18,.31,dark)
   box(0,.239,.293,.21,.04,.029,warm,1)
   chassis[i]=part()
  }else{
   pole(0,-.187,0,.21,.081,dark)
   pole(0,-.236,0,.154,.02,0x9cf5fe,1)
  }
  ball(0,y,0,i===4?.434:.57,i===4?.547:.446,.43,paint,9)
  ball(0,y,.079,i===4?.398:.49,.37,.344,0x101d2b,9)
  for(let s of [-1,1]){
   ball(s*.081,y+.015,.246,.054,i===3?.065:.09,.029,i%3?0x8ff9fb:0xffea96,1)
   if(i===4)pole(.187*s,y+.19,0,.058,.226,paint,0,-s*.5)
   else if(i!==1)ball(s*.266,y-.046,0,.111,.186,.156,white)
  }
  friends.push(part())
  // Bake only the moving aerial, pivoted at its socket. The twin aerial
  // model keeps its original silhouette when at rest.
  aerials[i]=Array.from({length:6},(_,frame)=>{
   if(i===1){
    for(const s of [-1,1]){
     const a=s*.5+frame*.15
     pole(.136*s+.113*Math.sin(a),y+.11+.113*Math.cos(a),0,.058,.226,paint,0,-a)
    }
   }else{
    const a=.25+frame*.19,dx=.21*Math.sin(a),dy=.21*Math.cos(a)
    pole(.08+dx/2,y+.13+dy/2,0,.018,.21,dark,0,-a)
    ball(.08+dx,y+.13+dy,0,.06,.06,.06,warm,1)
   }
   return part()
  })
 }
 // Interior faces forward (+Z). Keep the street visible through the windshield.
 box(0,.41,0,2.5,.16,8.6,0x344348);box(0,2.78,0,2.5,.2,8.6,white)
 box(0,1.59,-4.29,2.48,2.42,.1,dark)
 box(0,.87,4.26,2.44,.8,.16,dark)
 for(let s of [-1,1]){
  // Keep the front boarding step clear on the door side.
  box(s*1.21,.88,s<0?-.65:0,.14,.97,s<0?7.2:8.5,0x637980)
  box(s*.8,2.69,0,.085,.06,7.5,warm,1)
  for(let i=-3;i<=3;i++){
   box(s*1.2,2,i*1.38,.09,1.42,.1,dark)
   pole(s*.63,1.62,i*1.38,.041,2.25,0xf1ba55)
   if(i<2){
    box(s*.89,.92,i*1.38,.66,.18,i===1&&s<0?1.05:.63,0x15615c)
    box(s*.89,1.28,i*1.38-.3,.66,.82,.14,0x15615c)
   }
  }
 }
 box(.73,1.19,3.19,.59,.95,.15,0x1b3941)
 box(.73,.94,3.49,.59,.15,.56,0x1b3941)
 box(.73,1.24,4.02,.93,.59,.45,dark)
 box(.73,1.33,3.88,.48,.055,.15,0x111c20)
 return {buses,coach,friends,chassis,aerials,interior:part()}
}
export function drawFriend(fleet,push,k,x,y,z,a,t,phase,tilt=0){
 if(fleet.chassis[k])push(fleet.chassis[k],x,y,z,a)
 const h=y+correction(t,phase)
 push(fleet.friends[k],x,h,z,a)
 push(fleet.aerials[k][Math.round(tilt*5)],x,h,z,a)
}

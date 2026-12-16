import {length,frame} from './coastRoad.js'
import {toys} from './lantern.js'
import {childAt} from './streetlife.js'

const ink=0x19353c,red=0xaf4735,butter=0xffdc98,teal=0x327773
// South of the last editable parcel, in the verge between the walk and the
// houses. Both faces read correctly after the road mesh changes origin.
const mile=length-162
export function billboard({box,wall,facade,sign},start,stop){
 if(mile<start||mile>=stop)return
 const z=12+mile
 for(const x of [10.4,14.3])box(x,2.5,z,.26,5,.24,0x77513c)
 box(12.35,4.8,z,6.2,3.1,.21,ink)
 for(const side of [1,-1])facade(12.35,z,side===1?0:Math.PI,()=>{
  wall(0,4.8,.12,6.04,2.95,0xd69d6b)
  wall(0,4.8,.13,5.88,2.78,0x873c32)
  sign(.95,5.36,.15,3.72,.77,'LITTLE LANTERN','#873c32','#ffe2a9',true)
  sign(.95,4.53,.15,3.66,.82,'MOTOR INN','#234b4a','#ffc58a')
  sign(.95,3.77,.15,2.91,.33,'PORT ELLIS    1953','#873c32','#f3bb80')
  // Painted bellhop and valise. Unlit sockets sit behind the neon mesh.
  for(let i=-9;i<=9;i++)wall(-1.93,4.75+i*.09,.159,1.79*Math.sqrt(1-(i/10)**2),.095,butter)
  wall(-1.93,4.75,.17,1.39,.88,ink)
  wall(-1.93,5.69,.18,1.27,.52,teal)
  wall(-1.93,5.46,.19,1.53,.12,ink)
  wall(-1.93,5.77,.19,1.27,.055,butter)
  wall(-1.21,4.1,.18,.27,.22,ink)
  wall(-1.21,3.86,.19,.8,.46,0x593128)
  for(const k of [-1,1]){
   wall(-1.93+k*.26,4.75,.18,.14,.37,0xaa987a)
   wall(-1.21+k*.22,3.86,.2,.046,.46,butter)
  }
  for(let i=0;i<26;i++)wall((i*1.31)%5.65-2.85,3.46+(i*.47)%2.68,.205,.09+i%4*.065,.023,0xc38968)
 })
}
export function kit({ball,pole,end}){
 for(const k of [-1,1])ball(k*.26,0,0,.15,.39,.05,0xffdf76,1)
 const eyes=end(0,0,0,0,false)
 pole(0,.37,0,.018,.47,ink)
 ball(0,0,0,.42,.46,.42,0xffb450,1)
 for(const k of [-1,1])ball(k*.078,0,.193,.05,.128,.03,ink)
 return {eyes,lantern:end(0,0,0,0,false)}
}
export function neon(j,town,t,minute,actors,push){
 if(Math.abs(j.s-mile)>135||minute>=360&&minute<1110)return
 const beat=t%8
 if(beat>5.6&&beat<7.5||beat>.15&&beat<.3||beat>.51&&beat<.67)return
 for(const side of [1,-1]){
  const [x,z]=frame(town,12.35-side*1.93,mile+side*.22)
  push(actors.eyes,x,4.75,z,0)
 }
}
export function village({box,pole,ball,sign,facade,block,end,landmark},restored){
 // An open-front taproom under the existing beer garden's canopy.
 facade(-25,31,-Math.PI/2,()=>{
  box(0,3.26,0,10.7,.32,11.5,teal)
  box(0,1.6,-5,10,3.2,.2,ink)
  for(const k of [-1,1]){
   box(k*4.93,1.6,0,.2,3.2,10,0x805436)
   pole(k*4.8,1.6,5,.17,3.12,ink)
  }
  box(0,1,-4.25,7,.23,.7,0x936036)
  for(let j=-8;j<=8;j++)pole(j*.39,1.31,-4.25,.148,.4,j%2?teal:red)
  sign(0,3.24,5.78,8,.68,'THE DRY SOCK   /   TAPROOM','#19353c','#ffdb89',true)
  box(0,.84,4.54,1.14,1.68,.81,ink)
  box(0,1.89,4.54,1.18,.42,1.01,red)
  sign(0,1.9,5.06,1.11,.29,'LANTERN RESCUE','#9d3423','#ffe5a5')
  box(0,1.36,4.962,.96,.61,.03,0x07181e)
  for(let i=0;i<4;i++)box((i%2-.5)*.28,1.16+i*.135,4.989,.55,.032,.02,0xea9761,1)
  ball(-.24,1.51,5,.11,.11,.04,butter,1)
  box(0,.96,5.04,1.12,.11,.45,teal)
  pole(-.31,1.08,5.11,.03,.16,ink)
  ball(-.31,1.18,5.11,.083,.083,.083,red)
  for(const k of [0,1])pole(.14+k*.18,1.04,5.14,.105,.047,k?red:butter)
 })
 block(-20.5,31,.77,5)
 for(const z of [26,36])block(-25,z,5,.19)
 block(-29.6,31,.67,.6)
 landmark('The Dry Sock',-34,31)
 end()
 const paint=restored?0xe5a434:0xa39476
 facade(-26,-33,-Math.PI/2,()=>{
  box(0,.045,0,6,.11,6,restored?teal:0x796246)
  ball(0,2,0,3.3,2.1,3.1,paint)
  ball(0,1.94,1.27,2.43,1.55,.74,ink)
  for(const k of [-1,1]){
   ball(k*.4,1.94,1.627,.24,.63,.11,butter)
   box(k*1.18,.68,0,.21,1.22,1.91,paint)
   ball(k*1.54,1.94,0,.54,.67,.68,restored?red:0x835747)
  }
  pole(0,3.29,0,.068,.72,ink)
  ball(0,3.68,0,.37,.37,.37,red)
  if(!restored){
   for(const k of [-1,1])pole(k*1.76,.59,1.85,.085,1.12,ink)
   sign(0,.86,1.87,3.53,.42,'CLOSED    /    PUBLIC NOTICE','#924831','#fff0ba')
  }
 })
 block(-26,-33,1.7,1.7)
 landmark('Pocket park',-33,-33)
 end()
}
export function child(actors,push,t,x,z){
 if(Math.hypot(x+26,z+33)>26)return
 const a=t*Math.PI/5
 childAt(actors.residents,push,1,-26-2.45*Math.sin(a),.1,-33,Math.cos(a)>0?-Math.PI/2:Math.PI/2,Math.sin(t*7),Math.cos(t*7))
}
export function display({B,L,Z},id){
 const c=parseInt(toys[id].color.slice(1),16)
 B(.17,1.02,Z-.23,.69,.06,.43,0x744d31)
 L(.17,1.24,Z-.25,.37,.38,.34,c)
 L(.17,1.24,Z-.397,.29,.22,.076,ink)
 B(.17,1.46,Z-.25,.018,.13,.018,ink)
 L(.17,1.53,Z-.25,.066,.066,.066,butter)
 for(const k of [-1,1]){
  L(.17+.057*k,1.24,Z-.433,.037,.079,.019,butter)
  L(.17+.18*k,1.22,Z-.25,.089,.13,.1,red)
 }
}

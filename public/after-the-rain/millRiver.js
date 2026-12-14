import {standReader} from './forestLife.js'
// Chainage runs south from the Quay. Both stations face out of town along
// local +Z, so the Stillwater frame is a half turn about the route midpoint.
export const length=2400, span=96
const {sin,cos,PI,abs,min,max,floor}=Math
const unit=x=>max(0,min(1,x))
const ease=x=>unit(x)**2*(3-2*unit(x))
export const connects=(a,b)=>a===4&&b===0||a===0&&b===4
export const districts=[
 [0,'Alderton Quay'],[172,'South Harbor'],[360,'Cedar Heights'],
 [720,'Mill River Works'],[1060,'Rainforest'],[1550,'Mill River Valley'],
 [1800,'Raven Crossing'],[1940,'Glacier Approach'],[2250,'Stillwater']
]
export const district=s=>districts.findLast(([start])=>s>=start)[1]
// The highway merges back to the town roads outside both downtowns.
export const laneBlend=s=>ease((s-120)/60)*ease((2220-s)/60)
export const onBridge=s=>s>=1788&&s<1944
export function frame(town,x,s){
 return town?[-x,12+length-s]:[x,12+s]
}
export function center(s){
 const bend=ease((s-210)/320)*ease((2240-s)/320)
 return bend*(41*sin((s-250)/188)+12*cos(s/88))
}
export const track=s=>center(s)-11+22*ease((s-1260)/175)
export const bearing=(fn,s)=>Math.atan((fn(s+1)-fn(s-1))/2)
// Look out over the mill and river, then turn toward the destination.
// The same landmarks are visible from both directions of travel.
export function view(s,dir){
 const approach=dir>0?ease((s-2010)/175):ease((350-s)/175)
 const valley=ease((s-1340)/180)-ease((s-1640)/170)
 const crossing=ease((s-1640)/170)-ease((s-1890)/110)
 const side=1.18-2.36*valley-1.18*crossing
 return {yaw:dir*side*(1-approach),pitch:-.056+.16*approach}
}
export function elapsedDistance(time,seconds){
 // Constant cruise between the two station ramps.
 const u=unit(time/seconds),r=.1
 return length*(u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r)
}
// Add detail in layers. The underlying terrain, trees and buildings stay
// in place when a section moves between bands. Only retain nearby layers.
export function sections(s){
 const result=[]
 for(let i=max(0,floor(s/span)-6);i<=min(length/span-1,floor(s/span)+6);i++){
  const d=abs(s-(i+.5)*span)-span/2
  for(const [layer,range] of [560,285,117].entries()){
   if(d<=range)result.push({key:i*3+layer,i,layer})
  }
 }
 return result
}

const river=s=>54+15*sin(s/64)-113*ease((s-1780)/155)+12*sin(s/39)
const breadth=s=>(18+5*sin(s/50))*ease((s-1460)/150)*ease((2220-s)/130)
function ground(x,s){
 const d=abs(x),b=breadth(s),shore=abs(x-river(s))-b
 const hill=ease((d-76)/152)*ease((s-430)/470)*ease((2280-s)/200)
 const crest=108+27*sin(s/74+x/97)+21*cos(s/29-x/43)+16*cos(x/7+s/14)+10*cos(x/6-s/6)+7*sin(s/4+x/3)
 const rock=hill*crest+ease((d-17)/56)*ease((s-1000)/220)*ease((2280-s)/110)*(6+4*sin(s/17+x/31)+2*cos(x/8))
 return -.06+rock*ease(shore/26)-12*ease((4-shore)/12)*unit(b/5)
}
const urban=[0x8e989f,0x526772,0x938c7f,0x7a8d96]
const siding=[0xa75339,0xcebf9c,0xb2c5c0,0x497477,0x96765b]
const steel=0x35464d,cream=0xefe4c9,light=0xffd699
export function section(api,index,layer){
 const {quad,tri,box,flat,wall,facade,sign,concrete,asphalt,paving,wood,win,leaves,snow,rail}=api
 const start=max(60,index*span),stop=min(length-120,(index+1)*span)
 if(stop<=start)return
 const stands=api.forest&&index>=10&&index<=20?standReader(api.forest):null
 let seed=7021+index*8147
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const z=s=>12+s
 const point=(s,x,y,fn=center)=>[fn(s)+x,y,z(s)]
 function ribbon(a,b,x,y,w,c,m=0,tex=0,fn=center){
  quad(point(a,x-w/2,y,fn),point(a,x+w/2,y,fn),point(b,x+w/2,y,fn),point(b,x-w/2,y,fn),c,m,tex,w/4,(b-a)/4)
 }
 function girder(a,b,x,y,w,h,c,fn=center){
  ribbon(a,b,x,y,w,c,0,concrete,fn)
  for(const u of [x-w/2,x+w/2])quad(point(a,u,y,fn),point(b,u,y,fn),point(b,u,y-h,fn),point(a,u,y-h,fn),c,0,concrete,2,1,.78)
  ribbon(a,b,x,y-h,w,steel,0,0,fn)
 }
 if(layer===0){
  // Shared cross-sections meet exactly even across tile boundaries.
  const row=[-360,-248,-212,-188,-164,-144,-128,-116,-104,-92,-80,-68,-56,-44,-36,-28,-21,-15,-9,-3,3,9,15,21,28,36,44,56,68,80,92,104,116,128,144,164,188,212,248,360]
  for(let a=start;a<stop;a+=6){
   const b=min(a+6,stop)
   for(let i=1;i<row.length;i++){
    const l=row[i-1],r=row[i]
    const vertex=(x,s)=>[...point(s,x,ground(x,s)),x/8,s/8]
    const p=vertex(l,a),q=vertex(r,a),v=vertex(r,b),w=vertex(l,b)
    const h=(p[1]+q[1]+v[1]+w[1])/4
    const rock=h>38+7*sin(l*.12+a*.11)+5*cos(a*.3-l/16),ice=h>104+14*sin(l/8+a/11)+7*sin(l/6-a/3)
    const col=ice||snow&&h>-1?0xdce6ea:rock?0x626773:h< -1?0x756f64:a<320?0x827c72:a<1000&&abs(l)<85?0x768255:0x385546
    const k=.87+.077*sin(a/26+l*.41)+min(.22,(p[1]-v[1])*.009)+.067*cos(a/13+l/11)
    const floor=stands&&!rock&&!ice&&!snow&&a>=1060&&a<1940&&h>=-1&&abs(l)>12?stands.rail(l,a).floor:col
    tri(p,q,v,floor,0,concrete,k);tri(p,v,w,floor,0,concrete,k)
   }
   if(breadth(a)>0||breadth(b)>0){
    const bank=(s,side)=>point(s,river(s)+side*(breadth(s)+6),-3.4)
    quad(bank(a,-1),bank(a,1),bank(b,1),bank(b,-1),0x367377,7)
   }
   const wide=api.highway&&a>=120&&a<2220
   ribbon(a,b,0,.008,wide?12.4:10,0xffffff,6,asphalt)
   for(const side of [-1,1]){
    ribbon(a,b,side*(wide?7.1:6.5),.052,wide?1.8:3,snow?0xdce7ec:0xbfb8a8,5,paving)
    ribbon(a,b,side*(wide?6:4.48),.029,.13,cream)
    if(wide){
     ribbon(a,a+3,side*3.12,.029,.13,cream)
     ribbon(a,b,side*.3,.029,.105,0xf8cb78)
    }
    if(api.works&&a%18===0){
     box(center(a)+side*4.38,.38,z(a),.28,.76,.28,0xf48336)
     box(center(a)+side*4.38,.52,z(a),.29,.14,.29,cream)
    }
   }
   if(wide)girder(a,b,0,.61,.34,.61,0xb4afa4)
   else ribbon(a,a+3,0,.028,.13,0xf8cb78)
   if(onBridge(a)){
    girder(a,b,0,-.025,16.4,.85,0x756358)
    for(const side of [-1,1]){
     for(const y of [.52,1.18])girder(a,b,side*7.93,y,.14,.12,0xb85633)
     box(center(a)+side*7.93,.61,z(a),.19,1.22,.19,steel)
     if(a%24===0)box(center(a)+side*6,-6,z(a),1.7,11,2,0x93918a,0,concrete)
    }
   }
   if(rail&&b>172){
    const lo=max(172,a)
    girder(lo,b,0,7.23,4.2,.78,0x95948e,track)
    for(const side of [-1,1]){
     girder(lo,b,side*.84,7.41,.13,.17,steel,track)
     girder(lo,b,side*2,7.61,.15,.41,0x64777b,track)
    }
    if(a%24===0){
     const x=track(a),bridge=onBridge(a)
     if(abs(x-center(a))<9){
      for(const k of [-1,1])box(center(a)+k*9.25,3,z(a),1,6.3,1.2,0x979791)
      box(center(a),6,z(a),20,1.1,1.3,0x969692)
     }else box(x,bridge?-2.9:3.2,z(a),1.24,bridge?19:6.6,1.34,0xa9a797,0,concrete)
    }
   }
  }
 }
 // Stable lots. All layers draw from identical random sequences.
 for(const k of [-1,1])for(let s=start+10;s<stop;s+=20){
  const c=rand(),r=rand(),x=center(s)+k*(26+r*4),d=z(s)
  if(s<157||s>1030)continue
  const color=siding[floor(c*5)]
  if(s<355){
   const h=10+(1-(s-157)/216)*(29+52*r)
   if(!layer){
    box(x,h/2,d,16,h,16,urban[floor(4*c)])
    for(let i=0;i<4;i++)facade(x,d,i*PI/2,()=>wall(0,h/2,8.03,15,h-1,0xffffff,2,win[i%2],.82,h/27))
    box(x,h+1,d,9,2,8,steel)
   }else if(layer===1)for(let i=3;i<h;i+=7)box(x-k*8.12,i,d,.36,.24,16,cream)
  }else if(s<720){
   for(let j=0;j<3;j++){
    const u=x+k*21*j,h=3.5+2.4*((j+c)%1.6),paint=siding[(floor(c*5)+j)%5]
    facade(u,d,-k*PI/2,()=>{
     if(!layer){
      box(0,h/2,0,12,h,9,paint,0,wood)
      for(const side of [-1,1]){
       tri([-6,h,4.5*side],[6,h,4.5*side],[0,h+2.8,4.5*side],cream)
       quad([0,h+2.9,-5],[side*6.6,h,-5],[side*6.6,h,5],[0,h+2.9,5],snow?0xdce3e9:steel)
      }
     }else if(layer===1){
      for(const l of [-3.6,3.6]){
       wall(l,2,4.55,2.55,1.64,cream);wall(l,2,4.57,2.26,1.4,c>.55?light:steel,c>.55?9:3)
       box(l,2,4.62,.1,1.45,.1,cream)
      }
      for(const side of [-1,1]){
       wall(side*1.81,2,-4.54,2.11,1.51,steel,2,win[1],.126,.12)
       box(side*6,2,0,.12,1.65,3.85,cream)
       box(side*6.07,2,0,.1,1.44,3.54,steel,3)
       box(side*5.98,h/2,4.5,.18,h,.18,cream)
       box(side*5.98,h/2,-4.5,.18,h,.18,cream)
      }
      box(0,1.21,4.54,1.4,2.42,.16,0x543932)
      box(4,h+1,1,1,2.6,.8,0x784b37)
      flat(0,.03,8,1.7,7,cream,5,paving)
      box(0,.32,-7.8,16,.64,.32,0x405e39)
      box(7.8,.38,0,.33,.76,15,0x4a6139)
      if(!j)flat(0,.03,12,1.7,5,cream,5,paving)
     }else if(!j){
      box(0,2.68,5.4,3,.18,2,steel)
      for(const a of [-1,1])box(a*1.23,1.33,6,.14,2.66,.14,cream)
      box(-5,.55,10,.13,1.1,.13,steel);box(-5,1.17,10,.42,.23,.63,paint)
     }
    })
   }
  }else{
   if(!layer){
    box(x+14*k,5,d,34,10,18,color,0,concrete)
    box(x+14*k,10.14,d,35,.37,19,steel)
    if(c>.48)for(const l of [-4,4]){
     box(x+6*k,17,d+l,2.4,21,2.4,0xa24e39)
     box(x+6*k,25,d+l,2.48,2,2.48,cream)
    }
   }else if(layer===1){
    for(const l of [-5,0,5]){
     box(x-k*3.1,3,d+l,.24,6,4.42,steel)
     box(x-k*3.25,6.35,d+l,.28,.16,4,light,1)
     box(x-k*7,1.32,d+l,6,2.6,2.4,siding[(l+7)%4],0,wood)
    }
    box(x-3.18*k,8,d,.25,1.5,17,0xffffff,2,win[0],3)
   }else if(s%100<21)facade(x-3.5*k,d,-k*PI/2,()=>sign(0,9,0,12,1.22,'MILL RIVER   /   TIMBER','#813f2e'))
  }
 }
 // Staggered cedar stands. The distant canopy uses two intersecting
 // planes per tree. Understory, extra planes and trunks load closer in.
 const density=index<3?14:index<10?96:index<16?320:180
 for(let i=0;i<density;i++){
  const s=start+rand()*(stop-start),side=i%2?1:-1
  const edge=s<168?78:s<1030?13:15
  const x=side*(edge+rand()*(s<1030?126:119)),base=(6+rand()*22)*(s<1030&&abs(x)<75?.46:1)
  if(s<1030&&abs(x)<73&&abs(x)>17||abs(x-river(s))<breadth(s)+7&&breadth(s)>0)continue
  if(s>1030&&s<1780&&side>0&&s>1540&&abs(x)<37)continue
  if(s>1910&&side<0&&s<2140&&abs(x)<35)continue
  if(s>2220&&abs(x)<32)continue
  const stand=stands&&s>=1060&&s<1940?stands.rail(x,s):null
  const u=center(s)+x,y=ground(x,s)-.44-max(0,abs(x)-68)*.046
  const chance=(i*37%101)/101
  if(stand&&layer===2&&abs(x)<51){
   if(chance<stand.logs&&abs(x)>19){
    box(u,y+.8,z(s),.79,.77,6,0x624633,0,wood)
    if(stand.age>12&&!snow)box(u,y+1.19,z(s),.62,.12,5.3,0x657c38)
   }else if(!snow&&chance<stand.browse*.62){
    for(const a of [0,PI/2]){
     const p=(l,h)=>[u+l*cos(a),y+h,z(s)+l*sin(a)]
     quad(p(-1,2),p(1,2),p(1,0),p(-1,0),0xc4d790,0,leaves[1])
    }
   }
  }
  if(stand&&chance>stand.density)continue
  const type=stand?.alder&&i%4!==0?1:s<720&&i%3!==0?1+i%2:0
  const h=stand?stand.height*(stand.closed?.83+base*.01:.4+base*.036):base,w=h*(type?.4:.24)
  if(layer===2&&abs(x)<51){
   box(u,y+h*.17,z(s),h*.025,h*.37,h*.025,0x554238)
   continue
  }
  if(layer===2||layer===1&&abs(x)>61)continue
  for(let j=layer;j<4;j+=2){
   const a=j*PI/4
   const p=(k,v)=>[u+w*k*cos(a),y+h*v,z(s)+w*k*sin(a)]
   quad(p(-1,1),p(1,1),p(1,0),p(-1,0),snow?0xdbedfa:0xffffff,0,leaves[type])
  }
 }
 if(layer===1&&index>=3&&index<=10){
  for(let s=max(365,start+7);s<min(stop,720);s+=14)for(const k of [-1,1]){
   // Street trees and hedges break up the rows of detached houses.
   const x=center(s)+k*(15.7+rand()*1.6),h=5+rand()*6
   for(const a of [0,PI/2]){
    const pt=(u,v)=>[x+u*cos(a)*h*.35,v*h,z(s)+u*sin(a)*h*.35]
    quad(pt(-1,1),pt(1,1),pt(1,0),pt(-1,0),0xffffff,0,leaves[s%3?2:1])
   }
  }
 }
 if(layer===2){
  for(let s=start+6;s<stop;s+=24){
   const x=center(s)+8.7
   if(s>1780&&s<1944)continue
   box(x,3.7,z(s),.18,7.4,.18,0x765037)
   box(x,7.16,z(s),2.5,.18,.19,steel)
   if(s<980||s>2170)box(x-.93,6.99,z(s),.52,.19,.31,light,1)
   if(s+24<length-120&&!(s+24>1780&&s<1780))
    for(const k of [-1,1])ribbon(s,s+24,8.7+k,7.3,.042,steel)
  }
  for(const [s,title] of districts.slice(1)){
   if(s<start||s>=stop)continue
   for(const k of [-1,1])facade(center(s)+k*9.6,z(s),k>0?PI:0,()=>{
    for(const u of [-1.25,1.25])box(u,1.52,0,.13,3,.13,steel)
    sign(0,2.64,.09,3.83,.65,title.toUpperCase(),'#224843')
   })
  }
 }
}

import {billboard} from './lanternScene.js'
import {center,length,span,first,district} from './coastRoad.js'

const {PI,abs,sin,cos,min,max}=Math
const cream=0xf2e4c7,iron=0x35454a,amber=0xffd696
const siding=[0xaa5642,0xe3c994,0x69888a,0x68816e,0xbb936e,0x677483]
const stores=['BAY COFFEE','COAST MARKET','SALTGRASS INN','CEDAR BOOKS','ELLIS BAKERY','HERON DINER']
const height=(x,s)=>x>42?-min(6,(x-42)*.42):x< -42?
 min(1,(-x-42)/180)**1.4*(102+31*sin(s/106)+20*cos(s/37+x/52)+13*sin(s/17-x/39)):0

// Each section uses the same local road coordinates on both approaches.
// Keep the terrain and silhouette, adding storefront details up close.
export function section(api,index,layer){
 const {quad,tri,box,wall,flat,facade,sign,wood,asphalt,concrete,leaves,win,paving,snow,highway,works}=api
 const lots=api.s.region.coast
 const start=max(60,index*span),stop=min(length-120,(index+1)*span)
 if(!layer)billboard(api,start,stop)
 const point=(s,x,y)=>[center(s)+x,y,12+s]
 const ribbon=(a,b,x,w,y,c,m=0,tex=0)=>quad(point(a,x-w/2,y),point(a,x+w/2,y),point(b,x+w/2,y),point(b,x-w/2,y),c,m,tex,w/4,(b-a)/4)
 const grass=snow?0xe3e8ed:0x798948
 if(!layer)for(let a=start;a<stop;a+=6){
  const b=a+6,wide=highway&&a>=first&&a<length-first
  const row=[-420,-275,-210,-168,-128,-105,-86,-71,-58,-42,-10,10,42,50,76]
  for(let i=1;i<row.length;i++){
   const l=row[i-1],r=row[i],p=(s,x)=>point(s,x,height(x,s)-.055)
   const c=l>=42?0x867566:l< -168?0xe6ecef:l< -86?0x536462:l< -42&&!snow?0x365447:grass
   quad(p(a,l),p(a,r),p(b,r),p(b,l),c,0,concrete,(r-l)/7,1,.93+.05*sin(l+a/31))
  }
  ribbon(a,b,342,600,-.68,0x376471,7)
  ribbon(a,b,0,wide?12.4:10,.012,0xffffff,6,asphalt)
  ribbon(a,wide?b:a+3,0,.14,.033,0xf3c976)
  for(const k of [-1,1]){
   const lot=2*Math.floor((a-first)/24)+(k>0?1:0)
   const built=a>=first&&a<length-first&&lots[lot]
   ribbon(a,b,k*(wide?6:4.6),.14,.033,cream)
   if(wide)ribbon(a,a+3,k*3.1,.12,.033,cream)
   if(built||a<first||a>=length-first)
    ribbon(a,b,k*(wide?7.6:6.5),3,.055,snow?0xdfe7e9:0xc1b9ac,5,paving)
   else ribbon(a,b,k*(wide?6.75:5.55),1.1,.001,snow?0xdce3e7:0xa3957f,0,concrete)
   if(works&&a%24===0){
    box(center(a)+k*4.7,.43,12+a,.21,.86,.21,0xed7339)
    box(center(a)+k*4.7,.62,12+a,.22,.15,.22,cream)
   }
  }
 }
 let seed=569+index*1741
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tree(s,x,h,type){
  const y=height(x,s)-.3,u=center(s)+x
  if(layer===2){if(abs(x)<45)box(u,h*.18+y,12+s,.26,h*.4,.26,0x594737);return}
  if(layer&&abs(x)>63)return
  for(let i=layer;i<4;i+=2){
   const angle=i*PI/4,w=h*(type?.36:.24)
   const p=(k,v)=>[u+k*w*cos(angle),y+h*v,12+s+k*w*sin(angle)]
   quad(p(-1,1),p(1,1),p(1,0),p(-1,0),snow?0xe6ecf0:0xffffff,0,leaves[type])
  }
 }
 for(let i=0;i<110;i++)tree(start+rand()*(stop-start),-42-rand()*85,10+rand()*24,0)
 for(let s=start+12;s<stop;s+=24)for(const k of [-1,1]){
  // The established terminal streets meet the first and last buildable
  // sites. Their residents already belong to each town's opening census.
  if(s<96)continue
  const lot=2*Math.floor((s-first)/24)+(k>0?1:0)
  const id=lot<0?lot+12:lot
  const kind=s<first?(k<0?4:3):s>=length-first?2:lots[lot]
  seed=569+(id+10)*1741
  const z=s+12,x=center(s),paint=siding[(id*7+index)%siding.length]
  if(!kind){
   for(let i=0;i<(k<0?9:3);i++)tree(s+rand()*20-10,k*(16+rand()*22),6+rand()*16,i%4?0:2)
   if(layer===2&&!snow)for(let i=0;i<24;i++){
    const a=s-11+i*.94,u=k*((highway?7.5:6.4)+rand()*5)
    for(const lean of [-1,1])tri(point(a,u,0),point(a,u+.13*lean,.12+rand()*.28),point(a+.09,u+.04,0),i%3?0x85944a:0xc1ac63)
   }
   continue
  }
  // Front doors face the carriageway. Each building stays inside its
  // 24 m frontage even on bends, leaving room for a path and a back yard.
  facade(x+k*22,z,-k*PI/2,()=>{
   const shop=kind===3||kind===4
   if(kind<=2){
    const count=kind===1?2:4,w=kind===1?9:5.3,h=kind===1?3.7:6.7
    for(let i=0;i<count;i++){
     const u=(i-(count-1)/2)*22/count
     if(!layer){
      box(u,h/2,0,w,h,11,i%2?paint:siding[(id+3)%6],0,wood)
      for(const side of [-1,1]){
       tri([u-w/2,h,side*5.5],[u+w/2,h,side*5.5],[u,h+2,side*5.5],cream)
       quad([u,h+2,-6],[u+side*w*.53,h,-6],[u+side*w*.53,h,6],[u,h+2,6],snow?cream:iron)
      }
     }else if(layer===1){
      box(u,2.64,6.42,w*.86,.22,2.1,cream)
      wall(u-1,1.25,5.54,1.17,2.5,iron)
      wall(u+1,1.6,5.54,1.8,1.34,amber,9)
      if(count===4)wall(u,4.7,5.54,3.4,1.7,cream,2,win[id%2],.22,.16)
      flat(u-1,.068,9.4,1.3,8,cream,5,paving)
     }else for(const side of [-1,1])box(u+side*w*.39,1.29,7.22,.14,2.6,.14,cream)
    }
   }else{
    const h=[0,0,0,4.6,16,37,49][kind]+(kind>3?(id%4)*3:0)
    if(!layer){
     box(0,h/2,0,20,h,15,kind>=5?iron:paint,0,concrete)
     box(0,h+.2,0,20.5,.45,15.5,snow?cream:iron)
     if(kind>3){
      for(const v of [-1,1]){
       wall(0,h/2+1.6,v*7.53,18,h-4.6,cream,2,win[id%2],1,(h-4.6)/24)
       quad([10.04*v,h-.7,-6],[10.04*v,h-.7,6],[10.04*v,3.9,6],[10.04*v,3.9,-6],cream,2,win[id%2],.71,(h-4.6)/24)
      }
      box(3,h+1,0,6,2,5,0x949893)
     }
    }else if(layer===1){
     flat(0,.063,10.75,20,6.5,0xb7afa2,5,paving,5,2)
     for(let n=-2;n<=2;n++)wall(n*3.74,1.6,7.57,3.46,2.76,n?amber:iron,n?9:3)
     box(0,3.19,8.42,19,.25,2.1,shop?0x963f32:cream)
     if(shop)sign(0,3.92,7.64,11,1.1,stores[id%6],'#174642')
    }else for(let v=6;v<h-2;v+=6)box(0,v,7.76,18,.21,.62,cream)
   }
   if(layer===2){
    box(9,2.45,11,.12,4.9,.12,iron)
    box(9,4.93,11.6,.45,.17,1.5,iron)
    box(9,4.8,12,.38,.1,.53,amber,1)
   }
  })
 }
 // Small landings and channel markers break up the open bay.
 if(layer===1&&index>=6&&index<=24&&index%6===0){
  const s=start+42,x=center(s)
  box(x+55,.25,s+12,31,.35,3,0x876752,0,wood)
  for(let i=0;i<6;i++)for(const k of [-1,1])
   box(x+43+5*i,-.51,s+12+k*1.37,.23,3.2,.23,0x44392f)
  box(x+95,.26,s+40,1.6,2,1.6,0xbd4e36)
  box(x+95,2.1,s+40,.21,2,.21,iron)
  box(x+95,3.2,s+40,.48,.33,.48,amber,1)
 }
 if(layer===2&&index>=2&&index<30){
  for(const k of [-1,1]){
   if((index-2)%7!==(k<0?0:6))continue
   const a=k<0?start+2:stop-2
   facade(center(a)+k*11,12+a,k<0?PI:0,()=>{
    box(0,1.48,0,.13,3,.13,iron)
    sign(0,2.67,.08,4.1,.83,district(a).toUpperCase(),'#225245')
   })
  }
 }
}

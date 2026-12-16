import {village as lanternVillage} from './lanternScene.js'
import {pierMarket} from './fishingScene.js'
import {spruce,spruceRoom,bookFixtures} from './bookshop.js'
import {ports} from './passage.js'
const {PI,sin,cos,abs,max,min,hypot}=Math
const pine=0x265952,red=0xa13d2c,zinc=0x63757a,slate=0x2d414b,cedar=0xc58a55,cream=0xede4d0,iron=0x25373e,bulb=0xffdfa2
const hulls=[red,pine,0x354b67,0xe3be77]
export function terminal(api,id,h){
 const {box,quad,pole,sign,facade,wood,bench,steel,end}=api
 const port=ports[id],[endX,z]=port.berth,x=port.hall,n=h.bays,w=n*3.36,paint=[pine,red,cream,0x265579][h.color]
 if(id!==5){
  const right=id===0?-65.91:-43.85
  box((endX+right)/2,-.284,z,right-endX,.69,12,0xa6764d,0,wood)
  for(let s of [-1,1]){
   for(let q=endX+.33;q<right;q+=3.8){
    pole(q,-.78,z+s*5.71,.39,3.2,0x593e2d)
    pole(q,.87,z+s*5.71,.44,.15,0xe4ad50)
   }
   for(let y of [.53,1])box((endX+right)/2,y,z+s*5.77,right-endX,.05,.06,steel)
  }
  for(let j=-4;j<=4;j++)box(endX+1.4,.073,z+j*.82,1.72,.023,.31,0xe6b95b)
 }
 if(id===5||id===7){
  box(x,1.82,z-3.04,1.27,1.84,.09,0xeac58a)
  sign(x,2.54,z-2.98,1.18,.25,'LONGWATER   1961','#1b5653','#ffe4aa')
  for(let i=-5;i<=5;i++)box(x,1.88+i*.085,z-2.96,.94*Math.sqrt(1-(i/6)**2),.087,.018,0xb84c30)
  box(x,2.37,z-2.94,.045,.15,.025,iron)
  box(x,1.87,z-2.85,.83,.47,.05,iron)
  for(const k of [-1,1])box(x+k*.14,1.86,z-2.81,.063,.21,.04,cream)
  sign(x,1.18,z-2.98,1.18,.24,'GUIDING US HOME','#1b5653','#ffe4aa')
 }
 const y=3.67
 // Ribbed gable, glazed barrel or alternating sawtooth shell.
 const height=(i,k)=>y+(h.roof===0?1.69*(1-abs(k)):h.roof===1?1.86*Math.sqrt(max(0,1-k*k)):.18+.43*sin(k*3.14*.5)+1.11*(i%2))
 const steps=h.roof===1?12:2
 for(let i=0;i<=n;i++){
  const u=x-w/2+i*3.36
  for(let side of [-1,1]){
   box(u,1.93,z+side*3.26,.22,3.86,.22,h.roof===1?zinc:cedar)
   for(let d of [-1,1])pole(u+d*.47,3.1,z+side*3.26,.13,1.39,paint,0,-d*.73)
   if(side<0||h.room)box(u,1.94,z+side*3.33,.13,3.87,.3,paint)
   if(i===n)continue
   if(side<0||h.room){
    box(u+1.68,.496,z+side*3.29,3.36,.89,.21,paint)
    for(let j=0;j<3;j++){
     const v=u+.56+1.12*j
     box(v,2.13,z+side*3.3,1.067,2.29,.045,0x86adb2,3)
     box(v-.56,2.13,z+side*3.3,.055,2.39,.116,iron)
    }
    box(u+1.68,2.97,z+side*3.31,3.4,.086,.13,iron)
   }
   box(u+1.68,3.55,z+side*3.31,3.45,.37,.36,paint)
   if(h.lights)box(u+1.68,3.31,z+side*2.85,2.91,.065,.087,bulb,1)
  }
  if(i===n)continue
  for(let j=0;j<steps;j++){
   const point=(a,b,dy)=>[u+a*3.36,height(i+a,b)+dy,z+4.12*b]
   const l=j*2/steps-1,r=l+2/steps
   for(let dy of [0,.155])quad(point(0,l,dy),point(1,l,dy),point(1,r,dy),point(0,r,dy),h.roof===1?0x719aa6:dy?paint:cedar,h.roof===1?3:0)
   for(let a of [0,1])quad(point(a,l,-.14),point(a,r,-.14),point(a,r,.19),point(a,l,.19),paint)
  }
  if(i%2===0&&(h.room!==2||abs(u+1.68-x-1.5)>2.7))bench(u+1.68,z-2.58)
  if(h.room>0&&i%2===1)facade(u+1.68,z+2.52,PI,()=>bench(0,0))
 }
 if(h.room===2){
  box(x+1.5,1.21,z-2.44,2.67,2.35,.94,slate)
  box(x+1.5,1.58,z-1.93,2.48,1.17,.12,bulb,1)
  box(x+1.5,.94,z-1.72,2.78,.14,.67,cedar)
  sign(x+1.5,2.44,z-1.84,2.79,.54,'C O F F E E','#173736')
  for(let j=0;j<5;j++)pole(x+.65+j*.25,1.11,z-1.55,.115,.196,cream)
 }
 for(let k of [-1,1])facade(x+k*(w/2+.04),z,k*PI/2,()=>{
  box(0,3.61,0,6.87,.97,.21,paint)
  sign(0,3.58,.122,6.38,.78,port.name.toUpperCase(),'#172e33','#fff1cb',true)
  for(let j of [-1,1])box(j*2.62,1.18,0,.16,2.38,.17,iron)
 })
 end()
}
// Reserve buildings, landing, public paths and the undeveloped rocky foreshore.
export function islandLand(walls){
 return [...walls.map(b=>[...b,'Village landmark']),[-87,0,54,113,'Waterfront'],[90,110,140,4,'South point'],[90,-110,140,4,'North point'],[76,0,124,3.3,'Crossing'],[8,0,2.4,112,'Forest walk'],[126,0,2.4,112,'Cedar walk'],[76,46,124,2.4,'Pier trail'],[76,-44,124,2.4,'Lantern walk']]
}
export const islandWater=(x,z,yard=false)=>{
 // The two lift arms join the fishing pier on the long edge.
 if(yard&&abs(abs(x+56)-3.75)<1.07&&z>27.87&&z<44.3)return false
 return x>198||abs(z)>111||(x< -43.6&&!(x> -82.55&&abs(z)<5.45||x> -71&&abs(z-46)<2.1||x> -65&&abs(z+44)<2.1))
}
export function village(a){
 const {id,box,flat,wall,quad,tri,ball,pole,facade,sign,tree,lamp,bench,table,wood,concrete,paving,stampMesh,end,block,landmark,rand,clears,snow}=a
 const port=ports[id],fishing=id===6,side=fishing?1:-1
 flat(0,port.water,0,2600,2500,0x304e59,7)
 end().tidal=true
 box(78,-1.36,0,244,2.57,228,0x606967,0,concrete)
 flat(78,-.034,0,244,228,snow?0xdbe5e5:fishing?0x677350:0x4b6253,0,concrete,26,33)
 end().base=true
 // Folded bedrock ridge behind the tree line, with a snow cap and lower rock fans.
 for(let band=0;band<2;band++){
  let last
  for(let i=-50;i<=50;i++){
   const z=i*7,high=(band?91:49)+26*sin(i*.14+id)+8*sin(i*.42)+10*rand()
   const strip=[]
   for(let j=0;j<=8;j++){
    const x=199+band*63+j*9+6*rand()
    const y=-2+Math.pow(j/8,1.4)*high+(rand()-.55)*j
    strip.push([x,y,z])
    if(i>-50&&j){
     let c=y>(snow?36:72)?0xdce6ec:j<3?0x334a40:0x596572
     const uv=([x,y,z])=>[x,y,z,(x+z)/8,y/10]
     tri(uv(last[j-1]),uv(strip[j-1]),uv(strip[j]),c,0,concrete,.77+.22*rand())
     tri(uv(strip[j]),uv(last[j]),uv(last[j-1]),c,0,concrete,.81+.19*rand())
    }
   }
   last=strip
  }
  end()
 }
 for(let i=0;i<12;i++){
  let angle=(i+.52)*PI/6
  for(let j=0;j<25;j++){
   const b=angle+j*.021,x=78+cos(b)*(123+rand()*3),z=sin(b)*(115+rand()*3)
   if(x> -44&&abs(z)<114)continue
   if(x< -40&&(abs(z)<8||abs(z+44)<6||abs(z-46)<6))continue
   ball(x,-1+rand()*.58,z,1.6+rand()*3,1+rand()*1.56,2.2+rand()*4,0x46565a)
  }
  end()
 }
 // Quay, boardwalk and sheltered cross streets.
 flat(-39,.015,0,10,166,cream,5,paving,3,52)
 for(let z of [0,-44,46]){
  flat(76,.046,z,240,z?4.6:6,0xb9895f,0,wood,31,2)
  for(let s of [-1,1])box(76,.07,z+s*(z?2.2:2.97),240,.113,.097,cedar)
  if(z){
   const length=z>0?28:22
   box(-44-length/2,-.23,z,length,.57,4.66,0xa47a4e,0,wood)
   for(let i=0;i<length;i+=3.6)for(let s of [-1,1])pole(-45-i,-.33,z+s*2.19,.31,2.33,0x483634)
  }
  for(let x=-30;x<196;x+=15)lamp(x,z+2.1,3.7)
  end()
 }
 for(const x of [8,126])flat(x,.041,0,4.1,220,cream,5,paving,1.5,55)
 for(let z=-100;z<=100;z+=10){
  if([0,40,-40,50,-50].includes(z))continue
  tree(124,z,8+rand()*6,0)
  tree(199,z,14+rand()*7,0)
  lamp(128,z,3.7)
 }
 landmark('Cedar walk',126,12)
 for(let j=-7;j<=7;j++){
  if(!j||abs(j)===4)continue
  const z=j*10.65
  if(j===-2){
   // Leave three metres for the beach steps.
   for(const k of [-1,1]){
    for(const h of [.49,1.04])box(-43.84,h,z+3.42*k,.073,.06,3.84,iron)
    pole(-43.84,.568,z+1.5*k,.09,1.16,iron)
   }
   continue
  }
  lamp(-42.4,z);facade(-41,z,-PI/2,()=>bench(0,0))
  for(let h of [.49,1.04])box(-43.84,h,z,.073,.06,10.67,iron)
  for(let k=-2;k<=2;k++)pole(-43.84,.568,z+2.12*k,.09,1.16,iron)
 }
 end()
 const store=(x,z,name,color,l=13,books=false)=>{
  facade(x,z,-PI/2,()=>{
   if(books){
    box(0,4.72,0,l,3.2,10,color,0,wood)
    spruceRoom(a)
    box(0,2.98,5.06,l,.28,.16,color)
    for(const k of [-1,1])box(k*(l/2-.25),1.57,5.06,.5,3.14,.16,color)
   }else box(0,3.17,0,l,6.31,10,color,0,wood)
   for(let k of [-1,1]){
    quad([0,8.18,-5.7],[k*(l/2+.56),6.29,-5.7],[k*(l/2+.56),6.29,5.78],[0,8.18,5.78],slate)
    tri([0,8.17,5.1],[k*(l/2),6.23,5.1],[0,6.23,5.1],color)
    pole(k*(l/2-.75),1.66,7.27,.18,3.31,cedar)
   }
   box(0,3.33,6.07,l+.5,.24,3.54,iron)
   box(0,3.14,6.97,l-.8,.052,.066,bulb,1)
   for(let j=-3;j<=3;j++){
    let u=j*(l-1)/7,w=(l-1)/7-.18
    box(u,4.96,5.04,w,1.92,.18,cream)
    box(u,4.97,5.17,w-.17,1.69,.08,j%3?0xffca87:slate,j%3?2:0)
    box(u,4.95,5.23,.065,1.72,.076,cream)
    if(books){
     box(u-w/2-.09,1.57,5.06,.15,3.14,.16,iron)
     if(j){
      wall(u,1.52,5.04,w,2.66,0x976038,4)
      box(u,.18,5.06,w,.36,.18,color)
      box(u,2.37,5.06,w,.07,.16,iron)
     }
     continue
    }
    box(u,1.47,5.06,w,2.66,.14,iron)
    box(u,1.55,5.17,w-.15,2.09,.091,j?0xf6c78f:0x537078,j?2:0)
    box(u,2.17,5.25,w,.067,.06,iron)
   }
   sign(0,3.77,5.16,l-.8,1.19,name,'#162b31','#ffebc1',true)
   for(let j=0;j<4;j++){
    box(l/2-2.31+j*.45,.31,5.82,.42,.57,.58,0x915e36,0,wood)
    ball(l/2-2.31+j*.45,.74,5.82,.34,.32,.52,j%2?red:cedar)
   }
  })
  if(books){
   for(const k of [-1,1]){
    block(x,z+k*(l/2-.14),5,.14)
    block(x-5,z+k*(l/4+.43),.16,l/4-.43)
   }
   for(const [u,v,halfW,halfD] of bookFixtures(l,10))block(x-v,z+u,halfD,halfW)
  }else block(x,z,5,l/2)
  landmark(name,-35,z)
  end()
 }
 if(fishing)store(-25,-14,'DRIFT  /  COFFEE',pine)
 else store(spruce.x,spruce.z,'SPRUCE BOOKS',red,spruce.w,true)
 store(-25,15,fishing?'BELLHAVEN CANNERY':'NARROWS SUPPLY',fishing?red:pine,fishing?20:14)
 if(fishing){
  store(-25,33,'NET LOFT',0x3c5366)
  if(a.fishery?.smoke){
   // A rack and brick flue in the cannery's south loading bay.
   facade(-31,21.7,-PI/2,()=>{
    box(0,1.48,-.36,2.48,2.85,.92,0x593328,0,wood)
    for(let j=0;j<3;j++)box(0,1.04+j*.52,.23,2.42,.067,.68,iron)
    box(0,2.67,.16,2.6,.51,.14,iron)
    sign(0,2.67,.24,2.48,.45,'CEDAR SMOKEHOUSE','#48271c','#ffe6c4',true)
    box(0,3.9,-.7,.52,2.18,.49,slate)
   })
   block(-31,21.7,.61,1.24)
   landmark('Cedar Smokehouse',-35,21.7)
   end()
  }
  pole(-19.7,8,22,1.51,16,0x6c4b40);pole(-19.7,15.7,22,1.69,.68,iron)
  for(let j=0;j<4;j++){
   box(-31.8,.71,27+j*2,2.19,1.37,1.7,hulls[j])
   for(let h of [.52,.93])box(-31.8,h,27+j*2,2.28,.09,1.77,cream)
  }
  end()
 }else{
  lanternVillage(a,a.restoredPark)
  for(let z of [28,34]){table(-29,z);table(-23,z);block(-26,z,4.45,1.6)}
  end()
 }
 // Weatherboard houses, cut-throughs, gardens and porches.
 for(let k of [-1,1])for(let j=0;j<(fishing?5:3);j++){
  const x=-24+j*19,z=k*(fishing?60:61+5*sin(j*4))
  facade(x,z,k<0?0:PI,()=>stampMesh('house',{siding:[0xbd6353,0x547368,0xe7d6b2,0x768598,0xa67849][(j+(k>0?2:0))%5],mat:1},1.19,1.1,1.1))
  block(x,z,5.4,5.3)
  flat(x,.048,k*52,1.72,11,0xc1b8a9,5,paving,1,3)
  pole(x+3,.65,k*52,.105,1.3,cedar);box(x+3,1.29,k*52,.36,.31,.55,red)
  end()
 }
 // A tapering light tower, lantern gallery and exterior red daymark.
 const tz=-69*side,tx=-36
 for(let j=0;j<11;j++)pole(tx,j*1.3+.65,tz,5.2-j*.219,1.33,j===6||j===7?red:cream)
 pole(tx,14.36,tz,5.26,.33,iron);pole(tx,15.46,tz,2.69,1.96,bulb,1)
 for(let j=0;j<12;j++){
  let a=j*PI/6
  pole(tx+2.43*sin(a),14.97,tz+2.43*cos(a),.076,1.26,iron)
  pole(tx+1.35*sin(a),15.49,tz+1.35*cos(a),.111,2.18,iron)
 }
 pole(tx,16.67,tz,3.69,.36,red);pole(tx,17.04,tz,2.41,.51,red)
 pole(tx,18.43,tz,.11,2.46,iron)
 box(tx,1.43,tz+2.57*side,1.31,2.87,.18,iron)
 block(tx,tz,2.61,2.61);landmark(fishing?'Cannery Light':'Spruce Point Light',tx-5,tz+6*side)
 end()
 for(let j=0;j<15;j++){
  for(let i=0;i<19;i++){
   let x=rand()*119-33,z=rand()*158-79
   if(clears(x,z,1.18)||abs(x-8)<3.25||abs(z)<4.27||abs(z+44)<3.2||abs(z-46)<3.2)continue
   if(x<(-16)&&abs(z)<41||abs(z)>52&&abs(z)<68&&x<(fishing?61:22))continue
   tree(x,z,(fishing?6:9)+rand()*15,rand()>.93?2:0)
  }
  end()
 }
 landmark('Ferry landing',-75,0);landmark('Floatplane dock',-62,-44)
 pierMarket(a)
 landmark('Fishing pier',-65,46);landmark('Lantern walk',8,-44)
}

// Pass between rocky, timbered islets. Leave the approach lane and Ellis
// flight path clear. A single mesh per outcrop keeps draw calls bounded.
export function skerries({box,pole,tree,tri,end,concrete},id){
 const {water,berth:[,z]}=ports[id]
 let seed=13291+id*397
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<8;j++){
  const side=j%2?1:-1,X=-210-j*42,Z=z+side*((id===5?(side<0?388:235):88)+rng()*51)
  const radius=25+rng()*34,h=9+rng()*37
  const at=(r,a)=>[X+radius*r*cos(a),water+h*(1-r*r),Z+radius*r*sin(a)*.75]
  let last
  for(let i=0;i<=5;i++){
   let ring=[]
   for(let k=0;k<=27;k++){
    const p=at(i*.222,(k%27)*2*PI/27)
    p[1]+=i&&(k%27)?(rng()-.55)*4:0
    ring.push([...p,p[0]/7,p[2]/7])
    if(i&&k){
     let col=i===5?0x6c7270:0x384c3d
     tri(ring[k],ring[k-1],last[k],col,0,concrete)
     if(i>1)tri(last[k],ring[k-1],last[k-1],col,0,concrete,.86)
    }
   }
   last=ring
  }
  for(let i=0;i<56;i++){
   let [x,y,b]=at(Math.sqrt(rng())*.91,i*2.4)
   tree(x,b,6+rng()*16,0,y-1.3)
  }
  if(j===1){
   pole(X,water+h+7,Z,4,14,cream)
   pole(X,water+h+13.5,Z,4.6,.8,red)
   pole(X,water+h+15,Z,2.9,2.31,bulb,1)
   pole(X,water+h+16.3,Z,3.7,.57,iron)
  }
  end()
 }
}
export function boats({box,quad,pole,end,tri}){
 const part=()=>end(0,0,0,0,false)
 const boats=hulls.map(c=>{
  box(0,.42,0,3.12,1.55,8.65,c)
  box(0,1.19,0,3.33,.26,8.95,cream)
  for(let k of [-1,1]){
   quad([k*1.56,1.35,4.31],[0,1.67,6.32],[0,-.49,5.31],[k*1.56,-.35,4.31],c)
   tri([k*1.56,1.35,4.31],[0,1.67,6.32],[0,1.35,4.31],cream)
   box(k*1.6,.49,-.6,.16,.22,7.34,iron)
   for(let j=-2;j<=2;j++)pole(k*1.62,.64,j,.29,.83,0xe9aa48)
   pole(k*1.08,3.83,-1.22,.095,5.21,zinc,0,k*.17)
  }
  box(0,2.28,1.83,2.46,2,3.47,cream);box(0,2.86,1.83,2.54,.84,3.56,0x2c414f)
  box(0,3.37,1.83,2.87,.19,3.78,cream)
  for(let j=-1;j<=1;j++)box(.79*j,2.86,3.61,.68,.67,.07,bulb,2)
  pole(0,4.88,1.66,.094,3.88,iron);box(0,5.72,1.66,1.7,.087,.08,iron)
  pole(0,6.91,1.66,.21,.19,bulb,1)
  return part()
 })
 const wakes=[]
 for(let k=0;k<4;k++){
  for(let j=0;j<108;j++){
   const s=j%2?1:-1,z=-20-(j*7.11+k*2.1)%40,x=s*(5.1-(z+20)*.27+1.56*sin(j*99))
   tri([x,.059,z],[x+s*(.58+.38*cos(j)),.045,z-.92],[x+s*.65,.041,z-3.68],j%3?0xb8d2dd:0x9bbcc8)
  }
  wakes.push(part())
 }
 const gulls=[]
 for(let i=-2;i<=2;i++){
  for(let s of [-1,1]){
   tri([0,0,.35],[s*.61,.23+i*.21,.12],[0,0,-.34],cream)
   tri([s*.61,.23+i*.21,.12],[s*1.13,.04+i*.39,-.19],[0,0,-.34],0xd1d5cf)
   tri([s*1.13,.04+i*.39,-.19],[s*.94,.065+i*.32,-.236],[s*.84,.17+i*.29,-.013],slate)
  }
  gulls.push(part())
 }
 pole(0,.22,0,1.29,.64,red);pole(0,1.28,0,.52,1.71,cream);pole(0,2.21,0,.34,.35,0xff5728,1)
 return {boats,gulls,wakes,buoy:part()}
}

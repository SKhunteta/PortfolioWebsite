import {foodById,packagedFood} from './regionalFood.js'
import {foodType,storeFrame} from './groceries.js'
const ink=0x223a3a,cream=0xffedcb,glass=0x7cafa3,light=0xffe2a4
const goods=[0xc65337,0xf8c769,0x478880,0xf5edc6,0x81a848,0x8685a6,0xe88a43]
const {ceil,min}=Math
// A dedicated panel keeps both lines legible after the street sign cache fills.
export function warehouseSign(c,w,h){
 c.fillStyle='#fff'
 c.fillRect(0,0,w,h)
 c.textAlign='center'
 c.fillStyle='#c91630'
 c.font='italic 900 100px Arial'
 c.fillText('COSTCO',w/2,80,w-28)
 c.fillStyle='#124983'
 c.font='italic bold 40px Arial'
 c.fillText('W H O L E S A L E',w/2,119,w-28)
}
// The same geometry supplies the editor preview and on-foot collisions.
export function groceryScene(p,id,api,citySite,preview=false){
 const {box,sign,wall,flat,wood,concrete,block}=api
 const frame=storeFrame(p,citySite)
 const {side:S,front:F,back:B}=frame
 const f=foodType(p,id),large=f.radius>50,warehouse=f.warehouse
 const brand=warehouse?0x16457b:large?0x214c65:0x1b604d,accent=warehouse?0xd42334:large?0xf1ab40:0xedc694
 const color=warehouse?'#16457b':large?'#163f58':'#184b3f'
 const depth=F-B,mid=(F+B)/2,height=warehouse?7.1:large?5.15:4.12
 const barrier=(x,z,w,d,...top)=>{if(!preview)block(...frame.block(x,z,w/2,d/2),...top)}
 function fixture(x,z,w,d,h,c,t=0){
  box(x,.105+h/2,z,w,h,d,c,0,t)
  barrier(x,z,w,d,.105+h)
 }
 // Timber or steel fascia, transom, clerestory and striped canvas shade.
 flat(0,.075,0,p.w,p.d,0xc2b7a0,5,concrete,4,4)
 flat(0,.106,mid,S*2,depth,warehouse?0xb9b8b2:0xe8dabd,0,warehouse?concrete:wood,S*.52,depth*.35)
 box(0,height,mid,S*2+.44,.27,depth+.45,ink)
 box(0,height+.18,mid,S*2-.24,.13,depth-.29,0x829397,0,concrete)
 box(0,height+.62,B+2,2.48,.79,1.56,0x718183)
 for(let i=-2;i<=2;i++)box(i*.44,height+.64,B+2.8,.29,.45,.045,ink)
 for(let k of [-1,1]){
  fixture(k*S,mid,.2,depth,height,large?0xb9c5be:0xb67849,large?concrete:wood)
  for(let z=B+.42;z<F;z+=2.1)box(k*(S+.12),height/2,z,.16,height,.17,brand)
  const span=S-1.24
  fixture(k*(1.24+span/2),F,span,.2,.54,brand)
  wall(k*(1.24+span/2),2.69,F,span,.51,glass,4)
  for(let j=0;j<=ceil(span/1.72);j++)box(k*(1.24+j*span/ceil(span/1.72)),1.67,F,.1,3.34,.23,ink)
  box(k*1.21,1.48,F,.14,2.98,.34,accent)
  box(k*(S-.33),1.46,F+1.7,.14,2.92,.14,ink)
  barrier(k*(S-.33),F+1.7,.14,.14)
 }
 fixture(0,B,2*S,.23,height,warehouse?0xc8cbc6:brand,warehouse?concrete:0)
 if(warehouse){
  box(0,3,B+.13,2*S,.89,.05,brand)
  wall(0,4.66,B+.16,5.2,1.3,0xffffff,9,api.warehousePanel)
 }
 box(0,3.01,F+.8,S*2+.16,.16,2.09,ink)
 for(let j=0;j<26;j++)box((j-12.5)*S/13,3.14,F+.82,S/13,.12,1.98,large?brand:j%2?cream:brand)
 box(0,2.93,F+1.82,S*2,.23,.11,large?accent:brand)
 if(warehouse){
  // Raised warehouse frontage with a red canopy and a two-line sign.
  box(0,5.05,F,2*S+.23,3.94,.38,0xe2e1da,0,concrete)
  box(0,6.94,F+.22,2*S+.34,.26,.18,accent)
  box(0,3.4,F+1.76,2*S,.65,.21,accent)
  if(api.name)sign(0,3.4,F+1.88,7,.62,api.name,'#b81c2e','#ffffff')
  box(0,5.29,F+.28,12.2,3.02,.24,brand)
  wall(0,5.29,F+.42,11.88,2.82,0xffffff,9,api.warehousePanel)
  for(const k of [-1,1]){
   box(k*S*.82,4.98,F+.22,.29,3.76,.15,brand)
   fixture(k*1.75,F+1.62,.21,.21,.94,accent)
  }
 }else{
  box(0,3.32,F+1.76,min(large?10.4:7.65,2*S),.98,.21,brand)
  box(0,3.64,F,2*S+.23,1.17,.41,brand)
  sign(0,3.32,F+1.876,min(large?10:7,S*1.79),.96,api.name||(large?'S O U N D   F O O D S':'ALDER   GROCERY'),color,'#fff1ce',!large)
  if(large){
   box(0,4.61,F,2*S,.87,.25,ink)
   for(let j=-5;j<=5;j++)box(j*S/5.5,4.59,F+.14,S/5.5-.11,.66,.05,light,2)
  }
 }
 for(const k of [-1,1])box(k*S*.53,2.89,F+.92,S*.73,.06,.13,light,1)
 for(let j=-1;j<=1;j++)box(j*S*.64,height-.21,mid,.22,.13,depth*.78,0xfff2d4,1)
 // Refrigerated back wall. Each door has a frame, handle and stocked shelves.
 const doors=large?8:5,cw=(S*2-.65)/doors
 fixture(0,B+.59,S*2-.6,.98,2.52,ink)
 for(let j=0;j<doors;j++){
  const x=(j-(doors-1)/2)*cw
  const local=foodById[['ellis','rainshadow','glacier','narrows','alderton'][j]]
  if(local)sign(x,2.48,B+1.26,cw-.08,.25,local.name,local.color,'#fff1cb',true)
  box(x,1.53,B+1.1,cw-.09,2.04,.044,0x588188)
  box(x,2.47,B+1.18,cw-.15,.052,.074,light,1)
  for(let r=0;r<4;r++){
   box(x,.58+r*.47,B+1.17,cw-.15,.06,.13,cream)
   for(let k=-1;k<=1;k++){
    const u=x+k*cw*.27
    if(local&&r===2){
     packagedFood(local,u,.61+r*.47,B+1.23,api)
     continue
    }
    box(u,.79+r*.47,B+1.16,cw*.23,.32,.1,goods[(r+j+k+1)%7])
    wall(u,.78+r*.47,B+1.22,cw*.15,.077,cream)
    if(r%2)box(u,.96+r*.47,B+1.16,cw*.09,.043,.07,ink)
   }
  }
  box(x+cw*.42,1.5,B+1.25,.045,.69,.052,cream)
 }
 sign(0,2.99,B+.17,min(S*1.69,warehouse?5.15:7.5),.56,large?'FRESH   /   DAIRY   /   FROZEN':'FRESH   /   CHILLED',color,'#fff3d6')
 // Leave a continuous central route and cross aisles at both ends.
 const rows=large?4:2,len=depth-5.46
 for(let j=0;j<rows;j++){
  const x=(j-(rows-1)/2)*S*1.6/rows,z=mid+.04
  fixture(x,z,1.02,len,1.4,0x785036,wood)
  for(let l=0;l<3;l++){
   const y=.39+l*.45
   box(x,y,z,1.19,.065,len+.06,cream)
   for(let i=0;i<6;i++){
    const h=.19+((j+i+l)%3)*.063
    const v=z+len*(i-2.5)/6,batch=ceil(len/2.7)
    const c=goods[(i+j*4+l*2)%7]
    for(let k=0;k<batch;k++){
     const at=v+(k-(batch-1)*.5)*len/(6*batch)
     box(x,y+.03+h/2,at,1.1,h,len/(6*batch)-.018,c)
     box(x,y+.03+h*.58,at,1.114,h*.31,len/(8*batch),cream)
    }
    box(x,y-.014,v,1.21,.056,.143,0xf8dc87)
   }
  }
  box(x,1.55,z,1.14,.09,len+.04,ink)
  if(j===0||j===(large?2:1)){
   const r=j===0?foodById.longwater:foodById.soundcoffee
   const edge=z+len/2
   sign(x,1.39,edge+.044,1.14,.24,r.name,r.color,'#fff1cb',true)
   for(const k of [-1,1])packagedFood(r,x+k*.23,1.595,edge-.19,api)
  }
  if(warehouse){
   // Stacked cases on orange pallet beams above the picking shelves.
   const bays=ceil(len/3)
   for(let n=0;n<=bays;n++)for(const k of [-1,1])
    box(x+k*.56,2.29,z+len*(n/bays-.5),.09,4.42,.09,brand)
   for(let l=0;l<2;l++){
    const y=1.7+l*1.43
    box(x,y,z,1.21,.15,len,0xe66522)
    for(let n=0;n<bays;n++){
     const v=z+len*((n+.5)/bays-.5)
     box(x,y+.63,v,1.01,1.09,len/bays-.17,(j+n+l)%2?0xc59b6d:0xe0c398)
     box(x,y+.64,v,1.03,.26,len/bays-.16,goods[(j+n+l)%7])
    }
   }
  }
  if(large){
   const sz=z+len*.5+(warehouse?.11:0)
   if(!warehouse)box(x,2.88,sz,.041,2.24,.041,ink)
   box(x,2.4,sz,1.07,.37,.078,brand)
   sign(x,2.41,sz+.046,1.01,.25,['01 BREAD','02 GRAINS','03 COFFEE','04 SNACKS'][j],color,'#ffe8ae')
  }
 }
 // Produce bins under the windows and a staffed checkout across the entry.
 const x=-S*.63,z=F-1.27
 fixture(x,z,2.34,1.34,.79,0xb77442,wood)
 for(let i=-1;i<=1;i++){
  box(x+i*.76,.94,z,.73,.19,1.22,0xe4b575)
  for(let k=0;k<4;k++)for(let j=-1;j<=1;j++)
   box(x+i*.76+j*.213,1.1+.045*((k+j+1)%2),z+(k-1.5)*.267,.194,.19,.235,[0xd14832,0xf29e3f,0x7dba47][i+1])
 }
 const till=S*.56
 fixture(till,z,2.13,1.03,.91,brand)
 box(till,1.04,z,2.2,.1,1.09,cream)
 box(till-.5,1.28,z,.55,.42,.27,ink)
 box(till-.5,1.31,z+.147,.47,.27,.03,0x98ccc4,1)
 for(const k of [-1,1])box(till+k*.93,(height+2.48)/2,z,.036,height-2.48,.036,ink)
 box(till,2.41,z,2.3,.43,.09,brand)
 sign(till,2.42,z+.054,2.14,.35,'CHECKOUT',color,'#fff1cc')
 return frame
}

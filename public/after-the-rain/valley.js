import {streetWorks,workZone} from './rail.js'
import {trim} from './plots.js'
import {ice} from './ice.js'
import {alder} from './alder.js'
import {foxglove} from './foxglove.js'
import {stillwater} from './stillwater.js'
import {portellis} from './portellis.js'
export const routes=['','','Orchard Road','Upper Valley','Mill River','Coast Road']
export const dayTrips=['','','Alder Flats','Foxglove','Stillwater','Port Ellis','Bellhaven','Spruce Narrows']
export const valleyStop=[-11,12]
export function valley(a){
 const {rail,stage,project,estates,id,age,box,flat,wall,quad,tri,ball,pole,facade,sign,tree,lamp,bench,table,wood,concrete,brick,paving,asphalt,white,steel,warm,black,gold,win,stampMesh,end,rand,pick,block,landmark}=a
 const {sin,cos,PI}=Math,cedar=0xb57847,green=0x264e48,grey=0x797975
 const name=dayTrips[id],left=id===5?-72:id===4?-128:-165
 function field(x,z,w,d,color=0x70854a){
 flat(x,-.026,z,w,d,0x846344,0,concrete,w*.3,d*.3)
 for(let j=-w/2+.5;j<w/2;j+=1.28){
 let y=.25+rand()*.38,c=color+Math.floor(rand()*12)*0x010100
 const cuts=a.cleared.filter(([u,,w])=>Math.abs(u-x-j)<w+.53).map(([,v,,h])=>[v-h,v+h])
 if(a.snow){y*=.67;c=0xc1cbd2+Math.floor(y*43)*0x010101}
 for(const [lo,hi] of trim(z-d/2,z+d/2,cuts)){
 for(let k of [-1,1])quad([x+j-.51*k,0,lo],[x+j-.51*k,0,hi],[x+j,y,hi],[x+j,y,lo],c,0,concrete,(hi-lo)*(a.snow?.33:.7),1,k<0?.81:1)
 }
 }
 end()
 }
 function house(x,z,angle=0,mat=1,scale=1){
 facade(x,z,angle,()=>{
 stampMesh('house',{siding:[0xd9cfbc,0xe9d2ab,0xc4d1be,0x525d66][mat],mat},scale,scale,scale)
 flat(0,.021,6.68*scale,1.55,5.3*scale,0xb3a99e,5,paving,1,3)
 box(4.6*scale,.56,6.45*scale,.11,1.1,.11,steel);box(4.6*scale,1.16,6.45*scale,.36,.29,.51,green)
 tree(-5.28*scale,4.9*scale,5+rand()*3,mat%3)
 })
 block(x,z,scale*4.53,scale*4.53);end()
 }
 // Show work in the protected right of way while the coach stop is still in use.
 const phase=a.railPhase??-1
 function viaduct(z){
 if(!rail&&phase===0){
  box(-11,.64,z,.07,1.28,.07,white)
  box(-10.82,1.15,z,.36,.24,.04,0xf47725)
  return
 }
 if(rail||phase>=2){
 box(valleyStop[0],6.87,z,4.12,.72,24.03,0x918f88,0,concrete)
 for(let k of [-1,1]){
 box(-11+k*.84,7.34,z,.14,.16,24,steel)
 box(-11+1.99*k,7.43,z,.14,.51,24,0x637577)
 }
 }
 box(-11,3.29,z,1.18,6.58,1.16,0xb1aaa0,0,concrete)
 box(-11,6,z,3.23,1.12,1.16,0xb1aaa0,0,concrete)
 if(z<120)block(-11,z,.61,.61)
 }
 function road(z){
 const wide=a.highway&&z>=168
 flat(0,.005,z,wide?13:10,24.01,white,6,asphalt,2,4.8)
 if(wide){
  box(0,.32,z,.36,.64,24,0xadaea2,0,concrete)
  for(const k of [-1,1]){
   flat(.34*k,.019,z,.13,24,0xf3c976)
   for(let i=-10;i<12;i+=6)flat(3.26*k,.019,z+i,.13,3,white)
   if(z===216||z===456)facade(7.1*k,z,k===1?0:PI,()=>{
    box(0,2.85,0,.15,5.7,.16,steel)
    box(-3.36,5.64,0,6.88,.21,.21,steel)
    sign(-3.45,5.28,.14,5.9,1.3,'HIGHWAY  '+a.highway,'#1e594d')
   })
  }
 }else for(let i=-10;i<12;i+=4)flat(0,.019,z+i,.122,2.35,0xf3c976)
 for(let k of [-1,1])flat((wide?6.25:4.41)*k,.019,z,.12,24,white)
 if((rail||phase>=0)&&z>=0)viaduct(z)
 }
 function terrain(x0,x1,z0,z1){
 flat((x0+x1)/2,-.078,(z0+z1)/2,x1-x0,z1-z0,0x73834e,0,concrete,(x1-x0)*.16,(z1-z0)*.16)
 }
 if(id===5){flat(-1372,-.33,0,2600,3600,0x304956,7);end().tidal=true}
 if(id===4){
 terrain(left,32,-112,63);terrain(49,900,-112,63);terrain(left,900,-900,-112);terrain(left,900,63,132)
 terrain(-940,-180,-900,1100)
 terrain(-180,left,-900,-520);terrain(-180,left,520,1100)
 }else terrain(left,260,-310,665)
 end().base=true
 if(id===4){
  terrain(left,900,132,1100)
  const extra=end();extra.approach=extra.base=true
 }
 for(let z=-144;z<128;z+=24){
 road(z)
 for(let k of [-1,1]){
 flat(k*6.5,.052,z,3,24,white,5,paving,1,5)
 if(z!==-24&&z!==48){
 lamp(k*5.39,z,4.3)
 box(k*5,.038,z,.12,.15,15.2,grey)
 }
 if(z!==-24&&z!==48&&z!==0){
  const height=6+rand()*2
  if(a.parkingCurb!==2||![-96,-72,24].includes(z))tree(k*7.58,z+3.71,height,(z/24+9)%3)
 }
 }
 end()
 }
 for(let z of [-21,57]){
 const start=id===4?-355:left,finish=id===4?290:205
 let midpoint=(start+finish)/2,w=finish-start
 flat(midpoint,.065,z,w,9,white,6,asphalt,w/5,2)
 for(let k of [-1,1]){
 flat(midpoint,.071,z+4.85*k,w,1,white,5,paving,w/4,1)
 for(let j=-4;j<=4;j++)flat(j,.081,z+3.47*k,.55,1.52,0xfff2d7)
 }
 for(let i=start+2;i<finish;i+=5)if(Math.abs(i)>7)flat(i,.075,z,2.5,.11,0xe6bd65)
 }
 for(let i=-4;i<=4;i++)flat(i,.085,13,.49,2.35,white)
 end()
 // Roads continue through the new east lots.
 flat(156,.005,0,10,224,white,6,asphalt,2,45)
 for(let k of [-1,1]){
  flat(156+5.5*k,.046,0,1,224,white,5,paving,1,56)
  for(let z=-103;z<112;z+=14){
   if(Math.abs(z+21)<7||Math.abs(z-57)<7)continue
   lamp(156+5.6*k,z,4)
   if(k>0)flat(156,.02,z,.14,3,0xf3c976)
  }
 }
 landmark('East road',151,9)
 end()
 // Fir breaks separate the agricultural valley from the sound.
 for(let k of [-1,1]){
 for(let j=0;j<7;j++){
 for(let i=0;i<12;i++){
 let x=(k>0?203:127)+rand()*18,z=-133+j*39+i*3.3
 if(k===1||id!==5){
 const height=10+rand()*22
 if(id!==4||k>0&&Math.abs(z-57)>7&&Math.abs(z+21)>7)tree(k*x,z,height,0)
 }
 const north=-124-rand()*29,h=10+rand()*20,xNorth=-124+j*40+i*3.4
 if(id!==5&&(id!==4||Math.abs(xNorth)>9&&(xNorth<18||xNorth>58)))tree(xNorth,north,h,0)
 }
 end()
 }
 }
 ;[alder,foxglove,stillwater,portellis][id-2]({...a,house,field})
 ice(a)
 a.quietScene({...a,house,field})
 // Council green, street market and the rail stop
 landmark(rail?name+' station':'Coach stop',-6.7,12)
 landmark('Station green',-31,30)
 flat(-25,-.012,15,33,62,0x90a15a,0,concrete,8,17)
 flat(-16,.039,12,17,8.7,white,5,paving,4,2)
 for(let j=0;j<5;j++)tree(-40,-7+j*13,8+rand()*6,j%3)
 for(let z of [-6,27,44])lamp(-19.5,z,4)
 if(streetWorks(phase)&&a.keepOpen){
  // Fence the excavation on the station side of the footway.
  for(const [from,to] of [[-6,9],[16,30]]){
   for(let z=from;z<=to;z+=3)box(-9,.62,z,.12,1.24,.12,steel)
   box(-9,.64,(from+to)/2,.08,1,to-from,0x207564)
   box(-9,1.13,(from+to)/2,.1,.08,to-from,white)
  }
  facade(-8.9,5,PI/2,()=>sign(0,.68,0,3.8,.6,'SHOPS OPEN','#175444'))
 }else if(streetWorks(phase)){
  // Keep the crosswalk and both running lanes clear.
  for(let z=workZone.north;z<=workZone.south;z+=4){
   if(Math.abs(z-13)<2)continue
   box(-4.48,.09,z,.51,.14,.51,black)
   box(-4.48,.43,z,.24,.62,.24,0xf16b29)
   box(-4.48,.59,z,.25,.13,.25,white)
  }
  for(const [z,angle] of [[workZone.north,0],[workZone.south,PI]]){
   box(-5.35,1.06,z,.09,2.1,.09,steel)
   facade(-5.35,z,angle,()=>sign(0,2.07,0,2.4,.77,'S L O W','#f18b32','#172026'))
  }
 }
 if(phase>=0){
  landmark('Rail construction',-13.5,17)
  for(const z of [1,22,27]){
   for(const x of [-16.5,-13.5])box(x,.52,z,.1,1,.12,steel)
   box(-15,.82,z,3.5,.32,.14,0xe6782e)
   for(let k=-3;k<=3;k++)box(-15+.5*k,.82,z,.23,.324,.15,white)
  }
  facade(-13.6,17,PI/2,()=>sign(0,1.75,0,4,.7,['SURVEY','PIER WORK','TRACK WORK','TESTING'][phase],'#91421d'))
  box(-13.6,.76,17,.11,1.5,.11,steel)
 }
 if(rail||phase>=2){
 box(-15.05,7.4,valleyStop[1],4.45,.75,37,0xa09c93)
 flat(-13.36,7.79,12,.43,36.8,gold)
 box(-15.5,11.41,12,6.46,.24,26,green)
 for(let i=-12;i<=12;i+=4){
 box(-16.95,5.66,12+i,.3,11.3,.32,cedar)
 box(-15.45,11.12,12+i,6,.32,.24,cedar)
 box(-15.45,10.89,12+i,3,.09,.14,warm,1)
 box(-17.22,8.72,12+i,.11,.12,4.1,steel)
 }
 for(let z of [4,20])facade(-16.66,z,PI/2,()=>sign(0,9.76,0,5.58,.84,name.toUpperCase(),'#193b37'))
 box(-15.62,3.5,8,2.48,7,2.65,steel)
 block(-15.62,8,1.24,1.33)
 if(rail)facade(-14.34,8,PI/2,()=>{wall(0,1.34,0,1.86,2.68,0x8a9997);sign(0,2.96,.03,2.51,.45,'L I F T   /   0 1')})
 for(let k of [-1,1])box(-11+1.08*k,7.87,-10,.24,1.5,.44,0xb04532)
 }
 if(!rail){
 box(-9.44,2.98,11,3.5,.16,9.2,green)
 for(let k of [-1,1])box(-10.5,1.49,11+k*4,.18,3,.18,cedar)
 facade(-10.35,11,PI/2,()=>{bench(0,.22);sign(0,2.2,0,5,.7,name.toUpperCase(),'#193b37')})
 }
 facade(-8,21,PI/2,()=>{
 for(let x of [-2.2,2.2])box(x,1.49,0,.15,3,.15,cedar)
 sign(0,2.39,.1,5.75,1.03,name.toUpperCase(),'#244942','#fbe2b1',true)
 sign(0,1.56,.1,4.5,.51,rail?'S O U N D   L I N E':'R O U T E    /    0 2')
 })
 end()
 a.paths(a)
 if(project===1){
 for(let i=0;i<8;i++)tree(-23-i%4*4.5,-7+Math.floor(i/4)*5,6.4,i%3)
 bench(-28,3)
 }else if(project===3){house(-26,-5,0,1,.87);house(-36,-5,0,2,.84)}
 a.marketScene(a);a.schoolScene(a);a.bakeryScene(a)
 // A forested channel lies between the mainland and the outer islands.
 if(id===5){
 for(let [cx,cz,rx,rz,h] of [[-268,144,48,68,24],[-423,-138,76,72,39],[-635,-84,51,145,53],[-798,288,178,60,79],[-1097,-182,95,390,151],[-544,-572,329,109,165],[-254,-420,56,78,32],[-196,364,82,67,31]]){
 let last=[]
 for(let ring=0;ring<=6;ring++){
 let row=[]
 for(let i=0;i<=38;i++){
 const angle=(i%38)*PI/19,v=ring/6,u=v*(1+.068*sin(5*angle)+.053*sin(11*angle+cx))
 const x=cx+rx*u*cos(angle),z=cz+rz*u*sin(angle),y=-3+h*(1-v**1.56)*(1+.17*v*sin(angle*4)+.15*v*cos(angle*11+cz))
 const point=[x,y,z];row.push(point)
 if(i&&ring){
 const rock=ring===6?0x565652:0x254036
 quad(last[i-1],last[i],row[i],row[i-1],rock,0,concrete,4,3,.91+.18*sin(angle*3))
 if(ring<6&&y>0&&i%2===0)tree(x,y*.018+z,9+rand()*14,0,y-1)
 }
 }
 last=row
 }
 end()
 }
 }
 // The route corridor is spatially batched and culled outside the journey.
 for(let z=144;z<=552;z+=24){
 road(z)
 for(let k of [-1,1]){
 let x=k>0?(a.highway?8.4:6):-16
 if(z%48===0){
 pole(x,4,z,.169,8,0x604436)
 box(x,7.42,z,3,.13,.17,cedar)
 for(let i of [-1,1])box(x+i,7.57,z+24,.028,.024,48,black)
 }
 for(let i=0;i<3;i++)tree(x+k*(2+rand()*9),z+i*7-6,6+rand()*12,0)
 if(k<0&&id===5)continue
 if(z%72===0){
 for(let j=0;j<9;j++)tree(k*(42+rand()*41),z+rand()*15,13+rand()*16,0)
 }else if(z%72===24&&k===1){
 box(38,4,z,18,8,13,id===2?0xa74832:0x885f39,0,wood)
 box(38,8.1,z,19,.33,14,steel)
 pole(52,7,z,7,14,0xa6a9a1)
 ball(52,14,z,7,3,7,steel)
 }else flat(k*53,0,z,56,23,0x94a35c,0,concrete,15,6)
 }
 end().approach=true
 }
}

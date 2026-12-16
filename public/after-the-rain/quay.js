import {overhead,outerLanes} from './streetlife.js'
const {PI,abs,round}=Math
// The seawall and the three outer railings also frame the map and camera.
export const cityLimits={west:-64.9,north:-274,east:296,south:160}
export const publicPiers=[-4,33]
export const cityTrack={x:-11,from:cityLimits.north-10,to:184}
export const cityStops=[12,-65].map(z=>[cityTrack.x,z])
// The street line stays fixed as depth changes. Setback translates both walls.
export const parcelDepth=site=>site.x===19?17:14
export const siteFront=(site,p)=>(p.style<4?parcelDepth(site):p.d)/2-(p.set||0)
export const siteX=(site,p)=>site.x+Math.sin(site.angle)*(siteFront(site,p)-p.d/2)

// Sideways distance is positive to the right when facing the building.
// Parcel centres, road edits and assessments stay fixed. A split reserves
// the north end until applySplits moves the address itself at handover.
export function siteZ(site,p){
 if(p.split&&p.style<4&&!site.frontage&&p.w<=10)return site.z-(18-p.w)/2
 return p.sideShift?site.z-Math.sin(site.angle)*p.sideShift:site.z
}
export const drivewayX=p=>p.sideShift>0?-6.32:6.32

// The street view and the cartographic pass supply different drawing primitives.
export function quay({box,flat,wall,quad,ball,pole,facade,sign,tree,lamp,bench,
 wood,concrete,paving,asphalt,white,steel,warm,black,gold,win,end,rand,pick,reset,block}){
function tower(x,z,w,d,h,s){
 // The pilasters project 34 cm beyond the facade.
 block(x,z,w/2+.34,d/2+.34)
 const basin=z< -109&&x<56,glass=x>=56
 const col=pick(glass?[0x638799,0x6d98a5,0x496c85,0x90afba,0xb3bfc3]:
  basin?[0x495662,0x844939,0x50585b,0x7f776f,0x726760]:[0xb68c72,0x99614b,0xab9c85,0x875441,0xb3a695])
 box(x,h/2,z,w,h,d,col)
 for(let k=0;k<4;k++)facade(x,z,k*PI/2,()=>{
 let a=k%2?d:w,b=(k%2?w:d)/2
 wall(0,h/2,b+.07,a-.48,h-.52,glass?white:basin?0xc1c7c9:0xead6b4,2,win[glass?1:0],round(a/2.65)/8,round(h/3.52)/8,rand(),rand())
 for(let j=0;j<=s%4;j++)box(-a/2+a*j/(s%4+1),h/2,b+.14,.48,h,.4,col)
 if(s%4==0)for(let j=2;j<h;j+=6.7)box(0,j,b+.24,a+.37,.25,.43,col)
 // Recessed service doors and a lit canopy facing the lane.
 if(k===(s%2)*2){
  box(0,1.42,b+.15,2.42,2.84,.2,steel)
  for(const side of [-1,1])wall(side*.56,1.48,b+.26,1.01,2.26,0x668082,4)
  box(0,3.08,b+.85,3.64,.19,1.88,black)
  box(0,2.96,b+1.32,2.37,.065,.19,warm,1)
 }
 if(h>70&&s%3==0)box(0,h-1,b+.11,a,.21,.28,0xffdf9d,1)
 })
 box(x,h+1.6,z,w*.65,3.2,d*.73,steel)
 if(!glass&&!basin)box(x,h-.4,z,w+1.3,1.67,d+1.27,0xd2bd98)
 if(basin)box(x,h-2,z,w+.62,.86,d+.62,0xc27448)
 if(h>70){pole(x,h+7,z,.22,14,steel);pole(x,h+14,z,.56,.8,0xff513b,1)}
 end().tower=true
}
function environment(){
 reset(45657)
 // Leave through lanes between rows, a clear waterfront and the rail corridor.
 // Keep the seeded height and facade variations from the original skyline.
 for(let i=-3;i<9;i++)for(let j=0;j<5;j++){
  const x=(i===-3?-47:i===-2?-25:18+(i+1)*29)+rand()*2-1,z=-128-j*32+rand()*2-1
  tower(x,z,17+rand()*(i< -1?1:6),18+rand()*6,19+rand()*(j?148:54),i+8+j)
 }
 for(let j=0;j<10;j++)for(let k=0;k<4;k++)tower(180+k*31,-92+j*26,17+rand()*8,16+rand()*6,12+rand()*(k?84:36),j+k)
 for(let j=-2;j<3;j++)for(let k=0;k<3;k++)tower([-47,-25,16,39,68][j+2],76+k*33,(j<0?16:j===0?12:19)+rand()*(j<0?2:5),16+rand()*10,14+rand()*56,j+4+k)
 flat(135,-.13,0,402,650,white,6,asphalt,20,28)
 end().base=true
 flat(-580,-1.45,0,1028,1900,0x364e59,7)
 end().tidal=true
 outerWalks()
 box(-65.91,-.87,-57,.32,1.84,436,steel)
 for(let i=-40;i<=35;i++){
 let z=i*3.4
 if(abs(z+41)<5.9||abs(z+78)<4.5||publicPiers.some(v=>abs(z-v)<5.6))continue
 if(i!==4)pole(-65.35,.53,z,.085,1.12,steel)
 if(i!==4)for(let k=0;k<4;k++)box(-65.35,.27+k*.27,z,.043,.04,3.44,steel)
 if(i%4==0){lamp(-63,z+(i===4?3:0));tree(-58,z+(i===4?3:0),8+rand()*5,0)}
 if(i%4==1)facade(-62,z,-PI/2,()=>bench(0,0))
 if(i%12==6)end()
 }
 for(const z of [-78,-41,...publicPiers]){
 box(-83,-.57,z,35,.56,8,0x88715b,0,wood)
 for(let j=0;j<8;j++)for(let k of [-1,1])pole(-69-j*4,-.85,z+k*4,.53,2.48,0x43382c)
 if(publicPiers.includes(z)){
  flat(-82.5,.035,z,35,8,0xb6926b,0,wood,14,3)
  for(const side of [-1,1]){
   box(-83,.92,z+side*3.9,35,.11,.12,steel)
   for(let i=0;i<9;i++)box(-68-i*4,.5,z+side*3.9,.12,.98,.12,steel)
   lamp(-99,z+side*3.4,3.4)
  }
  box(-100.42,.92,z,.12,.11,7.9,steel)
 }
 }
 for(let i=0;i<3;i++){
 let z=-129-i*21
 box(-96,0,z,62,2,20,steel);box(-98,13,z,2.6,25,3,0xca6437);box(-105,26,z,44,1.7,1.53,0xde8143)
 for(let j=0;j<5;j++)box(-82,j*2.55+2,z,12,2.4,3,pick([steel,0x9d4b37,0xc49961]))
 }
 end()
}
function outerWalks(){
 const {west,north,east,south}=cityLimits
 // Paving follows the outside of the old grid. Keep the streets themselves
 // clear for carriageway changes and the two covered approaches.
 function apron(l,t,r,b){
  flat((l+r)/2,.012,(t+b)/2,r-l,b-t,white,5,paving,(r-l)/5,(b-t)/5)
 }
 apron(-66,north,east,-105)
 apron(162,-105,east,55)
 apron(-66,55,east,south)
 // Carry the road through the two portals under the elevated line.
 for(const [a,b] of [[north,-105],[55,south]]){
  flat(0,.017,(a+b)/2,10,b-a,white,6,asphalt,2,(b-a)/5)
  for(let z=a+3;z<b-1;z+=5)flat(0,.029,z,.09,2.4,0xe1be68)
 }
 for(const [l,r,z] of outerLanes){
  const lamps=z< -105?[-36,61.5,148.5,235.5]:l>161?[165,258]:[-36,26,82,159]
  flat((l+r)/2,.024,z,r-l,2,0x9ba198,5,paving,(r-l)/4,1)
  for(const x of lamps)if(x>l&&x<r)lamp(x+1.6,z+1.6,3.8)
 }
 end()
 // A garden between the southern residential blocks and Eastbank.
 for(const x of [99,139])for(const z of [76,109,142]){
  flat(x,.032,z,31,24,0x688158,0,concrete,6,5)
  for(const side of [-1,1]){
   for(const u of [-10,0,10])tree(x+u,z+side*8,7+((x+u+z)%5),u?0:1)
   bench(x+side*6,z+side*11)
  }
  end()
 }
 // Low parapets mark the end of the promenade. The west side already
 // has a rail along the original quay and breaks for the piers.
 function rail(x,z,w,d){
  box(x,.51,z,w,1.02,d,0x818d89,0,concrete)
  box(x,1.06,z,w+.04,.1,d+.04,steel)
 }
 rail((west+east)/2,north-.36,east-west+1,.22)
 // Keep the southern road and both verges clear when a streamed route
 // continues beyond the Quay. Preserve the boundary in the local view.
 for(const [a,b] of [[west-.5,-10],[10,east+.5]])rail((a+b)/2,south+.36,b-a,.22)
 rail(east+.36,(north+south)/2,.22,south-north)
 rail(west-.45,-206,.22,136)
 rail(west-.45,140,.22,40)
 end()
 rail(0,south+.36,20,.22)
 end().approach=true
}
function roads(streetWidth,parkingCurb=0){
 overhead(0,streetWidth,{pole,box,quad,end})
 let b=streetWidth
 for(let x of [0,51,103,155]){
 for(let z of [-75,-25,25]){
 flat(x,0,z,b*2,50,white,6,asphalt,2,10)
 for(let i=-3;i<=3;i++)flat(x,.015,z+i*4.8,.087,2.6,0xe1be68)
 for(let k of [-1,1]){
 box(x+k*b,.014,z,.22,.122,39.7,0xb5b2a4)
 flat(x+k*(b-.42),.016,z,.135,38.5,0xe3e4d6)
 for(let j of [-1,1])flat(x+k*(b-.71),.028,z+15*j,.46,.84,steel,0,concrete)
 }
 }
 }
 for(let z of [-100,-50,0,50]){
 flat(50,-.02,z,223,10,white,6,asphalt,38,2)
 for(let x=61;x<150;x+=6)if(abs(x-103)>6)flat(x,.019,z,3,.109,0xe5c377)
 for(let j=-9;j<=9;j++)if(abs(j)>1&&abs(j)<8)flat(j*6,.019,z,3,.109,0xe5c377)
 for(let k of [-1,1]){
 for(let x=-b+.66;x<b-.25;x+=1.09)flat(x,.033,z+k*6.78,.58,3.26,0xf4eed9)
 for(let q=-4;q<=4;q++)flat(k*(b+1.95),.034,z+q,3.05,.48,0xe2e6dd)
 flat(k*b*.5,.018,z+k*9.05,b-.6,.28,white)
 pole(k*(b+.55),2.52,z+k*5.37,.129,5.04,steel)
 box(k*(b+.55),3.74,z+k*5.37,.46,1.26,.4,black)
 for(let j=-1;j<=1;j++)ball(k*(b+.55),3.74+j*.39,z+k*5.37+.2,.28,.28,.15,0x272d2b)
 sign(k*(b+.55),4.78,z+k*5.37+.08,2.95,.47,z?'H A R B O R   W Y':'W I L L O W    S T','#174440','#fff0dc')
 }
 }
 for(let z of [-75,-25,25]){
 for(let [left,right] of [[-66,-b],[b,51-b],[51+b,103-b],[103+b,155-b]]){
 flat((left+right)/2,.03,z,right-left,40,white,5,paving,(right-left)/5,8)
 for(let q of [-1,1])box((left+right)/2,.003,z+19.94*q,right-left,.127,.19,0xb5b3ac)
 }
 for(let k of [-1,1])for(let j of [-13,0,13]){
 let x=k*(b+1.21)
 if(j!=0)lamp(x,z+j)
 if(j!=0&&k>0){
  const height=7+rand()*2
  if(parkingCurb!==2){
   tree(x+.97,z+j+2,height,j>0?2:1)
   flat(x+.97,.057,z+j+2,1.3,1.3,black)
  }
 }
 if(j==0&&k<0)bench(x-2,z+j)
 }
 }
 // Darker paving picks out the public cut-throughs, even before a
 // player commissions a pedestrian street here.
 for(const z of [-75,-25,25]){
  for(const [l,r] of [[-60,-b],[b,51-b],[51+b,103-b],[103+b,155-b]])
   flat((l+r)/2,.061,z,r-l,1.8,0xa4aaa5,5,paving,(r-l)/3,1)
 }
 for(let side of [-1,1])for(let z of [-75,-25,25]){
 let x=side*(b-.36)
 for(let i=0;i<3;i++){
 let pos=z-12+i*12
 flat(x,.034,pos,.48,.78,0x202522)
 for(let j=0;j<9;j++)flat(x,.036,pos+.08*j-.32,.45,.026,0x788087)
 }
 }
 for(let i=0;i<400;i++){
 let x=(b+rand()*3)*(rand()<.5?1:-1),z=rand()*132-88
 flat(x,.073,z,.055+rand()*.09,.075,pick([0xc27a32,0xd89443,0xa4502b]))
 }
 end()
}
function station(){
 let col=0x9c9b95
 for(let z=-280;z<176;z+=16){
 box(-11,3.32,z,1.19,6.65,1.5,col,0,concrete)
 box(-11,6.12,z,5.7,.84,1.9,col,0,concrete)
 block(-11,z,.62,.76)
 }
 const mid=(cityTrack.from+cityTrack.to)/2,span=cityTrack.to-cityTrack.from
 box(cityTrack.x,6.85,mid,5.25,.8,span,0x929699,0,concrete)
 for(let u of [-1,1]){
 box(-11+u*.82,7.33,mid,.13,.17,span,steel)
 box(-11+u*2.59,7.35,mid,.17,.78,span,steel)
 box(-11+u*2.63,7.63,mid,.1,.06,span,0xfcd288,1)
 }
 for(let z=-72;z<58;z+=1.4)box(-11,7.24,z,2.7,.11,.24,black)
 for(let [,z] of cityStops){
 box(-15.1,7.38,z,4.6,.77,34,0x989993)
 flat(-13.31,7.78,z,.38,33.9,gold)
 box(-15.37,11.86,z,6.29,.33,36,steel)
 for(let j=-16;j<=16;j+=4){
 box(-16.58,9.72,z+j,.21,4.04,.22,steel)
 box(-15.3,11.51,z+j,5.8,.21,.16,0xb47c4b)
 box(-15.3,11.37,z+j,3.88,.084,.12,warm,1)
 }
 for(let j=-15;j<=15;j+=6){
 box(-17.26,8.31,z+j,.065,1.07,5.87,0x637782,4)
 box(-17.26,8.91,z+j,.09,.085,5.97,steel)
 if(j==-9||j==9)facade(-16.53,z+j,PI/2,()=>{
 bench(0,.08);sign(0,10.02,.14,5.6,.78,z>0?'01    ALDERTON QUAY':'02    NORTH BASIN')
 })
 }
 for(let j=-13;j<16;j+=6){
 box(-10.78,2.22,z+j,.135,4.46,.18,steel)
 box(-8.3,4.26,z+j,6.73,.16,.14,steel)
 box(-8.3,4.12,z+j,4.92,.052,.12,warm,1)
 box(-8.3,4.42,z+j+2.98,6.68,.078,5.93,0x658498,4)
 }
 for(let j=0;j<6;j++)box(-5.09-j*1.2,4.51,z+2,.08,.14,34,steel)
 box(-5.05,4.3,z+2,.14,.34,34,black)
 box(-5.01,4.19,z+2,.08,.045,34,0xffdfa8,1)
 box(-14,3.79,z+3,3.02,7.6,3.2,steel,0,concrete)
 block(-14,z+3,1.51,1.6)
 facade(-12.44,z+3,PI/2,()=>{
 box(0,1.46,0,2.19,2.91,.22,steel);sign(0,3.32,.09,3,.53,'LIFT    /    01')
 box(0,1.5,.13,.04,3,.06,black)
 })
 }
 box(-8.6,3.41,1.2,5.32,.78,.24,black)
 sign(-8.6,3.41,1.33,5.25,.75,'M    Alderton Quay     01','#142629','#ffedcb')
 for(let x of [-10.83,-6.37])pole(x,3.91,1.2,.039,.62,steel)
 for(let [,z] of cityStops){
 for(let u of [-7,7]){
 box(-14.72,10.86,z+u,2.41,.55,.138,black);sign(-14.72,10.86,z+u+.084,2.34,.46,z>0?'01    NORTH BASIN':'01    ALDERTON','#181c1d','#ffbf67')
 }
 for(let k=-16;k<=16;k+=.47)flat(-13.33,7.789,z+k,.24,.04,steel)
 }
 for(let z of [7,16,24,-62]){
 box(-10.2,1.04,z,.71,2.08,.73,steel)
 sign(-10.2,1.62,z+.38,.65,.33,'M   1','#2a6558')
 box(-10.2,1.23,z+.37,.52,.33,.02,0x99cbdd,1)
 }
 end()
}
 return {environment,roads,station}
}

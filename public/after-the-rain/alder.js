// The berry flats. Open packing shed and farm shop at the head of Mill Lane.
export function alder(a){
 const {box,flat,wall,quad,tri,ball,pole,facade,sign,tree,lamp,bench,table,wood,concrete,brick,paving,asphalt,white,steel,warm,black,gold,win,stampMesh,end,rand,pick,block,house,field,stage,estates,rail,project,landmark}=a
 const pi=Math.PI,red=0xab4630,cream=0xe7dabf,tin=0x49585a,cedar=0xb27749
 function gable(w,d,h,slope,tone,col){
 for(let k of [-1,1]){
 let x=k*(w/2+.6),z=d/2+.65
 quad([0,h+slope,-z],[x,h,-z],[x,h,z],[0,h+slope,z],tone,0,concrete,2,4,k>0?1:.85)
 tri([0,h+slope,d/2],[x,h,d/2],[-x,h,d/2],col)
 tri([0,h+slope,-d/2],[x,h,-d/2],[-x,h,-d/2],col)
 box(x,h,0,.14,.23,d+1.5,steel)
 for(let i=0;i<14;i++){
 let u=(i+.5)/14
 box(x*u,h+slope*(1-u),z,.13+w/27,.3,.19,cream)
 }
 }
 box(0,h+slope,0,.21,.18,d+1.54,steel)
 }
 // Porch with a produce counter and cafe seating
 flat(18,.04,9,20,22,white,5,paving,5,5)
 facade(19,9,-pi/2,()=>{
 box(0,2.25,-5.95,15,4.5,.21,red)
 for(let s of [-1,1]){
 box(7.42*s,2.26,0,.2,4.5,12,0xc58250,0,wood)
 box(4.67*s,2,6,5.65,4,.18,steel)
 wall(4.67*s,2.17,6.13,5.38,2.52,0xefccab,4)
 for(let i=0;i<4;i++)box(4.67*s+(i-1.5)*1.18,2.06,6.17,.07,2.78,.07,steel)
 }
 box(0,4.42,0,15.5,.19,12,cedar,0,wood)
 gable(15,12,4.49,3.6,tin,red)
 a.precinct?.arcade(0,8.87,15.12,3.468,.97,3)
 box(0,3.62,7.62,15.1,.22,3.56,0x40554d)
 box(0,3.97,9.376,15.22,.974,.154,0x2f463d)
 sign(0,3.97,9.47,12.19,.946,'A L D E R   •   F A R M   S U P P L Y','#2f463d','#ffebbc',true)
 sign(0,5.86,6.08,3.45,.87,'1 9 3 8','#943722','#fff2d3')
 for(let j of [-7,-2,2,7]){
 box(j,1.8,9.13,.16,3.6,.16,cedar)
 box(j,3.46,8,.16,.22,3,cedar)
 box(j,3.29,8,.99,.063,.17,warm,1)
 }
 for(let x of [-4.8,4.8]){
 box(x,.48,7.26,3.92,.96,1.36,cedar,0,wood)
 for(let k=0;k<5;k++){
 box(x-1.56+k*.78,1.02,7.26,.73,.19,1.28,0xc8965c)
 for(let j=0;j<6;j++)box(x-1.56+k*.78+(.14-.28*(j%2)),1.16,6.91+Math.floor(j/2)*.33,.24,.16,.24,[0x732b35,0xb33839,0xd6923c,0x879d48,0xb45130][k])
 }
 sign(x,.66,7.96,2.8,.42,x<0?'P E A R S    /    3.50':'C I D E R    /    4.00')
 }
 for(let k of [-1,1]){
 table(4*k,2);table(4*k,-1)
 for(let j=0;j<3;j++){
 box(k*6.85,1+j*.55,0,1,.09,9,cedar)
 for(let l=-6;l<=6;l++)box(k*6.8,1.18+j*.55,l*.62,.5,.29,.44,pick([0xd2b67b,0xb74631,0xffffff,0x506655]))
 }
 }
 box(0,.56,-4,9,1.1,1,cedar,0,wood);sign(0,2.62,-5.79,5.66,1.25,'MILL LANE   /   COFFEE')
 for(let k=-2;k<=2;k++){
 pole(k*2.4,3.8,.26,.025,1.45,steel)
 pole(k*2.4,3.09,.26,.45,.26,warm,1)
 }
 })
 block(25,9,.14,7.5);block(23,9,.6,4.5)
 for(let k of [-1,1]){block(19,9+k*7.4,6,.14);block(12.45,9+k*4.65,.93,2.8)}
 landmark('Farm Supply & Coffee',12,9)
 end()
 // Traditional red packing barn and board-and-batten doors
 facade(45,-3,-pi/2,()=>{
 box(0,3,0,17,6,21,red)
 for(let j=-8;j<=8;j++)box(j,3,10.54,.064,6,.12,0xc4583c)
 gable(17,21,6.05,5.3,0x445251,red)
 box(0,2.45,10.64,7.86,4.95,.22,0x553327)
 for(let j=-4;j<=4;j++)box(j*.81,2.4,10.82,.779,4.8,.17,0x96422b)
 for(let k of [-1,1]){
 box(k*4,2.5,11,.23,5,.2,cream)
 box(k*8.38,3,10.57,.28,6,.3,cream)
 for(let j of [-1,1]){let d=j*2.21;quad([0,2.5-d,11],[0,2.69-d,11],[3.86*k,2.69+d,11],[3.86*k,2.5+d,11],cream)}
 }
 box(0,5.11,10.92,9,.28,.27,cream)
 sign(0,7.02,10.63,8.5,1.6,'A L D E R   •   N º  4','#8c3828','#f8d7ac',true)
 })
 block(45,-3,10.5,8.5)
 for(let x of [41,49]){
 pole(x,6.53,11,6.45,13,0xb7bab0)
 for(let i=0;i<14;i++)pole(x,.76+i*.9,11,6.56,.066,tin)
 ball(x,13.03,11,6.41,2.91,6.41,tin)
 for(let i of [-1,1])box(x+i*.39,6.7,14.27,.054,13.5,.07,steel)
 for(let i=0;i<28;i++)box(x,.45+i*.46,14.27,.87,.045,.04,steel)
 block(x,11,3.2,3.2)
 }
 landmark('Packing Barn No. 4',30,-1);end()
 flat(29,.032,24,5,55,0xccb08a,0,concrete,2,7)
 flat(56,.037,23,106,4.7,0xbb9777,0,concrete,20,1)
 for(let x of [36,54,72,90,108])house(x,38,pi,x%4,.95)
 house(18,40,pi,0,1.1)
 house(17,-6,-pi/2,2,.97)
 for(let k=0;k<5;k++)house(-54,42-k*12,pi/2,k%3,.91)
 for(let i=0;i<5;i++)house(-28,-39-i*14,pi/2,i%3,1)
 for(let x of [18,48,78,108]){
 field(x+3,-71,25,76,x==18?0x747e44:0x854f38)
 for(let i=0;i<12;i++){if(!a.clears(x-10,-34-i*6))box(x-10,1,-34-i*6,.12,2,.12,0xad835f);if(!a.clears(x+15,-34-i*6))box(x+15,1,-34-i*6,.12,2,.12,0xad835f)}
 end()
 }
 for(let z of [-60,12,88])field(-89,z,52,55,0x858648)
 field(88,1,57,36,0x78494a)
 for(let j=0;j<14;j++){
 let z=-94+j*14
 tree(-64,z,7+rand()*7,0);tree(118,z,7+rand()*5,0)
 if(j%4==0)end()
 }
 for(let k of [-1,1]){
 for(let j=0;j<7;j++){box(69+j*6,1,-30+k*1.8,.11,2,.11,cedar)}
 box(87,2,-30+k*1.8,37,.18,.22,cedar)
 }
 sign(69,1.43,-28,6,.85,'U - P I C K     /     EAST FIELD')
 landmark('Berry rows',68,-28)
 landmark('Mill Lane',29,23)
 end()
}

import {dateOf} from './calendar.js'
import {walkBody,walkLegs} from './streetlife.js'
import {restaurant} from './restaurants.js'
import {tableX,tableZ} from './venue.js'

// Black Bear on Longwater. The sawmill and the tide flats flank Main.
// In the local building frame, +z is always the public entrance.
const iron=0x27363c,cedar=0xac724c,moss=0x2a5955,ivory=0xeadfbe,rust=0xa64539,lampGold=0xffcf78
const venueWidth=11.2,venueDepth=10
const signs=['#263c42','#68312e','#194540','#364963','#622a3f']
const roofs=[0x864233,0x396954,0x435165,0x303b42,0x88533b]

function roof(a,w,d,h,rise,color){
 const {tri,quad,snow}=a
 for(const k of [-1,1]){
  tri([-w,h,d*k],[w,h,d*k],[0,h+rise,d*k],ivory)
  quad([0,h+rise,-d-.4],[k*(w+.45),h-.12,-d-.4],[k*(w+.45),h-.12,d+.4],[0,h+rise,d+.4],snow?0xe3ebee:color,0,0,1,1,k===1?.82:1)
 }
}
// A centered, two-metre opening remains clear in every public building.
// Racks, pews and counters share the walls' collision transform.
function room(a,solid,w,d,h,color){
 const {box,flat,wood}=a
 flat(0,.061,0,w*2,d*2,cedar,0,wood,w,d)
 function partition(x,z,b,l){
  box(x,h/2,z,b,h,l,color,0,wood)
  solid(x,z,b,l)
 }
 partition(0,-d,w*2,.18)
 for(const k of [-1,1]){
  partition(k*w,0,.18,d*2)
  partition(k*(w+1.1)/2,d,w-1.1,.18)
  box(k*1.1,1.32,d,.15,2.64,.31,ivory)
 }
 box(0,h/2+1.32,d,2.36,h-2.64,.19,color)
}
function chapel(a,solid,i){
 const {box,tri,wood}=a
 const h=i%4===0?5.4:4.3,w=4.2,d=5
 const color=[ivory,0x92a99b,0xd2a378,0xc4c7be,0xa95a40][i%5]
 room(a,solid,w,d,h,color)
 roof(a,w,d,h,2.1,roofs[i%5])
 for(const k of [-1,1]){
  box(k*2.55,1.76,d+.12,1.32,2.13,.10,ivory)
  for(let j=-1;j<=1;j++)box(k*2.55+j*.37,1.76,d+.19,.30,1.93,.07,[0xefad54,0x589899,0xbb5348][j+1],2)
  for(let j=-2;j<=2;j+=2){
   box(k*2.46,.39,j,2.41,.45,.52,cedar,0,wood)
   box(k*2.46,.68,j+.25,2.41,.75,.09,cedar,0,wood)
   solid(k*2.46,j,2.41,.59)
  }
 }
 box(0,.65,-4.45,1.7,1.3,.65,cedar,0,wood)
 solid(0,-4.45,1.7,.65)
 box(0,2.7,-4.86,.16,2,.1,ivory)
 box(0,3.1,-4.83,1.12,.16,.1,ivory)
 const b=i%3===0?2.6:1.8,z=i%3===1?-.5:3.6,y=h+2+i%3
 box(0,(y+h)/2,z,b,y-h,b,color,0,wood)
 box(0,y-.71,z+b/2,.84,1.08,.09,iron)
 box(0,y,z,b+.34,.2,b+.34,ivory)
 const peak=y+(i%3===0?4:2.1)
 for(const k of [-1,1]){
  tri([-b*.59,y,z+k*b*.59],[b*.59,y,z+k*b*.59],[0,peak,z],iron)
  tri([k*b*.59,y,z-b*.59],[k*b*.59,y,z+b*.59],[0,peak,z],0x455355)
 }
 box(0,peak+.52,z,.11,1.39,.1,ivory)
 box(0,peak+.74,z,.77,.11,.1,ivory)
}

// Blocks are numbered outwards from Main. Negative rows face south.
// Corners and both sides of the college street are reserved for walking.
const sites=[]
function parcel(kind,name,x,row,story){
 const face=-Math.sign(row)
 block(kind,name,x,row*38+face*26,face,story)
}
function block(kind,name,x,center,face,story){
 const halfWidth={church:4.2,school:16.5,hospital:17,college:17,motel:6,mill:16,plant:16}[kind]??venueWidth/2
 sites.push({name,kind,x,z:center+face*7,yaw:face>0?0:Math.PI,story,center,face,halfWidth})
}
// Main's two rows include the old union hall and the late shift kitchens.
parcel('bar','The Rusty Anchor',-46,-1,'On country nights the fiddler steps outside between sets. From the smoking porch she can see the stern light come round the headland.')
parcel('restaurant','Tita Cora’s Kitchen',-31,-1,'Cora and Ben came to pack salmon. Their children serve calamansi soda, pancit and vegetable lumpia while the last shift waits for the ferry.')
parcel('bar','The Staggering Moose',-16,-1,'The worn patch in the red carpet marks the opening shot. Thursday pool league draws three crews from the mills.')
parcel('store','Black Bear Family Foods',16,-1,'Ferry day brings bread, milk and three crates of fresh herbs for Cora. One aisle is set aside for orders going out to the villages.')
parcel('store','North Country Hardware',31,-1,'The muddy bootprints lead straight to the generator parts. At the counter two families compare notes on the first frost of hunting season.')
parcel('hall','Local 84 · Union Hall',46,-1,'Tonight the mill crew is voting on the upper watershed cut. Half the people asking for steady shifts signed the stream protection petition.')
parcel('church','Black Bear Assembly of God',78,-1,'The Sunday potluck feeds the day shift. Someone always saves a tin of rolls for the watch at the mill.')
parcel('church','First Baptist of Longwater',108,-1,'A pastor and a fish packer trade rides to the hospital. Both vans are full on Sunday.')
parcel('hospital','Black Bear Medical Center',155,-1,'The dentist reserves two chairs for island families. When the boat runs late the clinic keeps the lights on.')
parcel('bar','Stern Light',-46,1,'A last drink before boarding. The bartender still chalks up tide times beside the beer list.')
parcel('motel','The Grizzly Inn',-16,1,'The room keys are heavy brass. A folded renovation notice from 2023 still hangs below the vacancy sign.')
parcel('bar','The Sawhorse',16,1,'A carved bear holds the sign for the sawyers’ monthly cribbage night.')
parcel('bar','Portside Social',46,1,'The cannery crew comes for karaoke. The notebook of songs is in Tagalog and English.')
parcel('college','Longwater Community College',93,1,'A class in forest inventory leaves at first light. Two miles up the road a former student flags the last patch of old growth.')
parcel('school','Black Bear High School',155,1,'The Bears practice here from three to five on school days. On Fridays, the bleachers fill up for basketball night from six until nine.')
block('mill','Bear Sound Timber',-31,-64,1,'The first truck circles the yard at six, every day except Sunday. The union wants a second shift and the streamkeepers want a winter survey. The hearing is tonight.')
block('plant','North Arm Seafood',-31,64,-1,'Three generations of Filipino families have worked these lines. The lunch whistle carries over the whole inlet.')
block('food','Hunters’ Food Bank',78,50,-1,'In autumn Theo labels the donated game for outlying families. The ferry crew takes the last insulated box to Widow’s Inlet.')
block('bar','The Ninth Inning',16,-26,-1,'Softball standings cover the back wall. The teachers lead by a game.')
block('bar','Forklift Lounge',108,-26,-1,'The money for the first round after payday goes in the jar for a family on medical leave.')
block('bar','The Cut Bank',46,26,1,'The river survey crew and the truck drivers both call this their local.')
block('bar','Last Call',170,26,1,'A bell over the bar came from the old fire hall. The end of basketball season means one more noisy evening.')
for(const [name,x,z,face,story] of [
 ['Maple Street Methodist',31,-26,-1,'A cupboard of dry socks and gloves stands open to anyone on night watch.'],
 ['Our Lady of the Sound',78,-26,-1,'In December the choir and the packing crews gather for Simbang Gabi before dawn.'],
 ['Grace Lutheran',140,-26,-1,'A brass plaque records the year the mill donated the rafters.'],
 ['St. Anne’s Episcopal',16,26,1,'A ferry crew rebuilt the organ one pipe at a time.'],
 ['East Ridge Bible Church',140,26,1,'A bench of loaner boots waits by the door in five sizes.'],
 ['Salmon Creek Fellowship',46,-50,1,'The youth club counts salmon and plants alder along the stream.'],
 ['Chapel of the Cedars',93,-50,1,'The first pew came from an old schoolhouse upriver.'],
 ['Harbor Pentecostal',155,-50,1,'The choir exchanges recordings with Mercy Harbor when the boat is late.'],
 ['New Hope Community Church',31,50,-1,'There is a place on the supper roster for anyone between jobs.'],
 ['Cornerstone Chapel',93,50,-1,'Volunteer firefighters use the hall for a monthly breakfast.'],
 ['St. Mark’s Mission',170,50,-1,'Island families can stay in the parish rooms during a hospital visit.'],
 ['Mountain View Adventist',140,88,-1,'On Saturday the back room fills with thermoses and steaming soup pots.']
])block('church',name,x,z,face,story)

const paths=[
 ...[-71,-43,-33,-5,5,33,43,71,81].map(z=>[Math.abs(z)===5?-56:7,z,185,z]),
 ...[-5,5,57,119,181].map(x=>[x,-101,x,101]),
 [-54,-57,-8,-57],[-54,57,-8,57]
]
const venues=sites.filter(s=>s.kind==='bar'||s.kind==='restaurant').map(({x,center:z,yaw:angle,kind,name},i)=>({
 room:{x,z,angle,w:venueWidth,d:venueDepth,sx:1,sz:1,y:.061},id:900+i,bar:kind==='bar',cafe:false,
 menus:kind==='bar'?[]:[{...restaurant('filipino'),name}]
}))

export const blackBear={
 name:'Black Bear',pop:2617,
 description:'A timber port with a regional clinic, a college and a busy cannery. Fourteen churches, nine bars and a gym loud enough to carry across the inlet. The council is split over the next cut.',
 sites,venues,paths,
 locals:[
  ['Cora Villanueva','Restaurant owner','Keeps the soup hot for the late packing shift.'],
  ['Ben Villanueva','Retired packer','Sharpens every pencil at the union hall before a vote.'],
  ['Mila Santos','Seafood grader','Sings the last karaoke song in Tagalog.'],
  ['Liza Cruz','Choir leader','Tests the low note while the bakery doors are open.'],
  ['Gabe Ramos','Dentist','Checks the ferry board before calling the next patient.'],
  ['Nora Duke','Truck driver','Washes mill dust off the side mirrors twice a day.'],
  ['Jan Graves','Sawyer','Signs the petition to leave the creek alone.'],
  ['Tom Eames','Union steward','Sets out extra folding chairs on hearing nights.'],
  ['Celia Lang','Stream surveyor','Takes a different student to count fry each trip.'],
  ['Adam Hart','College student','Reads his forestry notes in the back row at Bears games.'],
  ['Marnie Ito','Basketball coach','Keeps spare uniforms in the laundry at the inn.'],
  ['Roy Tucker','Innkeeper','Leaves one room open in case the flight turns back.'],
  ['Lee Park','Bartender','Resets the pool balls after the Thursday final.'],
  ['Erin Lake','Fiddler','Tunes on the porch above the passenger landing.'],
  ['Sol Vance','Pastor','Packs up spare rolls for the mill watch.'],
  ['Diane Cash','Volunteer firefighter','Puts the breakfast proceeds towards dry boots.'],
  ['Rose Beck','Grocer','Packs the outlying villages’ milk orders first.'],
  ['Theo Flores','Game processor','Labels every donated roast with the name of the family who brought it in.'],
  ['Wes Chen','Air freight clerk','Sorts the clinic coolers before the morning bags.'],
  ['Meg Doyle','Nurse','Meets her sister at the pier with two spare raincoats.']
 ].map(([name,job,habit])=>({name,job,habit}))
}

function storefront(a,solid,site,i){
 const {box,sign,pole,bench,flat,wood,table}=a
 const {kind,name}=site,bar=kind==='bar',restaurant=kind==='restaurant'
 const paint=[0xad503e,0xc4874a,0x285e60,0x386285,0xd3c39e][i%5]
 room(a,solid,venueWidth/2,venueDepth/2,4.15,paint)
 roof(a,5.6,5,4.15,1.6,roofs[(i+3)%5])
 for(const k of [-1,1]){
  box(k*3.28,1.74,5.12,3.55,1.86,.1,iron)
  for(const p of [-1,1])box(k*3.28+p*.84,1.74,5.2,1.61,1.62,.06,bar?0xffb26d:0xfce2a8,2)
 }
 box(0,2.88,5.37,11.52,.13,1.41,roofs[i%5])
 if(bar||restaurant){
  const stage=name==='The Rusty Anchor',pool=name==='The Staggering Moose'
  box(0,1.15,-4.84,10.82,2.27,.14,iron)
  for(const y of [1.28,1.84]){
   box(0,y,-4.62,9.6,.085,.35,cedar)
   for(let j=-7;j<=7;j++)box(.62*j,y+.19,-4.62,.19,.3,.18,[0xc27b48,0x658162,0xa3bcca][(j+7)%3])
  }
  const text=stage?'COUNTRY   /   LIVE   FRI':pool?'POOL LEAGUE   •   THU':restaurant?'PANCIT    •    LUMPIA':'LAST ROUND    01.00'
  sign(0,2.82,-4.88,5,.76,text,'#231c29','#ffc875')
  box(0,.55,-1.29,7.1,1.1,.78,cedar,0,wood)
  box(0,1.14,-1.29,7.27,.12,1,iron)
  solid(0,-1.29,7.27,1)
  // Seats coincide with the actors in venue.js. Keep the middle aisle
  // and the bartender's route clear of furniture.
  for(const k of [-1,1]){
   const x=k*tableX(venueWidth),z=tableZ(venueDepth)
   flat(x,.074,z,3.2,1.82,pool?0x772837:restaurant?moss:0x673225)
   table(x,z,1,true)
   solid(x,z,2.17,1.03)
   pole(x,3.73,z,.043,.78,iron)
   pole(x,3.31,z,.62,.16,iron)
   pole(x,3.23,z,.49,.06,lampGold,1)
  }
  if(pool){
   box(4.45,.45,-.02,1.38,.86,2.48,0x63492e)
   flat(4.45,.89,-.02,1.21,2.3,0x236651)
   for(let j=0;j<3;j++)for(let k=0;k<=j;k++)pole(4.45+(k-j/2)*.11,.94,-.88+j*.11,.095,.09,(j+k)%2?ivory:rust)
   pole(4.5,.94,.43,.095,.09,ivory)
   solid(4.45,-.02,1.38,2.48)
  }else if(stage){
   box(4.31,.16,.33,2.19,.32,1.83,cedar,0,wood)
   for(const k of [-1,1])box(3.51,.78,.33+.62*k,.52,.92,.48,iron)
   pole(4.06,1.08,.14,.034,1.51,iron)
   box(4.06,1.82,.14,.12,.11,.27,iron)
   solid(4.31,.33,2.19,1.83)
   bench(-3.44,5.41)
   solid(-3.44,5.65,2,.55)
   pole(-5,.48,5.73,.44,.89,iron)
  }
 }else if(kind==='hall'){
  sign(0,2.17,-4.85,7.35,1.3,'UPPER WATERSHED   /   VOTE 7 PM','#7b3222')
  for(const x of [-2,2])for(const z of [-2,0,2]){
   bench(x,z)
   solid(x,z+.22,2,.52)
  }
 }else{
  for(const x of [-3,3]){
   box(x,.86,0,1,1.72,6.5,cedar,0,wood)
   for(let z=-3;z<=3;z++)box(x,1.91,z,.91,.39,.85,z%2?ivory:rust)
   solid(x,0,1,6.5)
  }
 }
}
function publicBuilding(a,solid,site){
 const {box,sign,pole,flat,wood,bench}=a
 const {kind}=site
 if(kind==='school'){
  // A public court inside the school gym, with an open entrance on Main.
  room(a,solid,16.5,5,8.6,0x74564a)
  roof(a,16.5,5,8.6,2,iron)
  flat(0,.066,0,27,8.3,0xddab70,0,wood,12,4)
  for(const k of [-1,1]){
   box(14.8*k,1.56,0,.14,3.13,.15,iron)
   box(14.6*k,3.4,0,.12,1.1,1.83,ivory)
   for(let j=0;j<16;j++){
    const p=(i,r,y=3.06)=>[14.21*k+r*Math.sin(i*Math.PI/8),y,r*Math.cos(i*Math.PI/8)]
    a.quad(p(j,.226),p(j+1,.226),p(j+1,.26),p(j,.26),rust,0)
    a.quad(p(j,.26),p(j+1,.26),p(j+1,.26,3.013),p(j,.26,3.013),rust,0)
   }
   solid(14.8*k,0,.3,.3)
   flat(0,.07,4.1*k,27,.1,ivory)
   flat(13.5*k,.07,0,.1,8.2,ivory)
   sign(k*10,3.13,5.12,6.6,1.62,'BEARS   •   BASKETBALL','#903e23')
  }
  for(let x=-12;x<=12;x+=6){
   box(x,8.09,0,3.2,.1,.55,lampGold,1)
   for(let j=0;j<2;j++){
    box(x,.39+.44*j,-3.78-j*.58,5.9,.53,.58,j?rust:0xdf9e49)
   }
   solid(x,-4.07,5.9,1.16)
  }
  flat(0,.07,0,.11,8.2,ivory)
  sign(0,4.75,-4.84,6,2,'HOME   74     72   AWAY','#18212d','#ffb85c')
  return
 }
 const motel=kind==='motel',clinic=kind==='hospital',w=motel?6:17
 const color=clinic?0xabbccb:motel?cedar:0x884d37
 room(a,solid,w,5,4.16,color)
 box(0,6.06,0,w*2,4,10,color,0,motel?wood:a.concrete)
 box(0,8.11,0,w*2+.6,.24,10.6,iron)
 // Island patients, students and travelers share the same public lobby layout.
 box(0,.62,-2.58,6,1.24,1,cedar,0,wood)
 solid(0,-2.58,6,1)
 box(0,1.22,-2.58,6.17,.09,1.12,iron)
 box(1.16,1.58,-2.58,.88,.58,.09,iron)
 sign(0,2.41,-4.86,6.54,.81,clinic?'DENTAL   /   CHECK IN':motel?'FERRY CREW   •   KEYS':'FORESTRY   /   ADMISSIONS','#152e35','#ffdf8c')
 for(let x=3.56;x<w-1;x+=3.75)for(const k of [-1,1]){
  bench(x*k,1.39)
  solid(x*k,1.61,2,.53)
  box(x*k,3.83,0,2.38,.09,.46,lampGold,1)
 }
 for(let x=-w+1.5;x<w;x+=3)for(let y of [1.6,5.7]){
  if(y<2&&Math.abs(x)<2)continue
  for(let k of [-1,1])box(x,y,k*5.07,2.42,1.65,.09,Math.round(x+y)%3?0xffcf91:iron,2)
 }
 box(0,2.88,5.53,6,.12,1.8,moss)
 if(motel)sign(0,7.34,5.17,4,.84,'VACANCY','#501423','#ffcf78')
 if(clinic){
  box(0,8.9,0,4.3,3.9,.38,ivory)
  box(0,8.9,.23,1,3.26,.13,moss,1)
  box(0,8.9,.23,3.26,1,.13,moss,1)
 }
 if(kind==='college')for(const x of [-10,10]){
  bench(x,5.57)
  solid(x,5.79,2,.53)
 }
}

function factory(a,solid,kind){
 const {box,pole,concrete,sign}=a,mill=kind==='mill'
 box(0,4,0,32,8,10,mill?0xa45a3c:0x668598,0,concrete)
 solid(0,0,32,10)
 for(let k=-1;k<=1;k++){
  box(k*10,2.33,5.09,7.3,4.66,.16,iron)
  for(let i=0;i<7;i++)box(k*10,.42+i*.62,5.2,6.99,.55,.1,0x889799)
  sign(k*10,5.07,5.16,2,.59,'BAY 0'+(k+2),'#25333e')
 }
 box(0,8.2,0,32.65,.41,10.65,iron)
 if(mill){
  for(let x of [-12,-9]){
   pole(x,13,0,1.85,14,0x835248)
   for(let j=0;j<3;j++)pole(x,19.66-j*1.36,0,1.9,.66,ivory)
  }
 }else for(let x of [-11,-4,4,11]){
  box(x,9,0,4,1.27,3,iron)
  pole(x,9.8,0,2.4,.37,0xadb4ba)
 }
}

// Trucks are parked on pull-offs outside the pedestrian paths.
function truck(a,x,z,paint,rig=false){
 const {box,pole,block,facade,wood}=a
 facade(x,z,0,()=>{
  const length=rig?12:5.3,rear=2.65-length
  box(0,.62,2.65-length/2,2,.38,length,paint)
  box(0,.97,1.09,2,.47,3.12,paint)
  box(0,1.5,.62,1.92,.66,2.14,0x344856,3)
  box(0,1.88,.62,2,.15,2.22,paint)
  box(0,.74,2.68,2,.17,.1,iron)
  box(0,.92,2.68,1,.24,.08,iron)
  box(0,1,rear,2,.46,.14,paint)
  for(const k of [-1,1]){
   box(k*.76,1,2.68,.37,.21,.08,lampGold,1)
   box(k*.76,1,rear-.08,.24,.18,.04,0xfd4b31,1)
   box(k*.93,1.51,.53,.096,.61,.14,paint)
   box(k, .73,.1,.09,.18,4.67,0x655342)
   for(const v of rig?[1.62,-1.5,-7.3,-8.31]:[1.62,-1.62]){
    pole(k*.94,.5,v,.94,.36,0x232527,0,Math.PI/2)
    pole(k*1.127,.5,v,.53,.036,0x807763,0,Math.PI/2)
   }
   if(rig)for(const v of [-1.83,-8.04])box(k*1.03,1.6,v,.12,1.94,.12,iron)
   else box(k*.94,.98,-1.49,.12,.44,2.1,paint)
  }
  if(rig)for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
   const u=(i-1.5+j*.5)*.49,y=1.12+j*.48
   box(u,y,-4.97,.47,.47,7.94,0x6a4c39,0,wood)
   box(u,y,-8.95,.39,.39,.042,0xe4bc80)
  }
 })
 block(x,z-(rig?3.35:0),1.11,rig?6:2.7)
}

function streets(a){
 const {flat,concrete,paving,asphalt,box,facade,sign,lamp,end}=a
 // Main and the airport road are paved. The northern gravel loops turn
 // back to the mill and docks inside the town boundary.
 for(const x of [0,62,124,186]){
  flat(x,.007,0,11,215,0xa29784,0,concrete,3,54)
  flat(x,.017,0,8,215,x?0x9b856c:0xffffff,x?0:6,x?concrete:asphalt,2,54)
 }
 for(const z of [-76,-38,0,38,76]){
  flat(66,.021,z,250,12,0xc4bcac,5,paving,50,3)
  flat(66,.032,z,250,8,z?0xa29075:0xffffff,z?0:6,z?concrete:asphalt,54,2)
  for(const x of [0,62,124,186]){
   flat(x,.039,z,8,12,x?0x9b856c:0xffffff,x?0:6,x?concrete:asphalt,2,3)
   if(!z)for(let k=-3;k<=3;k++)flat(x-4.97,.05,z+k,.91,.42,ivory)
   if(x>0||z>0)lamp(x-6.4,z+6.4)
  }
 }
 for(let i=-7;i<23;i++)if(Math.abs(8*i%62)>6)flat(i*8,.051,0,3,.12,0xe8bc63)
 for(let z=-100;z<106;z+=8)if(Math.abs(z%38)>6)flat(0,.051,z,.12,3,0xe8bc63)
 for(const k of [-1,1]){
  flat(-31,.01,k*68,52,75,0x84817a,0,concrete,13,18)
  flat(-31,.02,k*57,48,2.5,0xe2b65e,0,concrete,20,1)
 }
 facade(-6.8,-7,0,()=>{
  box(0,1.57,0,.15,3.14,.15,iron)
  sign(0,2.97,.09,3.58,.61,'AIRPORT   ↑','#1c5148')
  sign(0,2.31,.09,3.58,.61,'←   FERRY','#1c5148')
 })
 facade(-54,-7,0,()=>{
  for(const k of [-1,1])box(k*2.32,1.36,0,.19,2.72,.19,cedar)
  box(0,2,0,5.4,1.73,.17,moss)
  sign(0,2.22,.11,5.02,.89,'BLACK BEAR','#194540','#fce5b9',true)
  sign(0,1.48,.11,3.62,.41,'LONGWATER    •    BBR','#194540')
 })
 end()
}

function backdrop(a){
 const {rand,tree,tri,end,snow}=a
 // Folded bedrock below a sawtooth ridge at the end of each cross street.
 let last
 for(let i=-16;i<=16;i++){
  const ridge=78+rand()*31+Math.cos(i*.72)*26
  const strip=[]
  for(let j=0;j<7;j++){
   const pt=[199+j*22+rand()*7,ridge*(j/6)**1.55-1.6,i*18+rand()*5]
   strip.push(pt)
   if(j&&last){
    const color=pt[1]>(snow?45:99)?0xe1eaec:j<=2?0x345145:0x68767c
    tri(last[j-1],last[j],pt,color,0,0,.84+.15*rand())
    tri(last[j-1],strip[j-1],pt,color,0,0,.69+.24*rand())
   }
  }
  last=strip
 }
 end()
 for(let j=0;j<4;j++){
  for(let i=0;i<48;i++){
   tree(197+8*j+rand()*5,-115+5*i+rand()*3,11+rand()*16,0)
   tree(-56+i*5+rand()*3,111+8*j+rand()*5,9+rand()*17,0)
  }
  end()
 }
}

export function drawBear(a){
 const {box,flat,facade,sign,block,stampMesh,tree,wood,end,rand}=a
 backdrop(a)
 streets(a)
 let church=0
 for(const [i,s] of sites.entries()){
  const {x,center:z,face,kind}=s
  const solid=(u,v,w,d)=>block(x+face*u,z+face*v,w/2,d/2)
  const large=kind==='mill'||kind==='plant'
  facade(x,z,s.yaw,()=>{
   if(kind==='church')chapel(a,solid,church++)
   else if(large)factory(a,solid,kind)
   else if(['school','college','hospital','motel'].includes(kind))publicBuilding(a,solid,s)
   else storefront(a,solid,s,i)
   sign(0,large?6.56:3.57,5.18,large?14:kind==='church'?7.68:9.6,large?1.45:.91,s.name.toUpperCase(),signs[i%signs.length],'#ffebc5',kind==='church')
  })
  end()
 }
 // Melt-stained freighters' yards. Keep the yellow strip to each bay clear.
 for(let j=0;j<3;j++){
  const x=-47+j*16
  for(let k=0;k<3;k++){
   box(x,1.31+k*2.54,91,11,2.49,4.05,[moss,rust,0x36566a][(j+k)%3])
  }
  block(x,91,5.5,2.1)
 }
 // The mill has its own one-way loading loop around the packed timber.
 // Even at full lock the tail clears the stacks, Main and all footpaths.
 for(const x of [-37,-25]){
  for(let k=0;k<3;k++){
   box(x,.72+k*1.46,-91,11,1.39,4,0x774e37,0,wood)
   for(const p of [-1,1])box(x+p*3.5,.74+k*1.46,-91,.18,1.45,4.09,iron)
  }
  block(x,-91,5.5,2.1)
 }
 for(const k of [-1,1]){
  flat(-31,.024,-91+k*8,24,4.9,0x625e57,0,a.concrete,6,1)
  for(let i=-8;i<8;i++){
   const pt=(j,r)=>[-31+k*(12+r*Math.cos(j*Math.PI/16)),.024,-91+r*Math.sin(j*Math.PI/16)]
   a.quad(pt(i,5.55),pt(i+1,5.55),pt(i+1,10.45),pt(i,10.45),0x625e57,0,a.concrete,.45,1)
  }
 }
 end()
 truck(a,-21,-46,rust,true)
 truck(a,-40,50,moss)
 truck(a,-31,12,rust)
 truck(a,31,12,0x69746a)
 truck(a,93,-12,ivory)
 truck(a,46,-26,0x566e7b)
 truck(a,155,26,moss)
 end()
 // Green belts alternate with bungalows and mill workers' duplexes.
 for(const z of [-88,-64,-50,50,64,88]){
  for(const x of [16,31,46,78,93,108,140,155,170]){
   if(sites.some(s=>s.x===x&&s.center===z))continue
   const front=Math.abs(z)===64?Math.sign(z):-Math.sign(z)
   if(rand()<.7){
    a.holidayLights?.push([x+1.22,z+front*4.99,front>0?0:Math.PI])
    facade(x,z,front>0?0:Math.PI,()=>{
     stampMesh('house',{siding:[0xbd5c43,0x4d6766,0xedd6a8,0xb7b7a0][Math.floor(rand()*4)],mat:1},1.04,1.04,1)
     flat(0,.045,5.63,1.73,2.65,0xab9177,0,wood)
    })
    block(x,z,4.74,4.74)
   }else for(const k of [-1,1]){
    tree(x+2*k,z+2*k,10+rand()*7,0)
    block(x+2*k,z+2*k,.21,.21)
   }
   tree(x+5.95,z,8+rand()*5,0)
   block(x+5.95,z,.2,.2)
  }
  end()
 }
}

// Construct once with the game's other actor meshes. The seams rotate
// with the ball, and are slightly proud of its surface to avoid flicker.
export function bearBall({ball,tri,end}){
 ball(0,0,0,.24,.24,.24,0xd96a22)
 for(let k=0;k<3;k++)for(let i=0;i<28;i++){
  function seam(j,s){
   const p=[.122*Math.sin(j*Math.PI/14),.122*Math.cos(j*Math.PI/14),.004*s]
   return [...p.slice(k),...p.slice(0,k)]
  }
  tri(seam(i,-1),seam(i,1),seam(i+1,-1),iron)
  tri(seam(i+1,-1),seam(i,1),seam(i+1,1),iron)
 }
 return end(0,0,0,0,false)
}

const {PI,sin,cos,hypot}=Math
// Constant-speed straights joined by two tangent semicircles.
function millTruck(t){
 const u=(t*3.4)%(48+16*PI),outbound=u<24+8*PI
 const k=outbound?1:-1,v=outbound?u:u-24-8*PI
 if(v<24)return [-31+k*(v-12),.03,-91-8*k,k*PI/2]
 const angle=(v-24)/8
 return [-31+k*(12+8*sin(angle)),.03,-91-k*8*cos(angle),k*PI/2-angle]
}

// Two half-court drills. Each shot crosses the rim on its downward arc,
// is caught beyond the basket and comes back on a one-bounce pass.
export function animateBear(a,s){
 const {actors,push,t,pos}=a,hour=s.minute/60,weekday=dateOf(s.day).getUTCDay()
 if(hour>=6&&hour<18&&weekday!==0&&hypot(pos.x+31,pos.z+91)<94)
  push(actors.freight.truck,...millTruck(t))
 if(!actors.basketball||hypot(pos.x-155,pos.z-12)>45)return
 const game=weekday===5&&hour>=18&&hour<21
 if(!game&&!(weekday>0&&weekday<6&&hour>=15&&hour<17))return
 const athlete=(i,x,z,yaw)=>{
  const m=actors.people[i]
  if(hypot(pos.x-x,pos.z-z)>.56){
   walkBody(m,true,push,x,.071,z,yaw,1)
   walkLegs(m,true,push,x,.071,z,yaw,0,false)
  }
  return m.grip+.071
 }
 for(const side of [-1,1]){
  const tick=(t+(side>0?1.53:0))%4.4
  const start=8.38,hoop=14.21,duration=1.37,speed=(hoop-start)/duration
  const y0=athlete(side>0?4:6,155+side*(start-.29),12+side*.186,side*PI/2)
  const vy=(3.06-y0)/duration+4.905*duration
  const receiver=side>0?8:2,y1=actors.people[receiver].grip+.071
  const catchTime=(vy+Math.sqrt(vy*vy+19.62*(y0-y1)))/9.81,finish=start+speed*catchTime
  athlete(receiver,155+side*(finish+.29),12-side*.186,-side*PI/2)
  let x=start,y=y0
  if(tick<catchTime){
   x+=speed*tick
   y+=tick*(vy-4.905*tick)
  }else if(tick<catchTime+.54){
   x=finish;y=y1
  }else if(tick<catchTime+1.66){
   const u=(tick-catchTime-.54)/1.12
   x=finish+(start-finish)*u
   const v=Math.abs(u*2-1)
   y=.19+(u<.5?y1-.19:y0-.19)*v+1.538*v*(1-v)
  }else{
   const u=(tick-catchTime-1.66)/(4.4-catchTime-1.66)
   const v=Math.abs(u*2-1)
   y=.19+(y0-.19)*v+1.42*v*(1-v)
  }
  push(actors.basketball,155+side*x,y,12,t*7)
 }
 if(game)for(let i=0;i<12;i++)athlete(i+10,141.25+2.5*i,15.16,PI)
}

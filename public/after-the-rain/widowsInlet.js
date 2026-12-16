// A cabin number stays attached to the same household across scene rebuilds.
// The first eleven households have the eleven children in the one-room school.
const cabins=[
 ['Reyes','June',43,'Vic',46,'Mina',7],
 ['Ward','Ivy',39,'Ezra',41,'Cal',14],
 ['Berg','Jon',50,'Agnes',48,'Roy',15],
 ['Bautista','Sam',35,'Flora',37,'Lou',9],
 ['King','Rae',30,'Drew',32,'Lucy',6],
 ['Lund','Leif',56,'Tanya',54,'Ben',17],
 ['Peters','Alma',36,'Ash',38,'Jamie',12],
 ['Clay','Rose',49,'Dean',53,'Lottie',16],
 ['Park','Hana',32,'Tim',35,'Sora',8],
 ['Miles','Viv',42,'Elin',38,'Shay',11],
 ['Ortega','Lee',38,'April',36,'Paz',10],
 ['Frost','Ned',33,'Bette',34,'Mabel',2],
 ['Fong','Wren',40,'Alec',31,'Ada',3],
 ['Long','Ray',68,'Thea',64,'Ezra',29],
 ['May','Kris',55,'Paul',58,'Patty',82],
 ['Chen','Mai',60,'Erin',56,'Dean',19],
 ['Santos','Nora',58,'Amos',61,'Luz',24],
 ['Morse','Iona',70,'Walt',74,'Penny',44],
 ['York','Leo',49,'Katie',46,'Len',22],
 ['Sloan','Buck',73,'Ollie',75],
 ['Singh','Bina',52,'Raj',54],
 ['Chan','Gus',28,'Dan',29],
 ['Matson','Anna',69,'Tove',65],
 ['Stone','Dell',66,'Carol',62],
 ['Alvarez','Nico',53,'Sal',49],
 ['Said','Em',34,'Amir',31],
 ['Hansen','Ruth',82,'Finn',80],
 ['Price','Lilly',60,'Elmer',57],
 ['Lowe','Sid',64,'Cara',77],
 ['Gray','Leon',30,'Ari',32],
 ['Glover','Pearl',59,'Chuck',66],
 ['North','Wade',46,'Kay',45],
 ['Cho','Etta',71,'Ray',72],
 ['Nelson','Florence',76,'Ella',53],
 ['James','Dave',55,'Felix',35],
 ['Byrd','Mari',27,'Vi',29],
 ['Adams','Win',68,'Jules',40],
 ['Moon','Rex',51,'Grace',49],
 ['Hall','Jill',41,'Erica',36],
 ['Lane','Elise',80,'Joe',83],
 ['Hill','Martha',64,'Mae',32],
 ['West','May',34,'Jim',35],
 ['Bennett','Lynn',54,'Hugh',49],
 ['Lee','Arden',41,'Kit',76],
 ['Rowe','Jack',35],
 ['Holt','Dot',87],
 ['Swanson','Mo',54],
 ['Corrigan','Tess',45],
 ['Singletary','Max',34],
 ['Wright','Delia',72]
]
const jobs=[
 ['Storekeeper','June opens when the last box is off the boat.'],
 ['Bartender','Leaves the twelfth seat empty for the person on the late flight.'],
 ['Teacher','Logs the first salmon sighting on the classroom tide chart.'],
 ['Airfield agent','Checks in passengers, then carries their bags out to the plane.'],
 ['Lay minister','Keeps a quilt under every other pew in case the power goes out.'],
 ['Radio operator','Reads the forecast twice, once for the boats and once for their families.'],
 ['Generator mechanic','Knows when the belt needs changing by the way the kettle rattles.'],
 ['Bathhouse keeper','Puts a dry towel aside for the last person off the dock.'],
 ['Mail clerk','Sorts parcels by trail, then by whose boots are by the door.'],
 ['Volunteer medic','Brings a fresh jar of berries on every house call.'],
 ['Dock steward','Has never missed a winter landing.'],
 ['Smokehouse keeper','Sets aside the first batch for neighbors who live alone.']
]
const trades=['Fisher','Carpenter','Net mender','Caregiver','Guide','Berry picker','Boatwright','Gardener','Community cook','Hunter','Deckhand','Fish packer','Baker','Weather observer','Fish seller','Cleaner','Crab fisher','Aide','Trail keeper']
const habits=[
 'Trades a jar of smoked fish for a jar of jam.','Takes the long way home beneath the biggest cedar.',
 'Mends nets on the porch on clear days.','Saves the last wild blueberries for the school bake sale.',
 'Brings a thermos down to the dock on boat days.','Checks the generator before turning in.',
 'Reads the ferry timetable over breakfast.','Carries an extra pair of socks on long walks.',
 'Takes the first turn clearing snow from the school steps.','Fills a neighbor’s freezer before winter.',
 'Keeps a stack of split cedar under the eaves.','Runs lost mail out to the cabins after supper.',
 'Rings the bathhouse bell when the water is hot.','Checks for fresh tracks on the morning walk.',
 'Leaves a radio on by the kitchen sink.','Sits on the shore counting planes on clear days.',
 'Sings the bass part at the Christmas service.','Brings a notebook to every community meeting.',
 'Measures the rain in a chipped enamel mug.','Picks up two shopping lists on the way to June’s.',
 'Keeps the hunting season dates on the fridge.','Watches for the first green light above the spruce.'
]
const locals=cabins.flatMap(([family,...names],house)=>{
 const roll=[]
 for(let i=0;i<names.length;i+=2){
  const age=names[i+1],index=2*house+i*17
  const [job,habit]=age<5?['Toddler','Waves at every gull.']:age<18?
   ['Student','Keeps a pencil in desk '+(house+1)+' at the schoolhouse.']:
   !i&&jobs[house]||[age>=70?'Retired':trades[index%trades.length],habits[(house*5+i*3)%habits.length]]
  roll.push({name:names[i]+' '+family,age,job,habit,house:house+1})
 }
 return roll
})
const {PI,abs,cos,sin}=Math
const sites=[
 ['June’s General Store','store',-22,-4,0,'June unpacks flour first, then fruit, then letters tucked in with the freight. On weeks when the boat misses the tide there may be no milk at all.'],
 ['The Widow’s Walk','bar',-22,4,PI,'Ivy Ward took down a wall in her house to fit twelve seats. You can still see the doorway to her kitchen behind the counter.'],
 ['Little White Church','church',22,-4,0,'Sunday chapel, meeting hall and emergency shelter. If the generators stop, the whole inlet knows where to find blankets and a hot meal.'],
 ['The Schoolhouse','school',22,4,PI,'Eleven desks in one room. Two families considering a move could put the whole school in jeopardy.'],
 ['Public Bathhouse','bathhouse',-22,-38,0,'A hot soak costs a bundle of split wood. The last boat crew gets the last tub.'],
 ['The Radio Room','radio',22,-38,0,'One voice reads out wind, cloud ceiling, tide and changes to the freight list. Cabins without phone service listen in at breakfast.'],
 ['The Generator House','power',-22,38,PI,'The village shares a pair of aging generators. The freezer, the radio and the school get power first in a shortage.'],
 ['Smokehouse & Community Freezer','food',22,38,PI,'Families put up salmon, berries and game for winter. During hunting season, the first parcels go to elders along the cedar trail.'],
 ['Community Dock','dock',-52,-9,-PI/2,'On ferry days the whole shore fills with people. Some are just here to see who came back. The mail gets sorted under the green roof.'],
 ['Cedar Trail','home',44,82,PI/2,'Fifty households share a few miles of trail. When a porch light stays out for two nights, somebody goes up to check.']
].map(([name,kind,x,z,yaw,story])=>({name,kind,x,z,yaw,story}))
export const widowsInlet={
 name:'Widow’s Inlet',pop:locals.length,sites,locals,
 paths:[
  [-58,0,48,0],[0,-107,0,88],[-46,-81,-46,81],[-46,-33,44,-33],[-46,33,44,33],
  [44,-82,44,82],...[-82,-41,0,41,82].map(z=>[44,z,182,z])
 ],
 venues:[{room:{x:-22,z:13,angle:PI,w:12,d:10,sx:1,sz:1,y:.06},id:1001,bar:true,cafe:false,menus:[]}],
 description:'A sheltered bay with fifty households, a one-room school and a twelve-seat bar. No paved roads. The winter boat brings a week of groceries at a time.'
}
const cedar=0x995b38,oak=0xc18b55,trim=0xf3e6c9,ink=0x253438,red=0xad4332,pine=0x296055,glow=0xffd495

export function drawWidow(a){
 const {box,flat,quad,tri,pole,facade,sign,tree,lamp,bench,wood,concrete,block,end,rand,snow,table,landmark}=a
 for(const site of sites)landmark(site.name,site.x,site.z)
 // Boat landing, thick plank walks and gravel footpaths. No vehicle streets.
 const path=(x,z,w,d,h=.028)=>flat(x,h,z,w,d,oak,0,wood,w/3,d/3)
 const trail=(x,z,w,d)=>flat(x,.004,z,w,d,snow?0xf5f0e9:0x9c886c,0,concrete,w/3,d/3)
 path(-6,0,108,5)
 for(const x of [-46,0]){
  path(x,x?0:-10,4,x?168:198,.04)
  for(const z of [-77,-51,-24,-7,10,26,52,76])lamp(x+2.3,z,3.6)
 }
 for(const z of [-33,33])path(-1,z,94,3.6)
 for(const x of [-22,22])for(const side of [-1,1]){
  path(x,side*5,3,10)
  path(x,side*38,2.7,10)
 }
 trail(44,0,3,168)
 for(const z of [-82,-41,0,41,82])trail(113,z,138,3)
 path(-49,-9,4,2)
 // Shoreline mail shelter faces the crosswalk. The west side opens onto water.
 box(-55,.01,-11,9,.12,11,cedar,0,wood)
 box(-55,3.3,-11,9,.27,11,pine)
 for(const x of [-58.7,-51.3])for(const z of [-15.7,-6.3]){
  box(x,1.7,z,.22,3.4,.22,cedar)
  block(x,z,.11,.11)
 }
 box(-55,2.88,-5.7,7,.67,.15,ink)
 sign(-55,2.88,-5.6,6.8,.61,'WIDOW’S INLET   •   MAIL')
 bench(-55,-14.7)
 block(-55,-14.5,1,.25,.96)
 for(let i=0;i<7;i++){
  const x=-57+i*.65,h=.45+i%3*.22
  box(x,.12+h/2,-15.55,.6,h,.53,i%2?oak:cedar)
  box(x,h+.13,-15.55,.12,.02,.54,trim)
 }
 for(const z of [12,26,47,-26,-47]){
  facade(-56,z,-PI/2,()=>bench(0,0))
  block(-56.21,z,.28,1,.96)
 }
 end()
 // Roof ridge runs perpendicular to the front. A plain back gable closes
 // the room even from the high camera above the treeline.
 function gable(w,d,h,rise,color,roof){
  for(const j of [-1,1]){
   tri([-w,h,j*d],[w,h,j*d],[0,h+rise,j*d],color)
   quad([0,h+rise,-d-.5],[0,h+rise,d+.5],[j*(w+.5),h-.5*rise/w,d+.5],[j*(w+.5),h-.5*rise/w,-d-.5],snow?0xe7f0f7:roof)
  }
  box(0,h+rise,0,.11,.1,d*2+1,ink)
 }
 // Central rooms have genuine openings, glass, and collision volumes shared
 // with the fixtures. All four public doors face the same planked walk.
 function room(index,paint,roof,furnish){
  const {name,x}=sites[index],s=index%2?1:-1,z=s*13,h=index===2?5.1:3.8
  const solid=(u,v,w,d,top)=>block(x-s*u,z-s*v,w/2,d/2,top)
  facade(x,z,s===1?PI:0,()=>{
   path(0,0,12,10,.06)
   box(0,h/2,-5,12,h,.2,paint,0,wood)
   solid(0,-5,12,.2,h)
   for(const k of [-1,1]){
    box(6*k,h/2,0,.21,h,10,paint,0,wood)
    solid(6*k,0,.21,10,h)
    for(let n=-3;n<=3;n+=3){
     box(k*6.13,1.92,n,.08,2,1.58,trim)
     box(k*6.19,1.92,n,.07,1.8,1.4,glow,2)
     box(k*6.24,1.92,n,.05,1.85,.08,trim)
    }
    const u=3.65*k
    solid(u,5,4.7,.2,h)
    box(u,.43,5,4.7,.86,.2,paint,0,wood)
    box(u,1.77,5,4.7,1.82,.08,0xe0b882,4)
    for(const k of [-1,0,1])box(u+2.25*k,1.7,5,.17,2,.24,trim)
    box(u,2.08,5,4.7,.09,.25,trim)
    box(k*4.9,1.6,6.57,.18,3.2,.18,trim)
    solid(k*4.9,6.57,.18,.18,3.2)
   }
   box(0,(h+2.68)/2,5,12,h-2.68,.22,paint,0,wood)
   box(0,3.1,6.2,11,.14,2.39,roof)
   box(0,2.99,6.5,3,.04,.09,glow,1)
   box(0,3.55,5.16,7.4,.78,.14,ink)
   sign(0,3.55,5.24,7.3,.75,name.toUpperCase(),'#283d3a','#fff1cc',true)
   for(const u of [-3,0,3])box(u,h-.13,0,1.45,.1,.3,glow,1)
   gable(6,5,h,index===2?3.6:1.8,paint,roof)
   furnish(solid)
  })
  end()
 }
 room(0,pine,ink,solid=>{
  // Two shelving runs and a very small refrigerated case.
  for(const k of [-1,1]){
   const x=k*5.42
   solid(x,0,.85,6,2.22)
   for(let j=0;j<4;j++){
    box(x,.22+j*.5,0,.86,.09,6,oak)
    for(let i=-6;i<=6;i++)box(x,.447+j*.5,.44*i,.38,.36,.38,[trim,red,oak,0x4c8193][(j+i+6)%4])
   }
  }
  box(-2.53,1,-4.1,3.3,2,1.3,trim)
  box(-2.53,1,-3.43,3,1.8,.06,0xa8caca,3)
  solid(-2.53,-4.1,3.3,1.3,2)
  box(1.94,.55,-1.47,4,1,.87,cedar,0,wood)
  box(3.25,1.24,-1.47,.55,.4,.5,ink)
  solid(1.94,-1.47,4,.87,1.44)
  sign(1.86,2,-4.87,4.1,.58,'MAIL   /   PICKUP')
 })
 room(1,red,0x61362b,solid=>{
  // Eight stools and two tables for two. Keep the service lane open.
  for(const k of [-1,1]){
   table(k*3.3,2.6,1,true)
   solid(k*3.3,2.6,2,.99,1.02)
   box(3*k,.6,-1.29,4.68,1.15,.82,cedar,0,wood)
   box(3*k,1.2,-1.29,4.84,.12,.86,ink)
   solid(3*k,-1.29,4.85,.86,1.3)
   for(let i=0;i<4;i++){
    const x=k*(1.2+i*1.17)
    pole(x,.413,-.47,.1,.74,ink)
    pole(x,.79,-.47,.48,.13,red)
    solid(x,-.47,.47,.47,.86)
    box(x,1.39,-1.27,.119,.27,.12,glow,4)
    for(let j=0;j<2;j++){
     box(x,1.42+j*.63,-4.61,.78,.09,.48,oak)
     box(x,1.64+j*.63,-4.61,.2,.35,.2,i%2?pine:0x754120)
    }
   }
  }
  box(0,1.29,-4.85,1.57,2.47,.05,cedar,0,wood)
  sign(0,1.5,-4.81,1.32,.29,'PRIVATE')
  // The Ward family lives in the extension behind the counter.
  box(0,1.91,-9,8,3.82,8,red,0,wood)
  solid(0,-9,8,8,4)
  box(0,3.97,-9,8.5,.38,8.1,ink)
  for(const k of [-1,1])box(k*2,1.98,-13.08,2.12,1.51,.1,glow,2)
 })
 room(2,0xf8f3ed,0x3d5453,solid=>{
  // Narrow belfry, pierced by the light of the bell chamber.
  box(0,7.5,3.6,2.7,4.85,2.7,trim,0,wood)
  for(const side of [-1,1]){
   box(0,8.88,3.6+1.38*side,1.6,1.48,.11,glow,2)
   box(1.38*side,8.88,3.6,.11,1.48,1.6,glow,2)
   for(let j=0;j<5;j++)box(0,8.25+j*.3,3.6+1.45*side,1.69,.1,.18,ink)
   tri([side*1.63,9.88,1.97],[side*1.63,9.88,5.23],[0,14.3,3.6],ink)
   tri([-1.63,9.88,3.6+1.63*side],[1.63,9.88,3.6+1.63*side],[0,14.3,3.6],pine)
   for(const v of [-1.26,.71,2.68]){
    const u=3.2*side
    box(u,.48,v,3.4,.15,.66,oak,0,wood)
    box(u,.78,v+.29,3.4,.83,.13,cedar)
    for(const d of [-1,1])box(u+d*1.25,.27,v,.15,.45,.56,cedar)
    solid(u,v,3.4,.7,1.2)
   }
  }
  box(0,14.88,3.6,.11,1.9,.11,trim)
  box(0,15.25,3.6,1.1,.11,.11,trim)
  box(0,2.8,-4.81,.21,2.69,.18,cedar)
  box(0,3.23,-4.81,1.43,.21,.18,cedar)
  box(0,.63,-3.42,2,1.18,1,oak,0,wood)
  solid(0,-3.42,2,1,1.23)
 })
 room(3,0xd8a33e,pine,solid=>{
  box(0,1.99,-4.82,6.9,2,.06,pine)
  sign(0,2.35,-4.77,5,.65,'TIDES  •  FRACTIONS','#296055','#fcf6df',true)
  for(let j=0;j<3;j++)for(const u of [-3.9,-1.63,1.63,3.9]){
   if(j===2&&u===3.9)continue
   const v=j*2.24-1.91
   box(u,.81,v,1.33,.11,.68,oak)
   box(u,.88,v,.54,.039,.41,j%2?red:trim)
   for(const k of [-1,1])box(u+.53*k,.42,v,.09,.74,.55,ink)
   box(u,.31,v+.69,.56,.54,.48,pine)
   solid(u,v+.29,1.36,1.29,.91)
  }
 })
 for(let i=4;i<8;i++){
  const {name,x}=sites[i],s=i<6?-1:1,z=46*s,c=[pine,red,0x7c7970,cedar][i-4]
  facade(x,z,s===1?PI:0,()=>{
   box(0,1.88,0,10,3.76,8,c,0,wood)
   gable(5,4,3.76,2,c,ink)
   box(0,1.35,4.02,1.92,2.7,.12,ink)
   for(const k of [-1,1]){
    box(3*k,1.88,4.02,2.55,1.49,.14,trim)
    box(3*k,1.88,4.12,2.32,1.28,.12,glow,2)
   }
   sign(0,3.27,4.08,8,.75,name.toUpperCase())
   if(i===5){
    pole(3,9,-2,.22,18,ink)
    pole(3,18,-2,.29,.4,0xff5353,1)
    for(let j=0;j<6;j++)box(3,12+j*.92,-2,3.15-j*.42,.08,.08,trim)
   }else if(i===6){
    for(const k of [-1,1]){
     for(let j=0;j<7;j++)box(k*3,1.27+j*.19,4.22,2.43,.14,.12,ink)
     pole(k*2,4,-1,.39,6,ink)
    }
   }else{
    pole(3,4,0,.43,5,ink)
    for(let j=0;j<5;j++)pole(2+j*.41,.43,4.7,.37,.7,oak)
   }
  })
  block(x,z,5,4)
  end()
 }
 // Ten branches on five trails, with the fiftieth home attached to the bar.
 // Cabin positions are deterministic, independent of season and visitor counts.
 let home=0
 for(const z of [0,-41,41,-82,82])for(const start of [52,121]){
  for(let j=0;j<5;j++){
   if(home===1)home++
   if(home>=cabins.length)break
   const s=j%2?1:-1,x=start+j*13.5+2*sin(home*4.1),gap=8.5+4*cos(home*.98)**2
   const v=z+s*gap,c=[0x823a33,0x587a6d,0xc5b587,0xb77840,0x688090,0x834729][home%6]
   const w=3+.3*(home%3)
   a.holidayLights?.push([x+s*1.86,v-s*4.1,s===1?PI:0])
   trail(x,z+s*gap/2,1.5,gap)
   facade(x,v,s===1?PI:0,()=>{
    box(0,1.48,0,w*2,2.96,7,c,0,wood)
    gable(w,3.5,2.96,1.9,c,home%3?ink:red)
    box(-1,1.24,3.56,1.49,2.42,.14,ink)
    box(1.21,1.66,3.56,1.91,1.48,.15,trim)
    box(1.21,1.66,3.67,1.68,1.28,.14,glow,2)
    box(1.21,1.66,3.77,.07,1.31,.08,trim)
    box(0,.08,4.14,w*1.5,.14,1.26,cedar,0,wood)
    box(w*.6,4.43,-1.8,.45,2.17,.49,ink)
    box(w*.6,5.57,-1.8,.65,.16,.68,ink)
    if(home%3===0)box(1.67,.48,4.13,1.24,.72,.7,trim)
   })
   block(x,v,w,3.54)
   if(home%3===0)block(x-s*1.67,v-s*4.13,.62,.35,.9)
   home++
  }
  end()
 }
 // Trees grow in the gaps, with a dense belt between each pair of trails.
 for(const z of [-103,-62,-21,20,61,102]){
  for(let j=0;j<33;j++)tree(49+rand()*143,z+rand()*4-2,10+rand()*14,0)
  end()
 }
 for(const side of [-1,1]){
  for(let j=0;j<115;j++){
   const x=-57+rand()*96,z=side*(56+rand()*49)
   if(abs(x)<5||abs(x+46)<4)continue
   tree(x,z,8+rand()*17,0)
  }
  for(let i=0;i<12;i++){
   const z=side*(9+rand()*18)
   tree(32+rand()*7,z,8+rand()*10,0)
   tree(-39+rand()*6,z,9+rand()*10,0)
  }
  end()
 }
 // High rock cirque inland. Its north end stops short of the runway.
 let last
 for(let i=0;i<=52;i++){
  const z=i*6-106,h=64+21*sin(i*.31)+23*cos(i*.21)+rand()*12
  const strip=[]
  for(let j=0;j<=7;j++){
   const x=195+j*11+rand()*3,y=-1+h*(j/7)**1.5
   strip.push([x,y,z,x/10,z/10])
   if(last&&j){
    const c=y>(snow?24:68)?0xe1eaf2:j<=2?0x344c41:0x5e707b
    tri(last[j-1],last[j],strip[j],c,0,concrete,.7+rand()*.29)
    tri(strip[j],strip[j-1],last[j-1],c,0,concrete,.8+rand()*.19)
   }
  }
  if(z<108)tree(196,z,13+rand()*12,0)
  last=strip
 }
 end()
}

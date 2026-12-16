// The freight road runs due north. Distances on old town plats start at the
// south gate. This is an uninhabited site, independent of the eight surveys.
export const lastChance={
 x:144500,z:9200,name:'Last Chance',label:'Last Chance · Gold Rush ghost town',
 tip:'The North Reach · 1897–1912. Explore twelve miles of abandoned freight road. The mine is 400 m north of the gate. Open the 1901 journal to travel by district or follow a family.'
}
export const traces=[
 [0,'gate','Freight gate','Freight tally · September 1897','Fourteen stoves, three crates of window glass, one upright piano. Someone has pencilled in the cost of hauling it up from Widow’s Inlet. The piano cost less.'],
 [62,'hotel','North Star Hotel','A notice under the eaves','Dancing every Saturday. Miss Nell Vale at the piano. Underneath, in a smaller hand, “Please leave your boots downstairs. Mrs Ho has just done the floor.”'],
 [124,'assay','Assay office','Gold returns · 1909','The first page gives the weight of the gold in ounces. On the last page the clerk has switched to grains. A pressed sprig of spruce marks the last paying load.'],
 [196,'school','Schoolhouse','Copybook · March 1911','“Our school has nine scholars and twenty desks. Miss Vale lets us sit wherever we like. When she plays we all sit on the same bench.” A drawing shows nine pairs of feet.'],
 [284,'post','Post office','Forwarding list · January 1912','The same address appears down the page. Care of the store, Widow’s Inlet. Beside Nell Vale’s name the postmaster has written, “Travelling with the children. Send the big box separately.”'],
 [400,'hoist','No. 2 headframe','A tag on the last ore car','The cable is gone. A brass freight tag is still wired to the car. “One upright, legs removed. Deliver to the school at Widow’s Inlet.” On the back someone has scratched nine little stars.']
].map(([metres,id,name,title,text])=>({metres,id,name,title,text,x:lastChance.x,z:lastChance.z-metres}))
export const coda='Widow’s Inlet · School inventory, 2042. One upright piano, North Star Hotel, Last Chance. Middle C sticks in wet weather. Nine stars cut into the underside of the bench.'
export function restoreTraces(ids){
 return Array.isArray(ids)?traces.filter(t=>ids.includes(t.id)).map(t=>t.id):[]
}
export const south=-18712,north=600
export const at=(m,dx=0)=>({x:lastChance.x+dx,z:lastChance.z-m})
export const chain=p=>lastChance.z-p.z
export const districts=[
 [south,'The Landing','Collapsed wharf, riverboat and freight sheds'],
 [-86,'Lower Broadway','Playhouse, dance hall and North Star Hotel'],
 [96,'Civic Square','Court, newspaper, photographer and bank'],
 [144,'Prosperity Hill','Mine owners’ houses on the west terrace'],
 [173,'The Flats','Cookhouse, chicken run and workers’ cottages'],
 [235,'Chinatown','Kitchen gardens, meeting hall and stores'],
 [299,'Saint Agnes Hill','Church, cemetery, infirmary and school'],
 [333,'Upper Chance','Last cabins and hillside claims'],
 [380,'The Works','Stamp mill, tramway and No. 2 hoist'],
 [524,'The Headwaters','Discovery creek, ridge observatory and abandoned military bunker']
].map(([m,name,tip])=>({m,name,tip,...at(m)}))
export function district(m){
 if(m< -160)return m<south+130?districts[0].name:'Freight road · mile '+Math.floor((m-south)/1609.34)
 return districts.slice(1).findLast(d=>m>=d.m-16)?.name||districts[1].name
}
export function edge(x,z){
 const m=lastChance.z-z
 return Math.max(Math.abs(x-lastChance.x)-32,south-32-m,m-north-16)
}
export function inTown(x,z,margin=0){return edge(x,z)<margin}
// Grade the road through twelve miles of river valley. The southern grade
// joins the original flat 400 m bench at the gate. A trail climbs past No. 2.
export function grade(m,dx=0){
 const ramp=(start,end)=>Math.min(1,Math.max(0,(m-start)/(end-start)))
 const hill=Math.min(1,Math.max(0,(Math.abs(dx)-4)/4))
 return 250+44*ramp(-17800,-7000)+328*ramp(-7000,-180)+23*ramp(424,488)+31*ramp(532,572)
  +hill*(dx<0?2*(ramp(120,132)-ramp(154,166)):1.6*(ramp(257,269)-ramp(306,318)))
}
export function traceAt(x,z){
 return inTown(x,z)&&traces.find(t=>Math.hypot(x-t.x,z-t.z)<=14)
}
// Side of the street, distance, frontage, storeys, painted fascia, siding.
// Zero storeys leaves a collapsed foundation open to exploration.
export const buildings=[
 [-1,17,10,1,'OUTFITTERS',0x9c6246],[1,22,12,2,'LAST CHANCE  •  1897',0x755747],
 [-1,33,11,0],[1,39,9,1,'BATHS',0x59736b],
 [-1,62,18,2,'NORTH STAR HOTEL',0x985242],[1,57,10,1,'MRS HO  •  LAUNDRY',0xad9369],
 [1,73,12,1,'BAKERY',0x79765a],[-1,85,10,1,'BARBER',0x806653],
 [1,94,11,0],[-1,109,13,1,'SUPPLIES',0x586e6d],
 [1,124,12,1,'GOLD  •  ASSAY',0xae7c43],[-1,132,11,0],[1,147,10,0],
 [-1,167,9,1,'',0x82654d],[-1,196,14,1,'SCHOOL',0x975243],[1,212,12,0],
 [1,235,8,1,'',0x756452],[-1,254,11,0],[1,284,12,1,'POST  OFFICE',0x657770],
 [-1,303,9,1,'TELEGRAPH',0x967153],[1,325,9,0],[-1,352,16,1,'BUNKHOUSE',0x79564b],
 [1,374,15,1,'STAMP MILL',0x825441],
 [-1,-18694,17,1,'RIVER FREIGHT',0x936551],[1,-18680,13,1,'STEAM PACKET',0x577575],
 [-1,-104,17,2,'ORPHEUM',0x823f37],[1,-85,14,1,'GRAND SALOON',0xb59664],
 [-1,-68,17,1,'DANCE HALL',0x62775b],[1,-49,15,2,'BOARDING HOUSE',0x84534a],
 [-1,-27,16,1,'LIVERY',0x926538],
 [1,8,9,1,'CITY MARKET',0x777444],[-1,46,10,1,'DAILY GOODS',0xad713b],
 [1,109,12,2,'TOWN HALL',0x827e69],[-1,97,10,1,'GAZETTE',0x894733],
 [-1,121,9,1,'GLASS  •  PLATES',0x476268],[1,84,8,1,'BANK',0x837765],
 [1,136,8,1,'JAIL',0x655e59],[-1,145,11,2,'HARROW HOUSE',0x496f72],
 [-1,157,8,2,'VALE LODGE',0x905342],[1,161,10,1,'MESS',0x996e48],
 [1,177,12,1,'POULTRY',0x805046],[-1,180,9,1,'BELL COTTAGE',0x65877b],
 [-1,218,11,1,'JADE TEA',0x9d4535],[1,221,6,1,'SEEDS',0xb0804b],
 [-1,235,14,2,'BENEVOLENT HALL',0x944039],[1,249,10,1,'HO  •  NOODLES',0x978459],
 [-1,267,11,1,'INFIRMARY',0x7e8780],[1,299,12,2,'ST AGNES',0x9d9b82],
 [-1,321,11,1,'CLAIM  8',0x6d5b44],[1,343,11,1,'FARRIER',0x7e6340],
 [-1,383,13,1,'ENGINE SHED',0x9a593b],[1,584,11,1,'OBSERVATORY',0x62757a],
 [-1,598,12,1,'Bunker 06',0x787e74]
].map(([side,m,w,floors,sign,color])=>({ ...at(m,side*11),m,side,w,floors,sign,color,id:'lot'+(side<0?'W':'E')+m}))
// Road houses, relay barns and abandoned settlements between landing and town.
export const mileposts=[]
for(let mile=1;mile<=11;mile++){
 const m=south+Math.round(mile*1609.34)
 mileposts.push({...at(m),m,name:'Mile '+mile+' · '+['The Cut','Half Moon','Slate Ford','White Spruce','Stove Camp','Halfway','The Grade','Bell Creek','Switchback','Old Toll','First Snow'][mile-1]})
 for(let k=-2;k<=2;k++){
  const n=m+22*k,side=(mile+k)%2?1:-1
  buildings.push({...at(n,11*side),m:n,side,w:12,floors:k===0||((mile+k)%3)?1:0,
   sign:k===0?'MILE  '+mile:k===1?'HAY':'',color:[0x7e5847,0x687267,0x975941][mile%3],id:'road'+mile+'_'+k})
 }
}
export const lots=Object.fromEntries(buildings.map(b=>[b.id,b]))
// Keep the original lot key. The room sits west of an eight-metre stair
// cut, aligned to the 4 m terrain grid and entirely within a single tile.
export const bunker=lots.lotW598
bunker.x=lastChance.x-16
export const bunkerDepth=4
export const stairCut=(x,z)=>x>bunker.x+4&&x<bunker.x+12&&Math.abs(z-bunker.z)<2
export const onStairs=p=>stairCut(p.x,p.z)&&Math.abs(p.z-bunker.z)<1.4
export const plotAt=m=>buildings.find(b=>b.m===m)
export const insideLot=p=>buildings.find(b=>b.floors&&Math.abs(p.x-b.x)<3.82&&Math.abs(p.z-b.z)<b.w/2-.16)
export function blocked(x,z){
 if(!inTown(x,z))return false
 const dx=Math.abs(x-lastChance.x),m=lastChance.z-z
 if(Math.abs(m-510)<18.2&&dx>1.96&&dx<2.55)return true
 if(dx<1.28&&Math.abs(m-403)<1.6)return true
 if(Math.abs(dx-3.53)<.53&&Math.abs(m-8)<.54)return true
 // Keep the buried rooms accessible only through the stairwell.
 const bx=x-bunker.x,bz=Math.abs(z-bunker.z)
 if(bz<6.4&&bx> -4.45&&bx<4.25){
  if(bx< -3.55||bz>5.55||bx>3.55&&bz>.78)return true
  if(bz>4.1&&Math.abs(bx)<2.85||bx< -2.24&&bz<3.5)return true
 }
 if(bx>=4.25&&bx<12.4&&bz<2.45&&bz>1.34)return true
 if(dx<6.6||dx>15.4)return false
 return buildings.some(b=>{
  if(!b.floors||b===bunker)return false
  const u=(x-b.x)*b.side,v=Math.abs(z-b.z)
  return Math.abs(u)<4.29&&v<b.w/2+.27&&(u>3.7||v>b.w/2-.28||u< -3.69&&v>.71||u>2.24&&v<1.45)
 })
}
export function safeLanding(p,fromFlight=false){
 if(fromFlight&&insideLot(p)===bunker)return Object.assign(p,at(bunker.m,3.8))
 if(blocked(p.x,p.z))p.x=lastChance.x+(Math.abs(chain(p)-510)<19||Math.abs(p.z-bunker.z)<7?0:p.x<lastChance.x?-5:5)
 return p
}

// A narrow pedestrian deck spans the cut. The terrain sampler stays below
// the planks so the creek remains visible from either bank and the air.
export const spruceSpan={...at(487),m:487,name:'Two Baskets Bridge',tip:'Walk north under the spruce canopy. Stop at the crown to look down the gorge.'}
export const bridgeRise=m=>Math.max(0,1-((m-510)/18)**2)
export function deckHeight(x,z){
 const m=lastChance.z-z
 if(Math.abs(z-bunker.z)<6){
  const u=x-bunker.x
  if(u>=-4&&u<=4||stairCut(x,z))return grade(bunker.m)-bunkerDepth*Math.min(1,(12-u)/8)
 }
 if(Math.abs(x-lastChance.x)<2.46&&Math.abs(m-510)<=18)return grade(m)+bridgeRise(m)*2.64+.26
}
export function creek(m){
 return Math.max(0,Math.min(1,(16-Math.abs(m-510))/8))
}

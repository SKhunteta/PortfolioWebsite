// Regional ephemera. Objects stay at their sources. Only purchases, the
// display location and the playground decision travel in a city save.
export const toys={
 wood:{name:'Little Lantern · carved cedar',year:1989,color:'#c57941',price:18},
 moss:{name:'Moss · corduroy plush',year:1976,color:'#779978',price:5},
 berry:{name:'Salmonberry · velvet plush',year:1976,color:'#df7358',price:7},
 tide:{name:'Tide · wool plush',year:1976,color:'#5499ae',price:6}
}
export function restore(s){
 const old=s.lantern
 const owned=[...new Set(Array.isArray(old?.owned)?old.owned.filter(k=>typeof k==='string'&&Object.hasOwn(toys,k)):[])]
 const shelf=Number.isSafeInteger(old?.home)&&owned.includes(old?.shelf)?old.shelf:''
 s.lantern={owned,shelf,home:shelf?old.home:null,
  restored:old?.restored===true,letter:owned.includes('wood')&&old?.letter===true}
 return s.lantern
}
// A personal $40 market voucher covers one of each. Never debit municipal
// accounts for souvenirs or allow repeated refunds on load.
export const credit=l=>40-l.owned.reduce((n,k)=>n+toys[k].price,0)
export function buy(s,site,id){
 const l=s.lantern
 if(!sites[site]?.stock?.includes(id)||l.owned.includes(id)||credit(l)<toys[id].price)return false
 l.owned.push(id)
 return true
}
export function restorePark(s){
 if(s.lantern.restored||!(s.cash>=4))return false
 s.cash-=4
 s.lantern.restored=true
 return true
}
export function shelfToy(l,home){
 return l?.shelf&&l.home===home.seed?l.shelf:
  !home.staged&&home.seed%7===0?['moss','berry','tide'][home.seed%3]:null
}
export const sites={
 stacks:{label:'Local television',title:'Central Library · Film desk',items:['bird','seal','storm']},
 museum:{label:'Family films',title:'Quay Pip Museum · Community reels',items:['lake','survey']},
 exchange:{label:'Magazine rack',title:'Old Exchange · Upstairs',items:['designer']},
 music:{label:'Listening booth',title:'Stay Loud Records',items:['call']},
 market:{label:'Flea market',title:'Salt Market · Flea stall',stock:['berry']},
 salt:{label:'Antiques',title:'Salt Gardens · Ellis Antiques',items:['box','inn'],stock:['wood']},
 wings:{label:'Packet ledger',title:'Port Ellis · Dispatch board',items:['fare']},
 lift:{label:'Oral history',title:'Bellhaven · Fishing pier',items:['bow']},
 iceprint:{label:'Field notebook',title:'Stillwater · Guide’s shelf',items:['ranger']},
 chair:{label:'Children’s shelf',title:'Spruce Books',items:['book','fire']},
 light:{label:'Keeper’s log',title:'Spruce Point Light',items:['keeper']},
 bar:{label:'Play Lantern Rescue',title:'The Dry Sock · Corner cabinet',items:['game']},
 park:{label:'Playground notice',title:'Spruce Narrows · Pocket park',items:['park']},
 pier:{label:'Safety pamphlets',title:'Marine Highway · Ticket office',items:['poster']},
 trading:{label:'Thrift shelf',title:'Mercy Harbor · Trading Company',stock:['moss']},
 union:{label:'Union archives',title:'Black Bear · Local 84',items:['survey','miner']},
 general:{label:'Secondhand bin',title:'June’s General Store',stock:['tide']},
 school:{label:'Drawing drawer',title:'Widow’s Inlet · Schoolhouse',items:['drawing','winter']},
 radio:{label:'Aircheck reels',title:'Widow’s Inlet · Radio Room',items:['call','wire']},
 dock:{label:'Mail pouch',title:'Community Dock',items:['fare','steamer']},
 chapel:{label:'Winter lights',title:'Mercy Harbor · Grace Fellowship',items:['winter']},
 shelf:{label:'Souvenirs',title:'The window shelf'}
}
export const northern={'Marine Highway landing':'pier','Mercy Harbor Trading Company':'trading',
 'Local 84 · Union Hall':'union','June’s General Store':'general','The Schoolhouse':'school',
 'The Radio Room':'radio','Community Dock':'dock','Grace Fellowship':'chapel'}
export function street(d,p,walk){
 const near=(x,z,r)=>Math.hypot(p.x-x,p.z-z)<r
 if(d===7){
  if(near(-30,31,5.5))return 'bar'
  if(near(-26,-33,7.5))return 'park'
  if(near(-63,0,4.5))return 'pier'
 }
 if(!d&&near(-59.68,-14.83,1.6))return 'museum'
 if(!d&&near(-56,-15,5))return 'music'
 if(!d&&near(-60,-20,6.8))return 'museum'
 if(d===5&&near(14,17,3.6))return 'salt'
 if(d===5&&near(-89,-21,4.5))return 'pier'
 return walk!=='pier'&&sites[walk]?walk:null
}

export const items={
 keeper:['1887','The walk down','Trimmed the wick. Fed the hens. A light followed me home again, waist high. At the turn I put my lantern out. The other one went on ahead.'],
 drawing:['1894','What I saw from the skiff','The teacher has written “Moon?” in blue pencil. A smaller hand has crossed it out.'],
 miner:['1903','Inside a union dues book','Tom shared his lunch with the little fellow. Set half the bread on a nail, same as yesterday. Same half hanging there when we came up.'],
 fare:['1906','Winter packet · Rose','PORT ELLIS    43 aboard\nLONGWATER    44 ashore\n\nSame little stowaway as last winter. No fare collected.'],
 wire:['1908','Gazette clipping · Lost time','The valley office will repeat Friday’s telegrams without charge. Two short marks and a long one, followed by two more short marks, spoiled every price sent south.'],
 steamer:['1912','A piano in the freight list','School upright. One leg loose. Last commercial sailing out of Last Chance. The purser lists the families who went south. Someone has added “Ada says to send lamp oil.”'],
 fire:['1926','The night Spruce Narrows burned','Mrs. Pell saw a boy in a yellow coat. The baker swore it was a bird. All six households heard the same whistle at their bedrooms before the roof caught.'],
 bow:['1930s','The little passenger’s seat','“Granddad would put the bait anywhere but there. Once I sat on the bow and he moved me by the straps of my overalls. Said I was sitting on somebody’s luck.”\n\nEve Voss, recorded at the net loft.'],
 survey:['1947','Roll 6 · Forestry survey','Contact print, north fork. A crease runs through the spruce on the right. The surveyor ordered another print without cropping the edge.'],
 book:['1948','The Little Light That Waited','M. Vale · Spruce Press · Library binding'],
 inn:['1953','Little Lantern Motor Inn','A sun-bleached postcard from Route 1, just outside Port Ellis. “Room six smells of cedar. From bed you can see the bellhop blink.” The clerk has stamped CLOSED across the address.'],
 ranger:['1958','Transect 12 · Rain','May 4   Curious disposition. Appears entirely unafraid of humans. Particularly interested in birds.\nJune 8   Have yet to observe it feeding or sleeping.\nSept 3   I am beginning to suspect it recognizes me.'],
 poster:['1961','The little deckhand','Marine Highway safety leaflet · Fold along the dotted line. Keep the yellow lane clear. Count the children in your party before leaving the car deck.'],
 bird:['1967 · Reel 1','Lantern and the Sea · The stray',''],
 seal:['1967 · Reel 4','Lantern and the Sea · Low water',''],
 storm:['1967 · Reel 9','Lantern and the Sea · Fog bank',''],
 lake:['1974 · Super 8','First swim of the year','Lowe family collection · Camp Three. The camera ran for twelve seconds before the spring wound down.'],
 box:['1982','Lantern Loops','Unopened. The price sticker covers the best-before date. On the back, a pencil line stops at the first bend.'],
 call:['1983 · 1:16 AM','After the weather','“Line two, you’re on. … Are you out on the water? … Len, have we got that on tape?”\n\nTwo short tones, a long one, two short. The caller never speaks.'],
 game:['1986 · Free play','Lantern Rescue',''],
 park:['1994','Keep the old shell?','The council has marked the fiberglass climber for removal. The original mold is gone. The boatyard can patch the split seam and match the old paint.'],
 designer:['2026','From the sketchbook','Industrial Design Monthly · Companion prototypes\n\n“I used to draw him constantly as a child. My mother said I’d been drawing him since before I could speak. Growing up in the Longwater, you find ways to entertain yourself.”\n\nThe next four pages cover battery life.'],
 letter:['1989','Under the paper lining','Dear Samuel,\n\nYour grandfather made this one himself. He says the ones in the shops never get the eyes quite right.\n\nHe should know. He saw one when he was your age.\n\nLove, Grandma.'],
 winter:['December','The way home','“We paint the eyes last. Two thumbs in the ink, both at once. Then we hang one outside every house so the last person off the boat can find the trail.”']
}
export const pages=[
 'Each night a little light waited at the mine. Every man who came up gave it his name.',
 '“Good night, Will.” “Good night, Tom.” The little light knew all the names by heart.',
 'One day the men put their picks on a boat. They took their beds and the school piano, too.',
 'In the spring a tree grew through the stairs. In the autumn a bird made a nest in the bell.',
 'The forest grew tall enough to hide the mountain.','At the end of the path, the little light waited.'
]

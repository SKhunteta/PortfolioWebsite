import {season,callAt} from './seasons.js'

// All positions are street metres. A map pin, walk, photograph and resident
// errand use the same public spot even if the building next door changes.
const west=-Math.PI/2,east=-west
export const walks=[
 ['walk-pier',0,-59,-78,west,'Cruise Pier · Steamer Hall','The iron rings take market awnings in November.','In the 1890s a steamer took coal here. A grand hotel tried to keep the passengers. After the war the coach parties got numbers. Today the Board has crossed out the year on its overnight application again.'],
 ['walk-clock',0,-59,-6,west,'Harbormaster’s Clock','Four generations have folded the chips into boats.','Halyard’s window faces the clock. A man with two parcels has been holding the dry end of the bench for a stranger. They have done this all winter. Neither knows a name. The Alderton Freeze, they call it.'],
 ['walk-market',0,-16,-11,west,'Salt Market · Busker Board','Two names on Tuesday. There’s room for one case.','The same two families have appealed the dry pitch for thirty years. Marrow & Sons Fish throws the first fish and hands over the rest. At The Brass Kettle, twelve stools. The twelfth turns towards the music.'],
 ['walk-exchange',0,46,-85,west,'Old Exchange · Tea Room','The price board still has a space for grain.','Upstairs, the Exchange Tea Room has its own entrance. Downstairs, Second Tide Records takes trades. The brass hooks have heritage protection. The family that owns the counter has a buyer.'],
 ['walk-green',0,-61.6,17,east,'Ferry Green · Pier Coffee Cart','The coffee window still has a slot for tickets.','The choir leaves a rest long enough for the ferry horn. At the bandstand a bass has pencilled the sailing times between the bars.'],
 ['walk-debate',0,8,15,east,'Terminal Yard · Four proposals','One parking space has hosted thirty years of meetings.','A night worker has marked the last bus in red. A teacher has drawn a kitchen above the station. One card shows a west bench. The fourth has the seal of the Tourism Board.'],
 ['walk-music',0,-56,-15,east,'Aster Court · The Undertow','You can hear the drain on the first pressing.','Stay Loud sells a map to pay for a room at Arcade Rehearsal Rooms. It shows the basement drain that kept time on the first records. Dev keeps folding that part under.'],
 ['walk-arcade',0,46,15,west,'West Arcade · Lantern Room','The cooks eat after the last set.','Rain on Edwardian glass, a brushed cymbal. At Kiln & Copper the first bowl of noodles goes out when the kitchen across the court closes.'],
 ['walk-porch',0,30,6,0,'Willow Lane · Book box','Luis puts the tape down the inside of the spine.','Off Willow St the porch circuit keeps a spare hockey net. Hollis Corner Store has held the key since 1961. Four to nine is chalked on the shed. Fiona leaves cuttings here in cups.'],
 ['walk-hotel',0,46,-65,west,'Montane · Lobby collection','The ice reaches the edge of this dance card.','Glacier Room, 1909. The old lobby print has a nick on its right edge. Beside it hangs the original “Leave the city behind” brochure. The Montane Lounge still offers an overnight special.'],
 ['walk-stacks',0,9,-31,east,'The Stacks · Central Library','The radiator has a row of wet books on it.','The city’s warmest free room takes the overflow from Rainier Books. The Rain Check lends in a shower. The Alderton Journal and the Ministry share a stone stair. Upstairs another law floor is being measured for flats.'],
 ['walk-eastbank',0,97,-29,west,'Eastbank · Cedar Walk','Someone has filled the dog bowls again.','Cascade Systems money put glass over the rail yards in the nineties. Fernlight Labs paid for the bowls. A roof garden model for Eastbank Commons stands in a window. “No rain in it,” the old city says.'],
 ['walk-basin',0,-59,-92,west,'North Basin · Basin Ropeworks','Count the orange cranes. They belong to Sound Freight.','The Port Authority faces the ships. Kestrel Aero draws parts for Ellis Air above the fish sheds. The Shed shares a lathe. Tallow & Tar has put a price on the eggs. People here know what followed the glass across the tracks.'],
 ['walk-scale',2,10,9,east,'Mill Lane · Porch scale','Jo weighs the basket wet. Rain is heavy.','An excursion guide’s grandmother brought a baby scale to Farm Supply. The pie earns her family more than the coach ticket does. One subdivision more, Jo says, and we’ll be somewhere people sleep.'],
 ['walk-berry',2,26,0,east,'Barn No. 4 · Picking clock','Look for blue wool where the moose turned.','Ivo marks the last cane left standing. The Bells remember a promised siding. The agent’s daughter says her father only asked for the price of one.'],
 ['walk-supper',3,17,34,east,'Wild Pear · Packhouse table','An apple holds every place at supper.','Nico puts his office shoes under the churn and his farm boots on. A pass saves a seat as surely as a family name. The upper orchard has another offer from the city.'],
 ['walk-cream',3,10,9,east,'Creamery · Cider press','Sol cuts the apple across. There’s a star.','The dairy says milk paid for the pass road. Mara Pell’s ledger calls it a loan in apples. The first guide to show the star was Sol’s grandmother.'],
 ['walk-iceprint',4,30,-61,0,'Glacier lodge · Brass nail','Hold the old print here. The ice was in both corners.','The lodge guides put every passenger in the same place. Fen found a century of photographs taken from this nail. A shelf of bare stone fits inside the old outline now.'],
 ['walk-gauge',4,34,12,east,'Red Bridge · Gauge','Etta knows the score before she looks.','Two steps up. Cam can tell by the lower note. Rain like this is city weather, the fitters say. They would like the river named on the bill.'],
 ['walk-salt',5,10,14,east,'Salt Gardens · Tasting spoons','The spoons turn over before the covers go on.','The Salt family says the first pilots followed the shine of the pans. The pilots remember a safe stretch of water. Both go to the west café for breakfast.'],
 ['walk-wings',5,-82,-98,west,'Float pier · Dispatch board','The old coal tally holds the flight list now.','Three generations writing departure times. “We’re the ones who get you there.” The breakfast cook came down from the city when the rent went up. She calls it hallway rent here.'],
 ['walk-tin',6,-36,15,east,'Cannery · Show tin','Listen for two strokes of the bell.','Nellie starts the demonstration. Behind her the whole line starts work. Her grandmother rang twice as well. Nobody remembers which bell came first.'],
 ['walk-lift',6,-41,46,west,'Fishing pier · Spare gloves','Someone left a dry pair for you, too.','The first time Eve heard “inside, then,” a shirt her size was hanging by the stove. On a launch day every hand in the village seems to have a place along the rail.'],
 ['walk-chair',7,-36,-14,east,'Spruce Books · Reading chair','A book is drying in the empty chair.','A dry name is the one you choose here. Su leaves last names off the winter list. Nell saves two folders of music, even on nights the choir boat cannot run.'],
 ['walk-light',7,-41,63,east,'Spruce Point · Flash count','The flashes come from out beyond the narrows.','Alma says the first landing fee went back in pennies. The reading circle says nobody offered one. No liner or tender lands here. A public ferry is quite another matter.']
].map(([go,d,x,z,yaw,name,pip,story])=>({go,key:go.slice(5),d,x,z,yaw,name,pip,story}))
export const byWalk=Object.fromEntries(walks.map(p=>[p.key,p]))
export const localWalks=Array.from({length:8},(_,d)=>walks.filter(p=>p.d===d))
export const album=['pier','hotel','iceprint']
export const yardOptions=[
 ['Family flats',{style:1,h:6,mat:1,cover:true,reserve:2,trees:2,roof:true}],
 ['Cruise ticket hall',{style:5,cover:true,trees:0}],
 ['West bench park',{style:4,trees:5,art:true}],
 ['Keep the parking',{style:6,trees:0}]
]
export function yardNews(s){
 const p=s.lots[2]
 if(s.jobs.some(j=>j.i===2))return 'Work begins opposite the station'
 if(!p||p.style===6)return 'Night shift keeps its parking'
 if(p.style===5&&p.cover)return 'Passenger hall takes the old parking lot'
 if(p.style===4)return 'A park opposite the station'
 if(p.style<4||p.style===7)return 'Homes across from the platform'
 return 'A new use for the station lot'
}
export function localMoment(s,p){
 const f=season(s),call=callAt(s,p.d)
 const hour=s.minute/60
 const rail=s.region.rail
 switch(p.key){
 case 'pier':return call?'Six hours ashore. The crew, stores and owners all come from outside the Sound.':f.ships?'Gull & Pennant has put the postcards out.':'Gull & Pennant · See you in May. The winter stalls are under the iron roof.'
 case 'clock':return hour<12?(s.weather===2?'“The range is out.” The whole queue turns.':'“Is the range out?” Somebody wipes the window.'):'“A ship’s morning” means you didn’t stay to learn the back way in.'
 case 'green':return ({1:'First Dry Day. Everybody brought a blanket. Nobody sent an invitation.',2:'Choir Festival. The basses are taking their note from the engine.',4:'Last Ship Day. The folding chairs face the water again.',6:'Winter Lights. Children on shoulders check the lowest bulbs.'})[f.festival]||'One cup has gone cold waiting for the second singer.'
 case 'debate':return yardNews(s)+'.'
 case 'eastbank':return hour>=17&&hour<23?'Night Market. A dog at the first stall answers to a whistle from the last.':'The stall numbers wash away each morning.'
 case 'porch':return hour>=16&&hour<21?'The last busker to leave the market keeps score on a paper bag.':'The net key is back at Hollis. Someone brought a cutting in a coffee cup.'
 case 'hotel':return f.ships?'Today’s sailing is chalked under the overnight rate.':'The wedding party has the Glacier Room to itself.'
 case 'arcade':return hour>=21||hour<2?'Three wet aprons on one chair. The noodle counter has kept the end seats.':'The first rehearsal comes up through the floor.'
 case 'market':return hour<10?'The first fish goes over the counter in the air. The next one is wrapped.':'A saucer on the twelfth stool holds the busker’s place.'
 case 'exchange':return hour>=17?'One last record before Noor takes the box home.':'The tearoom will lend you a dry sleeve for your record.'
 case 'iceprint':return call?'A guide fits each visitor’s camera against the same brass nail.':'Someone left the uncropped print. The glacier ran all the way to the edge.'
 case 'salt':return s.weather===2?'The covers are off. Dina is teaching a child to use the back of a spoon.':'One drop, and six hands reach for the red covers.'
 case 'tin':return call?'Nellie wipes the show tin. The girl in the front row is watching her hands.':'With the visitors gone you can hear the second bell from the pier.'
 case 'music':return hour>=16||hour<1?'A cymbal case props the back door open.':'Stay Loud has tucked the night’s bill behind the drainpipe.'
 case 'stacks':return s.weather===0||s.weather===3?'The rain loan is on. Return it at the bar after closing.':'The bookseller is looking for a second storefront.'
 case 'basin':return rail[2]||rail[3]?'They’ve pencilled a valley departure under the port shifts.':'Astrid remembers the bridge money going to the hotel. The hotel kept its receipt.'
 case 'scale':case 'berry':return f.festival===3?'Every card is out of the clock. Even the cook is picking.':rail[2]?'Someone has left a flat of berries for the conductor.':'The last van time is chalked on a crate by the road.'
 case 'supper':case 'cream':return f.harvest?'The press handle is off. Six late places are still laid.':rail[3]?'A train pass holds the page in the family ledger.':'Tonight someone still has to drive down for the last coach.'
 case 'gauge':return s.region.industry.plant?['A steady roar.','A low hum.','A thin note.','Both steps awash.','Snow on the top step.'][s.weather]:'The old power canal is waiting for a turbine.'
 case 'wings':return call?'The float pilots have put the glacier photographs in the window.':'The dispatch desk has left a place for the mail sack.'
 case 'lift':return s.region.industry.job?'The gloves are out. The lift is busy.':s.region.industry.done?'Another boat back on the water.':'A worn chalk line shows where a hull would clear the pier.'
 case 'light':return call?'One long row of lights goes by without a landing.':'Only the public boats are on the board.'
 case 'chair':return f.month===12||f.month<3?'Tonight the circle reads aloud. Leave your boots at the door.':'The last page is held down by a smooth stone.'
 default:return call?'The excursion party leaves before the rain lets up.':s.weather===4?'Someone has cleared one careful path through the snow.':'Someone has left an umbrella by the door.'
 }
}

const columns={
 0:['One application, another year','The Tourism Board has asked for an overnight berth again. At Montane the frame for the answer has been empty for a century.'],
 2:['The price of a pillow field','“A house is fine,” says Jo Bell. “I want to know where the person in it will work.”'],
 3:['Six places held at the packhouse','One of the Pells comes in from the city. His mother leaves a windfall beside his plate.'],
 4:['A survey made of holidays','The lodge has asked for passenger prints with their edges intact. The old ice line runs off both sides.'],
 5:['Breakfast with the first shift','Zuri Dean comes in before the planes. Like two other cooks at the airport, she used to rent in Alderton.'],
 6:['Whose bell was it first?','The Voss family has shown visitors the same tin for three generations. The workers and the tour still start together.'],
 7:['Small print on the winter list','The reading circle requests first names only. Returned books may be left on the empty chair.']
}
export function column(s,d){
 const f=season(s),call=callAt(s,d)
 if(call)return d===7?['One more row of flashes','The liner passes outside Spruce Point. The landing stays clear for public boats.']:
  [call.label+' · '+call.visitors.toLocaleString('en-US')+' expected','Aurora Coastal keeps the advance bookings. Local guides and counters expect to keep $'+call.retained.toLocaleString('en-US')+' of the party’s estimated $'+(call.outside+call.retained).toLocaleString('en-US')+'.']
 if(d===6&&s.region.industry.job)return ['Dry gloves on the rail','The lift is busy. Even the coffee counter has put up a sign saying “Back after launch.”']
 if(d===0&&[1,2,4,6].includes(f.festival))return [f.name+' on the Green',localMoment(s,byWalk.green)]
 if(d===0&&s.day%3===1)return [yardNews(s),'The four drawings at Terminal Yard have been out in the weather so long the blue pencil has gone white.']
 if(d===0&&s.day%3===2)return ['Stay Loud passes the hat','The Undertow will cover a week of practice rooms. A month’s rent is another matter.']
 if(d===2&&f.festival===3)return ['An empty clock at the barn',localMoment(s,byWalk.scale)]
 if(d===3&&f.harvest)return ['Supper at the old packhouse',localMoment(s,byWalk.supper)]
 if(d>=2&&d<=5&&s.region.rail[d]&&s.day%2===0)return ['On the line at last','The first conductor to call the stop gets the old coach sign. Three families have put in a claim.']
 return columns[d]
}
export const requests={
 0:['Four cards are pinned up at the station. Could you look at all four before the crews come?','walk-debate','Visit Terminal Yard'],
 2:['Could you put the stop close enough to carry a full flat of berries?','buses','Try a bus route'],
 3:['Six of us still eat here on Sundays. Could one of us afford to move back?','housing','Check housing'],
 4:['I’ve got more water than I can use this morning. Can we keep some for tonight?','hydro','Check the battery'],
 5:['I’d like to buy my groceries between the breakfast shift and the boat.','groceries','Find a site'],
 6:['Could we take a second kind of boat on the lift?','yard','Check the machine shop'],
 7:['We’ve a sack of books for the mainland. When is the next public boat?','passage','Check the ferries']
}

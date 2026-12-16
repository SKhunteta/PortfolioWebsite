// All edition and object identifiers are stable save keys. Only identifiers,
// never markup or the text of the archive, are read from a player's save.
import {at,bunker,buildings,plotAt,mileposts,lots} from './lastChance.js'

export const timeline=[
 ['Before the rush','Families of the Reed Water community maintain fish camps and a portage between the two creeks. Descendants still return for the salmon count.'],
 [1897,'A gravel bar above the forks yields gold. The first winter camp takes the name Last Chance.'],
 [1898,'Thousands come upriver on steam packets. Tents line the entire freight road.'],
 [1899,'Incorporation. The town issues its first tax roll.'],
 [1901,'The valley census reaches 12,684. The last household on the roll lives in a freight wagon.'],
 [1903,'The municipal dynamo starts. Electric cars run between the hotel and the mill.'],
 [1905,'A bakery fire destroys most of Lower Broadway. The theatre is rebuilt on the same sill.'],
 [1907,'A strike at the stamp mill divides the valley.'],
 [1909,'Harrow Consolidated goes bankrupt. Stores stop taking its paper.'],
 [1910,'Bell Creek changes course through the hotel. The old channel never fills again.'],
 [1912,'The last commercial steamer takes the school piano south.'],
 [1938,'Ada Bell, the last permanent resident, dies in her cottage.'],
 [1958,'An army weather detachment excavates Bunker 06 beneath the ridge above Two Baskets Bridge. Crews rotate in from Widow’s Inlet.'],
 [1969,'The last two observers carry the weather station down the freight road in pieces. The concrete shell stays on the ridge.'],
 [1974,'The Longwater Historical Society installs the brass plaques.'],
 ['Today','Population 0. The river remains a working fishing ground. Visitors use the storm register at the gate.']
]
// Each surviving number is a complete one-sheet edition. The fire and flood
// have left conspicuous gaps in the run.
export const papers=[
 ['17 Sep 1897','COARSE GOLD ABOVE THE FORKS','Tom Bell returned on foot Tuesday with three small bottles of washed gravel. At the outfitter’s counter he poured the contents into a saucer. Six men left their breakfasts to follow him back up the creek. The saucer has since been stolen.','Downriver','The fishing families ask packers to leave the old portage free. Bell says his party would have lost both horses without their bridge.','WANTED  •  One good stovepipe. Apply at the tent with the burnt roof.'],
 ['6 May 1898','THE WHARF RUNS OUT','Three boats came in abreast at noon. The outside boat landed its passengers through the saloon of the middle boat, to the considerable profit of the latter. The wharf agent has stopped counting at two thousand arrivals this week.','Freight notes','Mrs Ho came up on the Rose with a laundry mangle, a barrel of eggs and three hens. Two escaped at the landing. Please return them alive.','TO LET  •  Floor space. Own blanket. No boots on tables.'],
 ['12 Jul 1899','A CITY BY ELEVEN VOTES','Incorporation passed on yesterday’s second count. The first question before council is whether a man living on a raft ought to pay the paving levy. A deputation from the rafts is expected Friday.','At the polls','Vale pledges a railway to the coast before snow. Pike asks who is to pay for the tunnel. Both candidates have hired the same brass band.','NOTICE  •  Council sits in the laundry until the plaster dries.'],
 ['2 Nov 1901','TWELVE THOUSAND SIX HUNDRED AND EIGHTY-FOUR','The enumerator walked the twelve miles twice to settle the question of the Bell twins. They sleep above the kitchen all week but go home on Sunday. Mrs Bell produced the family Bible. Each child has been counted once.','From the hall','Chinatown’s new reading room opens tonight with a box of books sent up by the coastal association. Lin Ho will take letters for the return boat.','SATURDAY  •  Nell Vale plays at the North Star. Gentlemen to leave wet coats below.'],
 ['3 Dec 1903','LIGHT ALL THE WAY TO THE MILL','At four o’clock the lamps came on one after the other. In their light the first electric car ran from the North Star to No. 2. No tickets were sold. Everyone got off at the school and ran beside it.','Correction','We called the line a railway. It is a streetcar. The railway promised during the election has yet to get farther than the mayor’s desk.','FOUND  •  Pair of blue mitts on the last bench. Conductor.'],
 ['14 Jun 1905','EXTRA   /   BROADWAY BURNS','This sheet is set in borrowed type. Fire broke through the bakery roof before dawn. Men cut the boarding house in two to save the theatre but sparks crossed the gap. The stone vault is standing. The bank around it is gone.','Relief','The cooks at the Benevolent Hall served 406 bowls of rice yesterday. Families sleeping in the school are asked to fold the desks up by nine.','FREE  •  Clean stockings and writing paper at Ho’s.'],
 ['21 Feb 1907','STAMPS FALL SILENT','At the change of shift the men left their lamps on the hook and walked out together. The company calls the dispute a matter of ten cents. The men say it is a matter of who pays for the hour spent going underground.','Letters','Sir, my husband is at the gate and my brother is working inside. Please omit the list of names you propose to publish. — A. Bell','SUPPER  •  Bread and soup at the hall. Both shifts welcome.'],
 ['9 Oct 1909','RECEIVER AT HARROW HOUSE','The company failed to meet Friday’s payroll. Its safe held sixty dollars in coin and a photograph of a yacht. The receiver will hear wage claims first. Men waiting in the rain have been given numbers written on playing cards.','Exchange','Harrow ordinary shares, no bids. Teams and harness sell well. A whole street of cottages fetched less than a good horse.','CASH ONLY  •  Groceries sold at cost until the next boat.'],
 ['16 Apr 1910','THE CREEK TAKES A STREET','Bell Creek came through the lobby of the North Star at two in the morning. The clerk saved his register by setting it on a tray. There are fish in the intersection. The creek is still running there at press time.','Rail report','The two river piers have gone. A string of sleepers hangs from each end of the bridge. Use the footpath on the west bank.','LOST  •  A red door, number 18, with a good brass knocker.'],
 ['28 Sep 1912','LAST BOAT AT HIGH WATER','The Rose will take neither ore nor horses on her last commercial run. The purser has made an exception for the school piano. Nine children will each be responsible for carrying one piece of the bench down the gangway.','From the printer','Ada Bell has the key to this office. Anyone wintering over may take the blank paper. The printed copies under the stairs are to stay dry.','FINAL ACCOUNT  •  All subscriptions cancelled. We owe you eleven Saturdays.']
]
export const families=[
 ['Bell','Tom Bell · prospector','Ada Bell · cook and later caretaker','Their twins Kit and June took the mail run south in 1912.','W180','bell','discovery',0],
 ['Ho','Mei Ho · laundry proprietor','Lin Ho · daughter, typesetter and secretary','Lin kept the return addresses of eighty-three families in the hall ledger.','E57','ledger','hall',1],
 ['Vale','Nell Vale · pianist and teacher','Elias Vale · father, alderman','Nell took her class to Widow’s Inlet. Elias stayed through the flood.','W157','school','poster',2],
 ['Harrow','Edith Harrow · surveyor','Jonah Harrow · brother, company director','Edith drew the workings. Jonah mortgaged them twice.','W145','shares','survey',3],
 ['Pike','Ira Pike · printer','Ruth Pike · sister, photographer','Ruth made the glass plates. Ira printed her pictures on the back of the Sunday sheet.','E94','press','plates',4]
]
export const graves=[
 ['Bell family','Tom Bell · 1860–1908. Ada Bell · 1867–1938. Two little handprints set into the concrete between the stones.'],
 ['Mei Ho','1853–1924. A granite marker placed by Lin. “Mother kept the stove going.” Spring bulbs come up inside a border of blue glass.'],
 ['Elias Vale','1845–1911. A relief of a locomotive carved above his name. There was never a railway to the coast.'],
 ['Edith Harrow','1872–1906. The obelisk is graduated in survey feet. Her brass level is set into the base.'],
 ['Ira Pike','1868–1910. A printer’s fist points to the dates. Ruth set the inscription in her brother’s type.'],
 ['Unknown miners','Six numbered crosses, no names. A pair of boot soles rests under the last cross.'],
 ['The workers’ plot','Twenty stakes marked only with the shift, East or West. Someone has replaced the rotten stakes with cedar.'],
 ['A mossy board','Only the first two letters, I S, and a date in February can still be made out.'],
 ['The river crew','Rose packet deckhands · spring of 1898. A length of chain runs round three stones.']
].map(([name,text],i)=>({name,text,id:'grave'+i,m:271+8*(i%3),dx:18+5*Math.floor(i/3),kind:'Grave',...at(271+8*(i%3),18+5*Math.floor(i/3))}))
const objects=[
 ['register',0,'Register','Storm shelter visitors','S. Ibarra, 2040. New roof over the register. • K. Ho, 2041. Brought the children up to see the blue glass. • Fisheries crew, 2042. Water at the third nail.'],
 ['freight',-18694,'Manifest','The Rose, freight and livestock','Fourteen dogs for the relay teams, seven pack mares, six crates of poultry. A later hand has written “no room on return sailing.” The steamer lies on her side beyond the broken wharf.'],
 ['ticket',-18680,'Postcard','A berth on the Rose','Dear Kit, I got a berth on the outside so I could see the hills all the way down. For the first half hour you could still see your mother’s apron on the line. — June'],
 ['play',-104,'Programme','The Orpheum reopens','A full house in a room with no seats. Bring a stool from home. The first act takes place on board a train, for which we have borrowed the mayor’s desk.'],
 ['keys',-85,'Piano','Saloon upright','The ivory has lifted off three keys. Five still sound. The initials N.V. are scratched into the music stand.'],
 ['dance',-68,'Dance card','A waltz for the fire brigade','Polka, two-step, supper, waltz. The floor has buckled. Fireweed now flowers through the boards where the orchestra sat.'],
 ['beds',-49,'Lodging book','Six men to a bed','Each rents the same cot for four hours. Beside the last entry the landlady has written “leave him till morning.”'],
 ['dogs',-27,'Kennel book','The Chance Dogs','The mail teams were turned loose when the line folded. Their descendants have woolly shoulders, pale socks and tails curled over their backs. A white-blazed dog answers to Birch. Sit quietly near the pack on three outings.'],
 ['hotel',62,'Register','The day the creek came in','16 April 1910. Rooms 1 through 5 under water. Guests moved upstairs. One salmon in the coal bucket. Clerk requests a longer broom.'],
 ['ledger',57,'Letter','Mei to Lin · never posted','Little Lin, the blue glass arrived in straw. I put it along the garden path so we can find the step when the lamps go out. Your room is above the laundry, just as you left it.'],
 ['fire',73,'Insurance return','The first spark','Oven flue split at the collar. Loss of premises total. The baker lists four loaves saved. Below that he has listed the names of all four recipients.'],
 ['shares',84,'Bank vault','Box 17 · Harrow Consolidated','Deposits, October 1909. A. Bell $11.04, N. Vale $32.20, J. Harrow $0.00. Inside the box are 4,000 cancelled shares and a mortgage on an already mortgaged mill.'],
 ['home',94,'Foundation','The Pikes’ doorstep','A brass mail slot lies in the nettles. Beneath it are a printer’s block and a tray for developing plates. The foundation is all that remains of the siblings’ house.'],
 ['press',97,'Newspaper','The Last Chance Gazette','The printer’s cabinet contains ten complete surviving issues. Turn the leaves in date order or pick a headline.'],
 ['census',109,'Municipal roll','Valley census · 1901','Total 12,684. Five surviving household slips are folded into the cover. The old plat is drawn from this book. Match a slip to two objects and a grave to complete each family history.'],
 ['plates',121,'Glass negative','Ruth Pike’s studio','Three plates survived in their lightproof envelopes. Hold each to the light. The small figure in the shift portrait stands between the miners, just below their elbows.'],
 ['court',136,'Court docket','The jail ledger','Pike v. Council. One night in the cells for refusing to take down a poster. On appeal the poster was ruled to be the property of the mayor.'],
 ['poster',157,'Election broadside','VALE FOR MAYOR','A RAILWAY BY CHRISTMAS. Every family a fare to the coast. On the reverse, in red ink, Pike asks “Which Christmas?”'],
 ['survey',145,'Diary','Edith’s field book','Jonah says a straight line from the door to the mine will do. I have drawn the creek, the footbridge and the long way round. It is the way we actually walk.'],
 ['kitchen',161,'Cookbook','Soup for a shift','For eighty men, two sacks of onions. In the autumn a bear came through the back door after the salmon skins. We moved the barrel up onto the roof.'],
 ['hens',177,'Farm tally','The escaped flock','Eight hens wintered in the rafters. The sawdust stays dry under the feed bins. Gather eggs before the ravens do.'],
 ['bell',180,'Diary','Ada’s final winter · 1938','I set two places again. A habit the hands keep longer than the head. Today I carried the second plate back to the cupboard without putting anything on it.'],
 ['school',196,'School desk','Nell Vale’s register','Monday, 9 present. Kit Bell, June Bell, Olive, Sam, May, Joseph, Clara, Ben and Rose. On the slate, 17 + 26 = __. A child has drawn the inlet as a blue mitten with a boat in the thumb.'],
 ['tea',218,'Menu','Jade Tea Rooms','Rice porridge at first light. Lunch for the laundry crew at eleven. The back table is reserved for those who need help writing home.'],
 ['garden',221,'Seed packets','Kitchen garden','Mustard greens and snow peas. Lin drew a planting diagram on the paper. The terraces follow the early sun along the riverbank.'],
 ['hall',235,'Minutes','Benevolent association · Lin Ho','The members vote to buy the empty lot for a garden. The reading room will keep a lamp lit until the last night shift gets home. Relief tickets are to be printed in both languages.'],
 ['noodles',249,'Receipt','Three bowls sent uphill','To the hospital, no charge. Please send back the bowls. The counter has three pale rings where they used to sit.'],
 ['nurse',267,'Ward log','Saint Agnes infirmary','Windows open to the south. The men ask that the bell be rung once at noon, so they can tell when to turn the pillows over to the cool side.'],
 ['church',299,'Bell rope','Saint Agnes Church','A little rain comes down the rope every time the bell swings. The sexton nailed a tin cup to the floor beneath it. The hill cemetery is behind the post office.'],
 ['wire',303,'Telegraph','An open circuit','Both copper ends hang loose above the desk. The relay still clicks from time to time. Watch the brass arm and the paper strip.'],
 ['claim',321,'Claim stakes','Claim No. 8','A claim drawn up in two names. A child has crossed out the word gold and written blueberries.'],
 ['mill',374,'Time card','West shift','February 1907. Eight hours paid, ten below. The stamp battery stopped at 6.03. Chalk marks on the beams count the days of the strike.'],
 ['tram',383,'Tram ticket','End of the electric line','Hotel to No. 2, via the school, five cents. The punched date is 2 December 1903. The clipping in the museum gives the wrong year.'],
 ['discovery',528,'Claim book','Above the forks · 1897','Tom Bell recorded three bottles of gravel from this bend. His sketch calls the reach Two Baskets, the name the Reed Water fishers gave him. He marked their landing with an X.'],
 ['ridge',584,'Instrument log','Ridge observation station','1911. Thermograph wick dry. Snow gauge split at the seam. The last observer stopped the clock and stacked twelve copper rain cups upside down on the sill.'],
 ['bunker',598,'Military bunker','Bunker 06 · Last watch','14 November 1969. Snow at the pass. We took the aerial down at noon. At four the cups in the old observatory started ringing again. Holt carried the recorder across the road in his coat. You can hear him counting the steps back. Halfway through, he stops. Something keeps counting.'],
 ['crawler',598,'Service tag','Locker three','Rime recorder No. 3 · 1966. Brush ice from the gauge at dawn. Return to the brass contacts under the lower bunk. In pencil, below the printed instructions, “Holt has turned the contacts round twice now. It still parks facing his pillow.”'],
 ['river',-18712,'River history','Two Baskets and the Carry','Reed Water families call the landing Two Baskets, for the paired fish weirs, and the passage uphill the Carry. We renew the willow ribs together every spring. The freight road cut across our portage. Our crews still count the first run here each year. — Reed Water river council, 2042'],
 ['span',510,'Bridge','Two Baskets Bridge','The river council and the Historical Society rebuilt the foot crossing together in 1974. From the crown you can see the two willow weirs that gave this bend its name.'],
 ['bridge',451,'Railway','Broken trestle','The approach rails end in midair. The flood took out the central span. Follow the intact path on the west side up to the discovery bar.'],
 ['slide',-139,'Survey','The lost block','An entire row of freight sheds is under the slide. A stovepipe still sticks out of the gravel.'],
 ['dam',206,'Wetland','The new pond','Beavers have dammed the ditch with willow and planks from three houses. The porch of the eastern cottage is now an island.'],
 ['plaque1',-74,'1974 plaque','Longwater Historical Society · 1','The entire theatre was saved in the fire of 1905, according to the donor. Compare the printer’s extra of 14 June.'],
 ['plaque2',112,'1974 plaque','Longwater Historical Society · 2','Here began the electric service of 1904. A ticket in the engine shed bears an earlier date.'],
 ['plaque3',313,'1974 plaque','Longwater Historical Society · 3','Last Chance was deserted in 1912. Ada Bell’s grave up the hill and her kitchen diary tell a different story.']
]
export const records=[...objects.map(([id,m,kind,name,text])=>{
 // Town Hall and the Benevolent Hall face lots at the same chainage.
 const lot=id==='census'?lots.lotE109:id==='hall'?lots.lotW235:plotAt(m)
 if(id==='crawler')return {id,m,kind,name,text,lot:bunker.id,x:bunker.x-.4,z:bunker.z-4.5}
 return {id,m,kind,name,text,lot:lot?.id,...(lot?{x:lot.x+lot.side*2.5,z:lot.z}:at(m,kind==='1974 plaque'?3:0))}
}),...graves]
// A drawer or an exposed foundation at every remaining address.
const townFinds={
 lotW17:['Sales slip','One chipped saucer','September 1897. Tom Bell paid for three bottles and one saucer. The outfitter added “saucer returned” and then scratched it out.'],
 lotE22:['Guest book','Opening week','We slept nineteen in the loft and kept a place by the stove for the ferryman. On the seventh night he brought his own chair.'],
 lotW33:['Shoe last','The cobbler’s bench','Two wooden forms with the same heel and different toes. Kit Bell’s right boot took another inch of leather. June wore hers on the wrong feet all winter.'],
 lotE39:['Bath token','Hot water on credit','Six holes punched through the rim. The last hole has a square edge. During the strike the bathkeeper let the men punch their own tickets.'],
 lotW85:['Barber’s appointment book','Sitting for Ruth','No. 2 shift, twelve trims before noon. Ruth Pike paid for the lot so the men would come to her studio on time.'],
 lotE124:['Assay envelope','The first dust','The balance pan left a circle on the paper. “Above the forks. Brought down in three small bottles.” Tom’s thumbprint is still visible in the wax.'],
 lotW132:['Helmet plate','Volunteer company','Heat has twisted the number 3. Etched on the back are the street names in the order the brigade tried to reach them on the morning of the fire.'],
 lotE147:['Stable fitting','Relay horses','A porcelain telegraph insulator cradled in a horseshoe. The stable boy used it for a salt cup after the new line went up.'],
 lotW167:['Lodger’s letter','An extra chair','Ada, may I bring the fellow who took my shift? He is new here and eats his supper standing up at the window of the mess. I can bring a chair.'],
 lotE212:['Door frame','Number 18','Only the hinges remain above the pond. A strip of red paint clings under the upper one. The Gazette carried a notice for this door after the flood.'],
 lotW254:['Garden tool','Planting rule','Lin Ho cut notches in a broken school ruler. The narrow ones mark mustard rows. The wide ones are just the length of a snow pea pod.'],
 lotE284:['Dead letter','Please send on','A letter addressed to “the little girl who plays scales at supper.” The postmaster tried the hotel, the school and finally the southbound mailbag.'],
 lotE325:['Tent ring','First camp','Stones in a neat rectangle hold down the last corners of a canvas floor. A spoon handle has been flattened into a makeshift claim tag.'],
 lotW352:['Bunk list','Bed twelve','East shift upstairs. West shift down. The pillow on bed twelve belongs to the man with the red scarf. He has gone to the infirmary and wants it back.'],
 lotE8:['Market notice','A place for the catch','At the request of the Reed Water fishers the first two stalls are to be kept clear on landing days. Bring your own baskets.'],
 lotW46:['Shop account','Payment in music','Nell Vale owes for candles, manuscript paper and a school bell. Under “paid” the shopkeeper has written “six lessons, left hand much improved.”'],
 lotW109:['Stock list','The supply counter','Deliver one lamp to the council chamber across the road. Keep a second here. On meeting nights their clerk borrows ours to walk home.'],
 lotE235:['Lamp ticket','Across from the hall','The widower in this room trimmed the lamps in the reading room opposite. Lin sent him home each night with a book tucked under his arm.'],
 lotE343:['Hoof tracing','Last fitting','A pencil line follows the sole of a little pack mare. “Leave her unshod for the meadow. No freight up the grade this winter.”']
}
// Five stops at each relay, ordered from the landing uphill. Each set follows
// an object or a job along the road, including the lost barns and cabins.
const relays=[
 [
  ['The cut line','Edith Harrow marked the first wagon width with two lengths of string. A green strand is caught in the hinge.'],
  ['A broken wedge','The iron has mushroomed at the head. A timber crew split the last rock here by lantern light before the Rose arrived.'],
  ['First toll sheet','The first wagon through the Cut belonged to the men who dug it. They charged themselves a nickel and pasted it here.'],
  ['Two loads short','The driver paid for the road in hay. The animals ate two bales while he argued over the rate.'],
  ['Survey nail','A brass nail driven into the sill lines up with the cut in the rock. Edith used it to check the road after each thaw.']
 ],[
  ['Blue bottle','A crescent of blue glass is packed in the clay. Mei Ho’s order lost a case on the bend.'],
  ['Carrier’s apology','Mrs Ho, I owe you twelve bottles. I swept the road twice and picked out what I could by lantern light.'],
  ['Half Moon freight','The driver delivered a sack of broken glass in place of the bottles. Mei signed for it at full weight.'],
  ['A makeshift broom','A twist of hay tied with wire lies in the old barn sill. Little blue chips cling to the straw.'],
  ['A daughter’s reply','Mother says to bring the pieces anyway. She has a use for them in the garden. — Lin']
 ],[
  ['Ford gauge','Three knife marks on a cedar stick. At the highest one the mail had to cross in a wash tub.'],
  ['Drying line','Hang the newspapers by the fold. Pegging the corners makes a hole right through the price of flour.'],
  ['Slate Ford ledger','Ira Pike paid for a dozen broad slates. The teamster charged half fare after he heard they were for the school.'],
  ['Packing straw','Lin wrapped each slate in straw and wrote a pupil’s name on the outside. Kit’s bundle says “both hands please.”'],
  ['A lesson in sums','Twelve slates ordered, eleven sound, two pieces of the twelfth. Nell counted thirteen writing surfaces.']
 ],[
  ['Fiddle pattern','A spruce offcut has the outline of a fiddle traced in pencil. The pattern runs round a knot.'],
  ['Shavings','A curl of pale wood survives inside a stoppered bottle. The maker labelled it “first stroke, June 1902.”'],
  ['A borrowed tune','The fiddler got a free bed for playing until the last mail team arrived. The team was a day late.'],
  ['Rosin tin','A cake of amber rosin has picked up a layer of chaff. Someone used the lid to measure oats.'],
  ['Dance admission','A tin token from the Broadway dance hall admits one musician and one instrument. Two initials are punched through it.']
 ],[
  ['Stove foot','One cast foot from the first load of fourteen stoves. The others were sent ahead before the driver counted them.'],
  ['A poor bargain','The freight man offered a cold stove in place of the night’s lodging. Ada asked him to light it first.'],
  ['Stove Camp menu','Beans at dawn. Beans at noon. At supper the cook has crossed out “beans” and written “hot beans.”'],
  ['Ash line','A band of ash runs the length of the hay shed. The crew laid the chimney on its side here to patch a split seam.'],
  ['Return receipt','Thirteen stoves delivered to the upper camp. One in service here. Freight charges on the fourteenth waived by the cook.']
 ],[
  ['Two hands','June Bell wrote the names on the mail sacks. Kit crossed out her broad looping sixes and drew square ones above them.'],
  ['Dry socks','A note from Ada asks the twins to change their socks at Halfway. Two small pairs hang on the same peg.'],
  ['Exchange of mail','At noon the uphill driver and the downhill driver traded bags and lunches. Nobody admits starting the second custom.'],
  ['Dog ration','Six teams due. Save a scoop for the white-faced bitch that follows the post even on her days off.'],
  ['Last southbound run','September 1912. Kit carried the bags as far as the landing. June took them aboard the Rose.']
 ],[
  ['Double harness','A diagram shows where to fasten a second pair of traces when the grade turns to mud.'],
  ['Lost wheel','A wooden hub with the spokes sawn short. The wheelwright made a stool out of it for the waiting drivers.'],
  ['The piano bill','Four men pushed behind the upright. Nell played the high keys whenever the lead team had to stop.'],
  ['Feed chit','Extra oats for the two mares that took the piano up the grade. Charge to the North Star ballroom.'],
  ['Ivory chip','A splinter of key top is pressed into the sill beside a bent caster. The teamster’s pencil says “middle C.”']
 ],[
  ['Flood mark','A row of old square nails climbs the chimney stones. The highest is dated 16 April 1910.'],
  ['River note','The eddy behind the kitchen ran uphill all morning. We tied the wash tubs together and took the blankets across in them.'],
  ['Bell Creek register','Nine families from the lower bank. Count again after supper. The children keep changing tables.'],
  ['Hay rope','A twist of baling rope is caught round the porch post. Strands of red wool remain in the knot.'],
  ['Return to sender','Whoever lent the red blanket will find it clean and folded at the laundry. We have kept the safety pins.']
 ],[
  ['Camera case','Ruth cut a second handle into her plate box so a helper could take the weight on the turn.'],
  ['Exposure table','Rain, eight seconds. Mist, twelve. If the horses move, start again and save the first plate for the driver.'],
  ['The bend','A contact print shows the same wagon twice. Ruth exposed the plate once on each arm of the switchback.'],
  ['A patient team','Hold one handful of oats above the lens. Take your hand away before Miss Pike puts the cap back.'],
  ['Studio order','One print for the teamster, two for his mother. He asks that the mud on his cuffs be touched out.']
 ],[
  ['Brass tally','A stamped disc with a hole for a cord. Freight wagons carried one for each paid crossing.'],
  ['The toll box','The rusted lock still holds two boards together. The rest of the box went into a cook fire during the strike.'],
  ['Council exemption','1907. No toll on bread, flour or soup kettles bound for the Benevolent Hall. Signed in a clerk’s careful hand.'],
  ['Hay weight','The keeper weighed the load twice, once with the driver sitting on it. The difference settled a wager at the Grand Saloon.'],
  ['Office sign','The word FREE shows through flaking black paint. On the reverse someone practised lettering the name of the town.']
 ],[
  ['Snow fence','One cedar slat has a child’s height marked each winter. The highest mark is dated 1911.'],
  ['Mittens','A left mitten and a right mitten of different colours are joined by a long piece of string.'],
  ['First Snow log','The last team came down before daylight. The driver asked us to leave the flag up until he was clear of the bend.'],
  ['Winter nest','A little bowl of straw survived beneath the fallen feed rack. There are three brown eggshells and a red feather in it.'],
  ['Key receipt','1912. Ada Bell took the spare keys for all eleven relay houses. The ring wore through the lining of her coat.']
 ]
]
for(const b of buildings){
 if(records.some(r=>r.lot===b.id))continue
 const road=/^road(\d+)_(-?\d+)$/.exec(b.id)
 const [kind,name,text]=road
  ?[b.floors?'Relay house':'Ruins',...relays[+road[1]-1][+road[2]+2]]
  :townFinds[b.id]
 // Preserve the original drawer IDs after moving both public records across the road.
 const id=b.id==='lotW109'?'lotE109':b.id==='lotE235'?'lotW235':b.id
 records.push({id,m:b.m,lot:b.id,kind,name:road?mileposts[+road[1]-1].name+' · '+name:name,text,...at(b.m,b.side*13.5)})
}
export const byId=Object.fromEntries(records.map(r=>[r.id,r]))
export const evidence=([,,,,,a,b,k])=>['census',a,b,'grave'+k]
const valid=(list,allowed)=>allowed.filter(v=>Array.isArray(list)&&list.includes(v))
export function restoreChance(old={}){
 old=old||{}
 const trust=Number.isInteger(old.trust)?Math.min(3,Math.max(0,old.trust)):0
 const album={}
 for(const [id,img] of Object.entries(old.album||{}))if(/^(dog|hen|fox|owl|hare|raven|moose|cat|bear|horse|goat|beaver|salmon)$/.test(id)&&typeof img==='string'&&img.length<32000&&/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(img))album[id]=img
 return {album,found:valid(old.found,records.map(r=>r.id)),issues:valid(old.issues,papers.map((_,i)=>i)),
  visits:valid(old.visits,buildings.map(b=>b.id)),trust,dog:trust===3&&['home','follow'].includes(old.dog)?old.dog:'pack',
  signal:!!old.signal,signatures:(Array.isArray(old.signatures)?old.signatures:[]).filter(s=>typeof s==='string').slice(-12).map(s=>s.replace(/[<>&"]/g,'').slice(0,48)),
  photos:valid(old.photos,['fox','hare','raven','moose','dog','hen','cat','bear','goat','horse','owl','beaver','salmon'])}
}

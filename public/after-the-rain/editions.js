// The book number is a permanent spine / bookmark ID. Keep entries in print order.
export const titles = [
  ['The Dry End of the Bench','Eleanor Matsuda','Literary romance','b85642','Three winters beside a stranger. One empty seat on Ferry Green.','I kept the window seat for you. You took the aisle every single time.'],
  ['The Last Orchard in Foxglove','Samuel Pell','Family saga','657539','Four generations of apple growers and an offer for the upper rows.','Mum says the wrong daughter got the house. Ring her when you finish.'],
  ['Six Hours Ashore','Marisol Vega','Linked stories','316079','Twelve lives between the first gangway and the last sweep of the pier.','A luggage tag marks the page. The owner has crossed out RETURN.'],
  ['A Very Expensive View of the Mountains','Priya Deshmukh','Social satire','8c4c72','A software boom, an Eastbank flat and nineteen clear days a year.','On the flyleaf, somebody has calculated the cost per sunny hour.'],
  ['The Man Who Missed the Last Ferry','Arthur W. Callahan','Cozy mystery','387675','Beatrice Vale calls on everyone who saw the missing passenger.','You owe me a coffee if you peek at the back again. — B.'],
  ['Something Walks in Longwater','Cora Blackwell','Ecological horror','203e36','A recording from uncut forest. A saw. Then a voice the surveyors know.','A damp cedar frond has left a brown ladder down the gutter.'],
  ['The Telegrams of Port Ellis','Julian Mercer','Historical noir','714536','The Exchange is about to fall. One operator knows who heard first.','Ellis night desk, spare copy. Kindly leave the pencil.'],
  ['When the Glacier Reached the Sea','Dr. Helena Voss','Science fiction','355887','Centuries from now the last ice melts over an occupied valley.','A child has drawn a whole second town beneath the map.'],
  ['The Lighthouse That Looked Inland','Agnes Wren','Maritime gothic','353454','A new keeper, a vanished predecessor and a beam trained on the trees.','Read it aloud. Wait for a night when the power goes out.'],
  ['Seven Fishmongers and a Lantern','Professor Malcolm Okafor','Revisionist history','8a412e','Who paid for Alderton’s founding light? The market keeps receipts.','Beside the dedication, in red ink, “Ask him about the eighth.”'],
  ['Who Owns the Rain?','Tessa Nakamura','Investigative journalism','215875','Follow a unit of river power from Stillwater to the Quay.','Folded inside is a power bill with the standing charge circled.'],
  ['The Good City Is Always Under Construction','Dr. Kavita Raman','Urbanism','b45231','Stairs, children, rents and the promises a railway makes.','For your first day at the Ministry. Walk the site in the rain.'],
  ['We Were Here Before the Whistle','Nellie Voss with the Bellhaven Historical Society','Oral history','476558','The island tells its own history, one shift at a time.','There is a little circle of rust here, exactly the width of a tin.'],
  ['No Landing','Margaret Wick','Political memoir','42546b','Inside the argument that kept liners out of Spruce Narrows.','In the margin four people have corrected the same date.'],
  ['The Hidden Lives of Longwater','Dr. Miriam Alder','Illustrated field guide','206450','Look beneath the fallen cedar, then follow the water down.','Mill River, first Sunday in May. Two sets of prints. Bring the twins.'],
  ['From the Same Nail','Inés Vega & Rafael Cruz','Photographic archive','517280','A century of holiday albums, aligned at one brass nail in Stillwater.','A corner of an envelope is stuck to the page. On it, “Send the whole print.”'],
  ['Below the Undertow','Dev Singh & Noor Ali','Music history','883d50','The cellar drain, the first pressings and the rent on a rehearsal room.','A torn gig ticket admits two. The back has a number and the name of a drummer.'],
  ['Bring a Second Plate','Anika Patel & Pari Sen','Regional cookbook','9f4b32','Breakfast for pilots, noodles for cooks and pie for thirteen.','A violet thumbprint. “Double the berries if Jo is coming.”'],
  ['The Windows That Stay Lit','Saira Iqbal','Poetry','303c63','Poems from the last train and the apartments it passes.','A list of lit windows in blue pencil. Somebody else has added one in green.'],
  ['Pip and the Two Black Cats','Nell Ward · Illustrated by Kit Rivera','Picture book','885270','Alelo has gone under something that moves. Kali and Pip have a train to catch.','For my little reader, who knew where Alelo was three pages before I did.']
].map(([title,author,genre,ink,blurb,inscription],index)=>({id:index+1,title,author,genre,ink,blurb,inscription}))

export const shelves = {
  rainier:['Rainier Books',1,3,4,6,10,20,8,19],
  tidepool:['Tidepool Books',11,12,14,3,8,10],
  used:['The Rain Check',19,9,5,4,1,7],
  spruce:['Spruce Books',20,14,9,15,19,5,13],
  print:['Stillwater Print House',16,15,8,11,6],
  tin:['Bellhaven Cannery gift shop',13,5,7,14],
  air:['Port Ellis airport',7,5,6,9,3,1],
  flats:['Alder Flats · Farm Supply',18,2,15,13],
  fox:['Foxglove Market',2,18,12,16],
  vinyl:['Second Tide Records',17,19,3,4],
  box:['Willow Lane book box',20,19,10,2,9],
  library:['Alderton Central Library',...titles.map(b=>b.id)]
}
export const localShelf = ['rainier','rainier','flats','fox','print','air','tin','spruce']
export const walkShelf = {
  stacks:'library',exchange:'vinyl',porch:'box',green:'library',chair:'spruce',
  scale:'flats',berry:'flats',supper:'fox',cream:'fox',iceprint:'print',tin:'tin',wings:'air'
}
export function tenantShelf(name,d,id){
  if(name==='Tidepool Books')return 'tidepool'
  if(name==='The Rain Check')return 'used'
  if(name==='Second Tide Records')return 'vinyl'
  return d===0&&id===1?'rainier':['rainier','tidepool','used','spruce'][(id+d)%4]
}

export const contributions = {
  'Nellie Voss':13,'Inés Vega':16,'Rafael Cruz':16,'Dev Singh':17,'Noor Ali':17,
  'Anika Patel':18,'Pari Sen':18,'Nell Ward':20,'Kit Rivera':20
}
export const byResident=p=>(p.role>=0||p.house!==undefined)?contributions[p.name]:undefined
const reviews = [
  'I sat there all winter and still got the ending wrong.',
  'The apples are right. I think he let the family off lightly.',
  'I always go back to the last person on the pier.',
  'I laughed. Then my lease came up.',
  'I had it figured out halfway across. Ask me how wrong I was.',
  'I finished it in daylight, with the kitchen radio on.',
  'The person at the desk always knows more than the people upstairs.',
  'I drew my own map of the valley on the back cover.',
  'Try reading it with your curtains open. I lasted ten minutes.',
  'I believe the stallholders. My brother still believes the pilot.',
  'Now I look up the river level before I open the bill.',
  'I count the stairs everywhere I go now.',
  'I wish they’d given the night shift another chapter.',
  'I argued with her every other page. I’d vote with her.',
  'I found the tiniest trees in the book on the biggest fallen log.',
  'Look in the corners. You can watch people grow up.',
  'My copy smells like someone’s record sleeve.',
  'There’s flour in the spine of mine.',
  'I know one of these by heart. I say it on the way home.',
  'I do a different voice for each cat. I get corrected.'
]
export function favorite(p){
  const shelf=shelves[localShelf[p.d]||'library']
  const n=Math.imul(p.id,2654435761)>>>0
  const id=p.age<10?20:p.age<14?[15,16,20][n%3]:n%3?shelf[1+(n>>>8)%(shelf.length-1)]:1+(n>>>12)%20
  return {...titles[id-1],review:reviews[id-1]}
}

// A touring series every third city day. The event belongs to the civic clock,
// so reloading, changing the weather or opening another menu cannot reroll it.
const tour=[
  ['spruce',20,'Kit draws two eyes under the chair. Nell waits for the smallest hand in the room to point them out.'],
  ['library',16,'Inés passes the print down the row. Rafael asks everyone to put a thumb on the edge of the ice. No two thumbs land in the same place.'],
  ['library',17,'Noor sets a stylus down. Dev taps the table one beat behind the drummer, right where the old drain came in.'],
  ['spruce',13,'Nellie turns a tin over and passes it round. Every hand in the front row knows where to feel for the dent.'],
  ['library',18,'Pari draws thirteen wedges on the board. Anika cuts the pie freehand and has a slice left for the late boat.']
]
export function reading(day){
  const n=Math.ceil(day/3),[venue,id,scene]=tour[n%tour.length]
  return {day:n*3,venue,id,scene}
}
export function parseBook(raw){
  const sections=[]
  for(const block of raw.replaceAll('\r','').trim().split(/^# /m)){
    if(!block)continue
    const [name,...lines]=block.trim().split('\n')
    const text=lines.join('\n').trim()
    if(!name||!text)throw Error('Incomplete section')
    sections.push({name,paragraphs:text.split(/\n[ \t]*\n+/)})
  }
  if(!sections.length||!raw.startsWith('# '))throw Error('Missing book')
  return sections
}

import {walks} from './sound.js'
import {dayTrips} from './valley.js'
// Postcards: a checklist of places and outings that are easy to miss.
// Each card is found by doing the thing (an action id or a live state check),
// and Pip offers hints for ones the player has not found yet.
// dest is the town to travel to when a card cannot be reached from here (default Alderton).
// state.found holds the ids of found cards. Older saves start with none.

const city=t=>t===0,valleyTown=t=>t>=2&&t<=5,island=t=>t>=6

export const postcards=[
 {id:'platform',title:'Under the platform',place:'Alderton Quay',here:city,go:'lift',
  how:'Open the Sound Line timetable (M) and take the lift to the platform.',
  pip:'I found a dry spot under the platform. You can see the whole crossing from there.',
  seen:c=>c.platform!==0&&!c.ride&&!c.town},
 {id:'train',title:'Ride the Sound Line',place:'Alderton',here:city,go:'board',
  how:'Open the timetable (M) and choose Ride to the next stop.',
  pip:'The next train leaves soon. Shall we ride to the other end of the line?',
  seen:c=>c.ride},
 {id:'promenade',title:'The West Promenade',place:'Alderton Quay',here:city,go:'water',
  how:'Controls and saves → Visit the promenade.',
  pip:'The promenade railings are where the crows wait out the rain.',
  seen:c=>!c.town&&!c.mode&&c.x<-45},
 {id:'photo',title:'A photograph',place:'Anywhere',here:()=>true,go:'camera',
  how:'Press P or select Views → Photo to hide the interface. F saves the view.',
  pip:'Hide the interface with P. I’d like a picture of this.',
  seen:c=>c.photo},
 {id:'orca',title:'Orca watch',place:'Alderton Sound',here:city,go:'orca',
  how:'In Alderton, open Explore → Orca watch.',
  pip:'Pods have been seen off the Quay this week. Want to look back at the skyline from the water?',
  acts:['orca']},
 {id:'harbor',title:'Scenic harbor circuit',place:'Alderton Sound',here:city,go:'ferry',
  how:'In Alderton, open Explore → Scenic harbor circuit.',
  pip:'There’s a harbor boat that circles the Sound. The deck stays mostly dry.',
  acts:['ferry']},
 {id:'bus',title:'Draw a bus line',place:'Any district',here:t=>!island(t),go:'buses',
  how:'Build → Plan bus routes. Trace one stroke along the highlighted roads.',
  pip:'We could draw our own bus line. One stroke along the streets is enough.',
  acts:['buses']},
 {id:'metro',title:'The regional plan',place:'Regional map',here:()=>true,go:'metro',
  how:'Open Map and select Region to see all connections.',
  pip:'The regional map shows every town we could reach by rail.',
  acts:['metro']},
 {id:'car',title:'A driverless car',place:'Regional travel',here:t=>!island(t),go:'ride',
  how:'Explore → Book a car or train, then ask for an autonomous car.',
  pip:'A car can take us to any town in the valley, even without rail.',
  seen:c=>c.car},
 {id:'raven',title:'Raven Crossing',place:'Mill River',here:t=>t===0||t===4,go:'millRiver',
  how:'Take a scenic train or car between Alderton Quay and Stillwater, or walk the path to the bridge.',
  pip:'The river changes sides on the way to Stillwater. Look down when we cross the bridge.',
  seen:c=>c.crossing},
 {id:'flat',title:'Inside an apartment',place:'Design',here:city,go:'design',
  how:'Select an apartment design under Build → Design → Building and choose Walk through apartment.',
  pip:'Pick an apartment design and we can walk through a furnished unit before it’s built.',
  seen:c=>c.viewing},
 {id:'moose',dest:2,title:'Moose watching',place:'Alder Flats, Foxglove or Stillwater',here:t=>t>=2&&t<=4,go:'watchMoose',
  how:'In a valley town, choose Explore → Town → Moose watching.',
  pip:'Moose come down to the valley verge. We should keep our voices down.',
  acts:['watchMoose']},
 {id:'glacier',dest:3,title:'Glacier overlook',place:'Foxglove or Stillwater',here:t=>t===3||t===4,go:'glacier',
  how:'Travel to Foxglove or Stillwater and choose Explore → Town → Glacier overlook.',
  pip:'On a clear day the glacier looks close enough to touch.',
  acts:['glacier']},
 {id:'westfork',dest:4,title:'West Fork Bridge',place:'Stillwater',here:t=>t===4,go:'westWalk',
  how:'In Stillwater, choose Explore → Town → Walk the West Fork Bridge.',
  pip:'Route 9 crosses the West Fork here. There’s a trail on the far bank.',
  acts:['westWalk']},
 {id:'spillway',dest:4,title:'The spillway',place:'Stillwater',here:t=>t===4,go:'hydro',
  how:'In Stillwater, open Stillwater Hydropower → Walk to the spillway.',
  pip:'You can hear the spillway from the mill road.',
  acts:['worksWalk'],town:4},
 {id:'floatplane',dest:5,title:'The floatplane pier',place:'Port Ellis',here:t=>t===5,go:'pierWalk',
  how:'In Port Ellis, choose Explore → Town → Walk the floatplane pier.',
  pip:'The floatplanes tie up at the end of the pier. Mind the gaps in the boards.',
  acts:['pierWalk']},
 {id:'airport',title:'Port Ellis Airport',place:'Port Ellis',here:t=>!island(t),go:'airport',
  how:'Explore → Port Ellis Airport. Take the east lift up to the roof terrace.',
  pip:'The airport roof terrace looks straight down the runway.',
  seen:c=>c.airport},
 {id:'coffee',dest:5,title:'Coffee with Pip',place:'Port Ellis Airport',here:t=>t===5,go:'airport',
  how:'In the airport, find the west café and choose Coffee with Pip.',
  pip:'There’s a café by the window at the airport. I’ll save us a seat.',
  acts:['coffeeBreak']},
 {id:'crossing',title:'Inside Passage crossing',place:'The Sound',here:t=>t===0||t===5||island(t),go:'passage',
  how:'Map → Inside Passage · Ferries. Fund a route and choose Board.',
  pip:'The islands are only a ferry ride away. No roads reach them.',
  seen:c=>c.sailing},
 {id:'island',title:'An island village',place:'Bellhaven or Spruce Narrows',here:t=>t===0||t===5,go:'passage',
  how:'Take a ferry or floatplane to Bellhaven or Spruce Narrows.',
  pip:'Bellhaven has a cannery waterfront. Spruce Narrows has a bookshop by the light station.',
  seen:c=>island(c.town)},
 {id:'market',dest:2,title:'Friday market',place:'Any valley town',here:valleyTown,go:'atTime3',
  how:'In a town, choose Explore → Town → Daily life → Friday market.',
  pip:'Friday is market day. The growers set up by the station.',
  acts:['atTime3']},
 {id:'hockey',dest:2,title:'Evening hockey',place:'Any valley town',here:valleyTown,go:'atTime4',
  how:'In a town, choose Explore → Town → Daily life → Hockey.',
  pip:'Filter Willow Lane and the kids bring out the hockey nets after dinner.',
  acts:['atTime4']},
 {id:'grocery',title:'Inside a grocery store',place:'Treasury',here:t=>!island(t),go:'groceries',
  how:'Manage → Grocery stores & supermarkets, then Walk inside a store.',
  pip:'The grocery stores have refrigerated walls and a produce counter you can walk through.',
  acts:['food-visit']},
 {id:'night',title:'A night walk',place:'Anywhere',here:()=>true,go:'weather',
  how:'Use the clock to visit after 20:00 and walk the promenade or a town sidewalk.',
  pip:'Raccoons forage along the promenade after dark. Want to set the clock late?',
  seen:c=>!c.mode&&!c.ride&&(c.minute>=1200||c.minute<300)},
 {id:'snow',title:'Snow',place:'Anywhere',here:()=>true,go:'weather',
  how:'Open the clock and set the weather to Snow.',
  pip:'It hardly ever snows on the Quay. The clock can arrange it.',
  seen:c=>c.weather===4},
 ...walks.map(p=>({
  id:'sound-'+p.key,dest:p.d,title:p.name,place:dayTrips[p.d]||'Alderton',here:d=>d===p.d,
  go:p.go,how:'Explore → Field walks → '+p.name+'.',pip:p.pip,
  seen:c=>c.town===p.d&&c.onStreet&&Math.hypot(c.x-p.x,c.z-p.z)<3.6
 }))
]

const byId=Object.fromEntries(postcards.map(p=>[p.id,p]))
export const postcard=id=>byId[id]

export function initFound(state){
 if(!Array.isArray(state.found))state.found=[]
 state.found=state.found.filter((id,i,a)=>byId[id]&&a.indexOf(id)===i)
 return state.found
}

// Returns the cards newly found by an action or a state snapshot, and records them.
export function discover(state,{act,town,...live}={}){
 const found=initFound(state),fresh=[]
 for(const p of postcards){
  if(found.includes(p.id))continue
  let hit=false
  if(act)hit=(p.acts||[]).some(a=>act===a||act.startsWith(a)&&/\d$/.test(act))&&(p.town===undefined||p.town===town)&&p.here(town)
  else if(p.seen)hit=!!p.seen({town,...live})
  if(hit){found.push(p.id);fresh.push(p)}
 }
 return fresh
}

// Picks the next hint: cards reachable from here first, in catalog order, skipping recent ones.
export function nextHint(state,town,skip=[]){
 const found=initFound(state)
 const open=postcards.filter(p=>!found.includes(p.id))
 const pick=list=>list.find(p=>!skip.includes(p.id))||list[0]
 const local=open.filter(p=>p.here(town))
 return local.length?pick(local):open.length?pick(open):null
}

export const progress=state=>({found:initFound(state).length,total:postcards.length})

// Identity follows the original resident number, even if the Pip later moves.
// Keep the seed and the order of the lists stable across editions. Only chosen
// names take up room in the save, including on cities from before Pip profiles.
const models=['Gold','Mint','Coral','Lavender','Blue','Pink']
const towns=['Alderton Quay','North Basin','Alder Flats','Foxglove','Stillwater','Port Ellis','Bellhaven','Spruce Narrows']
const names='Pebble Thimble Hush Kelp Biscuit Radish Puddle Oar Dusk Moss Pinch Dot Marble Crumb Poppy Flick Perch Bolt Cricket Rain Dipper Fern Nim Sprig Dimple Teacup Pepper Clover Bee Buoy Goose Plume Acorn Floss Birch Moth Sunny Noodle Bell Maple Nutmeg Patch Wick Squall Fizz Rue Puffin Chalk Plum Drift Penny Tuck Minnow Echo Blink Button Zest Pecan Miso Dew Loop Hazel Wool Pesto'.split(' ')
const interests=['cats','birds','ferries','trains','music','rain','boats','books','dogs','flowers','photography','tides','clouds','whales','streetlights','dancing']
// Same cast order as people.js. These came from the companions' first homes.
const regulars=[
 ['Keel','boats','Keeps a sketch of the west shore folded inside a hatch.'],
 ['Fuse','music','Knows the sound of the oven timer on pizza night.'],
 ['Folio','books','Learned to turn pages for a bookseller who also conducted the choir.'],
 ['Rye','tides','Learned to read the tide table before the kitchen clock.'],
 ['Ochre','trains','Collects drawings of the very same platform.'],
 ['Tally','birds','Counts the crows twice when one changes wires.'],
 ['Filament','photography','Can still trace the lettering of a dozen old shop signs.'],
 ['Chime','music','Can play a scale in station announcements.'],
 ['Sorrel','flowers','Brought a cutting home from the plant swap in a thimble.'],
 ['Spine','books','Keeps a spool of binding thread in a little side pocket.'],
 ['Minute','trains','Checks every station clock against an old pocket watch.'],
 ['Skiff','clouds','Picked out a long route home with a view of the water.'],
 ['Dovetail','streetlights','Knows the last bench in the yard to fall into shadow.'],
 ['Needle','music','Remembers which records skip on the turntable downstairs.'],
 ['Chalky','rain','Knows a way to school that stays dry through a downpour.'],
 ['Iris','photography','Has an album of the same view in different weather.']
]
const firstJobs=[
 ['Once carried groceries up the hill in a little wire basket.','Learned the milk round by the sound of gates swinging shut.'],
 ['Took the first spring count of nests above a bus shelter.','Learned to fly between the branches of a wet spruce.'],
 ['Was the first seeker in a schoolyard game of hide and seek.','Learned to draw hopscotch squares with a stick of chalk.'],
 ['Used to read the afternoon paper aloud on a long porch.','Taught a whole knitting circle the harmonies to an old song.'],
 ['Once kept the platform clock running through a power cut.','Learned the night shift by the order the lamps came on.'],
 ['Learned to greet travelers in six languages at a ferry landing.','Used to show late arrivals to their rooms above a café.']
]
const traits=['curiosity','sociability','independence','affection']
const habits=[
 'Always wants a closer look.','Usually the first to say hello.',
 'Likes a few minutes alone on the way home.','Saves a particular greeting for old friends.'
]
const limit=512
const valid=id=>Number.isSafeInteger(id)&&id>0&&id<=0xffffffff
const clean=v=>typeof v==='string'?Array.from(v.replace(/[\p{Cc}\p{Cf}<>&"\x27]/gu,'').replace(/\s+/g,' ').trim()).slice(0,24).join('').trim():''
export function restore(s){
 const old=s.pipNames
 s.pipNames={}
 if(!old||typeof old!=='object'||Array.isArray(old))return
 let count=0
 for(const key in old){
  if(!Object.hasOwn(old,key)||!valid(+key)||String(+key)!==key)continue
  const name=clean(old[key])
  if(name){
   s.pipNames[key]=name
   if(++count===limit)break
  }
 }
}
export function rename(s,p,value){
 if(!valid(p.id)||typeof value!=='string')return false
 const name=clean(value)
 const names=s.pipNames??={}
 if(!name){
  if(value.trim())return false
  delete names[p.id]
 }else{
  if(!names[p.id]&&Object.keys(names).length>=limit)return false
  names[p.id]=name
 }
 return true
}
// Stable per field without consuming the scenery or simulation random streams.
function roll(id,slot){
 let n=id^Math.imul(slot+1,0x9e3779b9)
 n=Math.imul(n^n>>>16,0x7feb352d)
 n=Math.imul(n^n>>>15,0x846ca68b)
 return (n^n>>>16)>>>0
}
const cache=new WeakMap()
export function profile(s,p){
 const id=p.id,custom=s.pipNames?.[id],prior=cache.get(p)
 const k=p.pip,role=p.role,day=p.born??p.origin??s.people?.pages?.[id]?.origin??0
 if(prior&&prior.custom===custom&&prior.day===day&&prior.role===role&&prior.value.id===id&&prior.value.k===k)return prior.value
 const regular=regulars[role],flying=k%2===1
 const name=custom||regular?.[0]||names[id>=4100000000?(id*17)%names.length:roll(id,0)%names.length]
 const hometown=towns[roll(id,1)%towns.length]
 const issue=new Date(Date.UTC(2042,10,13+day)).getUTCFullYear()
 const year=Math.max(flying?2026:2018,issue-roll(id,2)%(flying?17:25))
 const personality={}
 for(const [i,key] of traits.entries()){
  // A gentle family tendency leaves plenty of individual variation.
  const bias=[3,0,2,3,2,1][k]===i ? .2 : 0
  personality[key]=.1+bias+roll(id,3+i)%701/1000
 }
 const favorites=[regular?.[1]||interests[roll(id,7)%interests.length]]
 for(let j=1;j<3;j++){
  const options=interests.filter(v=>!favorites.includes(v))
  favorites.push(options[roll(id,7+j)%options.length])
 }
 const value={id,name,model:models[k],k,flying,year,hometown,personality,interests:favorites}
 cache.set(p,{custom,day,role,value})
 return value
}
export function bio(s,p){
 const {id,k,personality}=profile(s,p)
 const strongest=traits.reduce((a,b)=>personality[a]>=personality[b]?a:b)
 const story=regulars[p.role]?.[2]||firstJobs[k][roll(id,10)%2]
 return story+' '+habits[traits.indexOf(strongest)]
}

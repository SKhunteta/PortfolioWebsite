// A job suggests where to look. A Pip that stops to look can keep the
// interest when its person changes jobs, retires or passes it on.
const {hypot,sin,cos}=Math
const groups={
 birds:'bird crow jay eagle',boats:'boat harbor harbour pier',ferries:'ferry dock',
 books:'books book bookshop library',trains:'station train rail',music:'music musician concert',
 gardens:'flower flowers garden tree park',baking:'bakery bread',cats:'cat',dogs:'dog',
 walking:'crossing school shelter',woodwork:'bench',photography:'shop sign storefront',
 wildlife:'animal whale salmon',tides:'tide water beach',streetlights:'light lamp streetlight'
}
const topics=new Map(Object.entries(groups).flatMap(([name,kinds])=>kinds.split(' ').map(k=>[k,name])))
const grades=[
 [/marine engineer|deckhand|shipwright|net maker|pilot/i,'boats','Checking the waterline'],
 [/electrician|light keeper/i,'streetlights','Checking the lamps'],
 [/book|librarian|reader|copyist/i,'books','Browsing the shelves'],
 [/baker|cook/i,'baking','Watching for the next batch'],
 [/illustrator|conductor|dispatcher/i,'trains','Studying the platform'],
 [/sound technician|bar manager/i,'music','Recording a few bars'],
 [/pruner|florist|orchard/i,'gardens','Looking for new shoots'],
 [/carpenter/i,'woodwork','Checking the bench joints'],
 [/teacher|planner|student|courier/i,'walking','Mapping a route on foot'],
 [/photographer|archivist|printer/i,'photography','Framing the lettering']
]
const duties={
 repair:['tools','Holding a work light'],books:['books','Keeping a page open'],
 notes:['handwriting','Copying a line of notes'],serve:['cooking','Keeping track of orders'],
 teach:['teaching','Following the lesson'],pack:['packing','Counting the next stack'],music:['music','Listening for the downbeat']
}
const shifts=[
 ['repair','boats','Comparing sketches of the hull'],['repair','tools','Lighting the workbench'],
 ['books','books','Keeping a page open for Nell'],['serve','baking','Timing the next batch'],
 ['notes','photography','Studying the proportions of a sketch'],null,
 ['books','photography','Cataloguing pictures of shop signs'],['notes','music','Sorting recordings by station'],
 ['pack','gardens','Checking the cuttings'],['books','books','Finding the loose pages'],
 null,['notes','walking','Tracing the waterfront path'],
 ['repair','woodwork','Checking a joint'],['serve','music','Choosing the next record'],
 ['teach','walking','Tracing the route to school'],['notes','photography','Comparing two prints']
]
const subjects=new Set([...Object.keys(groups),...Object.values(duties).map(([topic])=>topic),'rain'])
const limit=256
export function restore(s){
 const old=s.pipInterests
 s.pipInterests={}
 if(!old||typeof old!=='object'||Array.isArray(old))return
 let n=0
 for(const k of Object.keys(old)){
  if(!Number.isSafeInteger(+k)||+k<1||String(+k)!==k||!Array.isArray(old[k]))continue
  const kept=[...new Set(old[k].slice(0,4).filter(v=>subjects.has(v)))]
  if(kept.length)s.pipInterests[k]=kept
  if(kept.length&&++n>=limit)break
 }
}
export const learned=(s,id)=>s.pipInterests?.[id]||[]
function remember(s,profile,topic){
 const {id,interests}=profile
 if(interests.includes(topic)||learned(s,id).includes(topic))return
 const book=s.pipInterests??={}
 if(!book[id]){
  const ids=Object.keys(book)
  if(ids.length>=limit)delete book[ids[id%ids.length]]
  book[id]=[]
 }
 book[id].unshift(topic)
 book[id].length=Math.min(4,book[id].length)
}
// The regulars share a few specific rituals that outlast changes of job.
function ritual(role,q){
 if(role===0&&['boats','ferries'].includes(q))return 'Sketching the harbor with Maya'
 if(role===3&&['boats','tides','ferries'].includes(q))return 'Checking the tide before baking'
 if(role===4&&q==='trains')return 'Trying a new angle on the platform'
 if(role===5&&q==='birds')return 'Counting birds with Arthur'
 if(role===7&&q==='trains')return 'Listening for a station chime'
 if(role===10&&q==='trains')return 'Checking the station clock'
 if(role===14&&q==='walking')return 'Marking a dry route to school'
}
function choose({s,targets,wet},u,cycle){
 const {p,profile,inside,task,x,z,a}=u
 const job=grades.find(([pattern])=>pattern.test(p.job))
 let best=0,choice
 // Every fourth stop may be something unfamiliar. No imaginary subjects.
 if(!inside&&u.y<1)for(const q of targets||[]){
  const topic=topics.get(q.kind)
  if(!topic)continue
  const range=hypot(q.x-x,q.z-z)
  if(!(range<5.7))continue
  const special=ritual(p.role,topic)
  const match=job?.[1]===topic
  const favorite=profile.interests.includes(topic)||learned(s,profile.id).includes(topic)
  const rank=special?5:match?4:favorite?3:cycle%4===0?2:0
  const score=rank*6-range
  if(score<=best)continue
  best=score
  const scale=Math.min(1,1.25/Math.max(.01,range))
  choice={topic,label:special||(match?job[2]:'Watching '+q.label),x:q.x+(x-q.x)*scale,z:q.z+(z-q.z)*scale,
   lookX:q.x,lookZ:q.z,height:topic==='gardens'?.65:1.23}
 }
 if(choice)return choice
 let duty=Object.hasOwn(duties,task)?duties[task]:null
 if(task==='serve'&&/baker/i.test(p.job))duty=['baking','Timing the next batch']
 const shift=shifts[p.role]
 if(shift&&task===shift[0])duty=shift.slice(1)
 if(task==='lunch'&&p.role===9)duty=['books','Checking a paperback binding']
 if(!inside&&wet>.55&&[14,15].includes(p.role))duty=['rain',p.role===15?'Waiting for a clear shot':'Checking the route for rain']
 if(!duty)return null
 const side=(profile.id%2?1:-1)*.85
 return {topic:duty[0],label:duty[1],x:x+side*cos(a)+.36*sin(a),z:z-side*sin(a)+.36*cos(a),lookX:x,lookZ:z,height:1.07}
}
export function interest(ctx,u){
 const {s,t,d}=ctx,{profile,loc}=u
 if(!Number.isFinite(loc?.x))return null
 let b=loc.interest
 if(!b||b.d!==d||b.last>t||t-b.last>1){
  b=loc.interest={d,next:t+.6+(profile.id%29)*.13,cycle:profile.id%4}
 }
 b.last=t
 if(!b.goal&&t>=b.next){
  const g=choose(ctx,u,b.cycle++)
  if(g){
   b.goal={...g,kind:'interest'}
   b.noted=false;b.arrived=null
   b.until=t+3.8
   b.inside=u.inside
   b.next=t+18-6*profile.personality.curiosity
  }else b.next=t+1.7
 }
 const g=b.goal
 if(!g)return null
 if(t>=b.until||b.inside!==u.inside||hypot(u.x-g.x,u.z-g.z)>6.4){
  b.goal=null
  return null
 }
 if(!b.noted&&hypot(loc.x-g.x,loc.z-g.z)<.6){
  b.arrived??=t
  if(t-b.arrived>.6){
   remember(s,profile,g.topic)
   b.noted=true
  }
 }else b.arrived=null
 return g
}
export function drawInterest(u,actors,push){
 const {x,y,z,a,kind,interest}=u.loc
 if(kind==='interest'&&interest?.goal?.topic==='books')
  push(actors.book,x+.22*sin(a),y+(u.profile.flying?-.17:.39),z+.22*cos(a),a)
}

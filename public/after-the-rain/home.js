import {capacity} from './housing.js'
import {pid,roster} from './people.js'
import {apartmentBays,residentialLevels} from './apartmentEntry.js'
import {occupiedFloorArea} from './architecture.js'

// The simulation counts homes by floor area. Multiple exterior bays can
// look into the same home. Spread each floor's slots around the perimeter.
export function unitNumber(p,site,town,level,side,bay){
 const n=capacity(p,town),residential=residentialLevels(p)
 if(!n||!residential.length)return 0
 const levels=residential.length,f=Math.max(0,residential.indexOf(level))
 let first=Math.floor(n*f/levels),after=Math.floor(n*(f+1)/levels)
 if(p.plan?.layers){
  // A narrow shaft should share a unit across floors when necessary,
  // leaving the broad wings their proportional share of the leases.
  const areas=residential.map(k=>occupiedFloorArea(p,k))
  const start=areas.slice(0,f).reduce((sum,a)=>sum+a,0)
  const total=areas.reduce((sum,a)=>sum+a,0)
  first=Math.floor(n*(start/total))
  after=Math.floor(n*((start+areas[f])/total))
 }
 const count=Math.max(1,after-first)
 const bays=apartmentBays(p,site,level,side)
 const anchor=Math.max(0,bays.findIndex(b=>b.cat))
 const offset=Math.floor(side*count/4)+(bay??anchor)-anchor
 return first+((offset%count)+count)%count
}

function interest(person){
 const job=person.job.toLowerCase(),habit=person.habit.toLowerCase()
 if(/florist/.test(job))return 'garden'
 if(/baker|cook/.test(job))return 'kitchen'
 if(/vinyl|records the chime/.test(habit)||job.includes('sound technician'))return 'records'
 if(/sheet music|duet/.test(habit))return 'music'
 if(/illustrator|designer|planner/.test(job))return 'studio'
 if(/photographer|archivist/.test(job))return 'photos'
 if(/book|librarian|translator/.test(job))return 'library'
 if(/electrician|carpenter|mechanic|surveyor|conductor/.test(job))return 'workshop'
 if(habit.includes('garden'))return 'garden'
 if(habit.includes('photo'))return 'photos'
 if(habit.includes('paper')||job.includes('teacher'))return 'library'
 return ['studio','music','kitchen','garden','photos','library','workshop','records'][(person.id>>>2)%8]
}

// Taste travels with the household. No draw calls consume the city's RNG.
export function styleFor(id,members=[]){
 const seed=Math.imul(id^0x7431,0x9e3779b1)>>>0
 const adults=members.filter(p=>p.age>=18),children=members.filter(p=>p.age<18)
 const focus=adults.find(p=>p.role>=0)||adults[0]||members[0]
 const theme=focus?interest(focus):['library','studio','garden','kitchen','music','photos','workshop'][seed%7]
 const second=adults.find(p=>p!==focus&&interest(p)!==theme)
 return {theme,second:second&&interest(second),seed,people:members.length,kids:children.length,
  palette:(seed>>>16)%8,reverse:!!(seed&256),seat:(seed>>>10)%4,light:(seed>>>13)%3,
  rug:(seed>>>21)%4,partition:(seed>>>24)%3,art:(seed>>>6)%3}
}

export function homeAt(state,town,index,p,site,level,side,bay){
 const unit=unitNumber(p,site,town,level,side,bay)
 const record=state.housing.areas[town].sites[index]
 const lease=record?.leases.find(h=>h.unit===unit)
 const people=roster(state),person=lease&&people?.get(pid(lease))
 if(!person){
  const seed=(index+2)*739+town*137+unit
  return {...styleFor(seed),unit,label:record?'Staged apartment':'Model home',staged:true}
 }
 const members=person.members.map(id=>people.get(id)).filter(Boolean)
 const label=person.name+' · '+person.job+(members.length>1?' · '+members.length+' residents':'')
 return {...styleFor(lease.id,members),unit,label,adults:members.filter(p=>p.age>=18).map(p=>p.id)}
}

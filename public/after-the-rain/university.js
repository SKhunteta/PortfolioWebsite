import {dateOf} from './calendar.js'

// Dormitory residents are estimated outside the editable housing stock.
// Students renting in town instead get a normal, individually tracked lease.
const campuses={
 0:{name:'Sound University',intake:16,jobs:['Planner','Designer','Teacher','Nurse']},
 5:{name:'Port Ellis Maritime College',intake:10,jobs:['Marine engineer','Mechanic','Accountant','Electrician']}
}
export const campusName=d=>campuses[d]?.name||''
const dayOf=(year,month,day)=>(Date.UTC(year,month-1,day)-Date.UTC(2042,10,13))/86400000
const clamp=v=>Math.max(0,Math.min(1,v))

// Off-campus renters apply during the two weeks around the September intake.
// Even a popular program can't bypass the housing market's affordability test.
export function studentIntake(s,d,profile={}){
 if(!campuses[d])return 0
 const date=dateOf(s.day),month=date.getUTCMonth(),day=date.getUTCDate()
 if(!(month===7&&day>=25||month===8&&day<=7))return 0
 const demand=(profile.factors?.Education??50)/100+(profile.pull??.5)
 return 1+Math.floor(demand*(d===0?2:1))
}
export function enroll(s,h,d){
 const course=campuses[d]
 if(!course)return
 const year=dateOf(s.day).getUTCFullYear()
 h.campus=course.name
 h.studentUntil=dayOf(year+4,6,15)
 h.occupation=course.jobs[h.id%course.jobs.length]
 // Grants, work and household support. Some qualify for reserved homes.
 h.pay=3300+(Math.imul(h.id,2654435761)>>>0)%3600
}

// Dorm residents need to find a home after graduation. Current tenants can
// keep their lease and compare the actual rent to their new salary.
function retention(p,ties,lease){
 const vacancy=p.homes?clamp(p.vacant/p.homes/.08):.4
 const affordability=lease?clamp((.45-lease.rent/lease.pay)/.25):clamp((2550-(p.rent||1750))/1350)
 const housing=lease?affordability:(affordability+vacancy)/2
 return clamp(.1+.26*housing+.18*clamp((p.score??50)/100)+.18*clamp(p.pull??.5)+
  .28*(p.jobGrowth??0)+.22*clamp(ties))
}
export function graduate(s,h,d,profile={},attachmentScore=0){
 if(h.studentUntil!==s.day||h.graduated)return true
 const pay=Math.max(h.pay,5250+(Math.imul(h.id,0x9e3779b1)>>>0)%2450)
 const roll=(Math.imul(h.id^Math.imul(s.day+d,0x85ebca6b),0x27d4eb2d)>>>0)/2**32
 if(roll>=retention(profile,attachmentScore,{rent:h.rent,pay}))return false
 h.graduated=true
 h.pay=pay
 return true
}

// Derive the four overlapping classes from their dates. A save imported in
// June doesn't start by graduating cohorts that never attended in that save.
export function campus(s,d,profile={}){
 const result={enrolled:0,graduates:0,retained:0,students:0}
 const course=campuses[d],from=s.census?.from??0
 if(!course||s.day<=from)return result
 const now=dateOf(s.day).getUTCFullYear()
 for(let year=now-4;year<=now;year++){
  const start=dayOf(year,9,1),end=dayOf(year+4,6,15)
  if(start<=from||s.day<start||s.day>end)continue
  if(s.day===start)result.enrolled=course.intake
  if(s.day===end){
   result.graduates=course.intake
   result.retained=Math.round(course.intake*retention(profile,.2))
  }else result.students+=course.intake
 }
 return result
}

import {townAccess} from './sprawl.js'
import {places} from './census.js'
import {totals} from './housing.js'
import {employment,jobPull} from './employment.js'
import {livability} from './livability.js'
import {decline,leavesTown} from './decline.js'
import {attachment} from './attachment.js'
import {immigrant,access} from './immigration.js'
import {relocate} from './intertown.js'
import {studentIntake,enroll,graduate} from './university.js'
import {visitorInterest,settleVisitor} from './settlers.js'

export function profilesFor(s,metrics,tick=false){
 const profiles=[]
 for(const d of places){
  const t=s.census.towns[d],p=profiles[d]={...employment(s,d),...livability(s,d,metrics),...totals(s,d)}
  if(tick)t.decline=decline(t.decline,p.jobs,t.baseJobs)
  p.jobGrowth=jobPull(p.jobs,t.baseJobs)
  p.severity=t.decline.severity
  const f=p.factors
  // Towns draw different households, even when regional demand is identical.
  const local=[f.Culture,0,f.Transit,f.Education,f.Nature,f.Transit,f.Healthcare,f.Nature][d]
  const affordable=p.rent?Math.min(.09,(1800-p.rent)/5500):0
  // Car-free access matters when comparing rents on distant frontages.
  const reach=townAccess(s,null,d)
  const accessPull=Math.max(-.08,Math.min(.06,(reach.score-60)*.002))
  // Only Alderton is surveyed for satisfaction. Keep other towns tied to
  // their own living conditions when households compare destinations.
  const appeal=d===0&&Number.isFinite(metrics?.joy) ? .8*p.score+.2*metrics.joy : p.score
  p.pull=Math.min(1,Math.max(0,.49+(appeal-50)*.008+(local-50)*.002+
    .29*p.jobGrowth+.28*(access(s,d)-.5)+affordable+accessPull-.64*p.severity-(d===7?.21:0)))
  if(tick){
   p.visitors=visitorInterest(s,d,p)
   p.students=studentIntake(s,d,p)
  }
 }
 return profiles
}
export function migrationFor(s,profiles){
 return {
  leaves(h,d){
   const p=profiles[d]
   if(h.studentUntil===s.day&&!h.graduated){
    const a=s.census.current.areas[d]
    a.graduates++
    if(!graduate(s,h,d,p,attachment(s,h,d)))return true
    a.stayed++
    return false
   }
   return p.severity>.05&&leavesTown(s,h,d,p.severity,attachment(s,h,d))
  },
  turnover(h,d){
   return (.12-.08*profiles[d].pull)*(1-attachment(s,h,d))
  },
  relocate:()=>relocate(s,profiles),
  applicants(d,count){
   const p=profiles[d]
   // A severe downturn can leave homes empty for weeks. Deterministic
   // fractional arrivals prevent small towns from rounding down to zero.
   const n=count*(.06+1.65*p.pull)*(1-.95*p.severity)
   return p.students+p.visitors+Math.floor(n)+Number((s.day*73+d*13)%101/101<n%1)
  },
  apply(h,d,j){
   const p=profiles[d]
   immigrant(s,d,h,p)
   if(j<p.students)enroll(s,h,d)
   else if(j<p.students+p.visitors)settleVisitor(s,h,d)
   else if(h.occupation===p.occupation&&p.jobGrowth>0)h.recruited=true
  },
  signed(h,d){if(h.visitor)profiles[d].visitors--}
 }
}

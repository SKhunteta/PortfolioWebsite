import {protectedCount} from './housing.js'

// Called once after the date rolls over. Scandals suspend recovery.
export function driftTrust(s){
 if(s.day>0&&s.day%7===0&&!(s.trust<60&&s.scandal>0))s.trust+=Math.sign(60-s.trust)
}

export const losesLandmark=(old,p)=>old.age>=20&&old.value>=8&&p.style!==old.style
const publicSpace=p=>p?.style===4||p?.style===5
// Treat a park and a plaza as the same public benefit. The site itself
// records whether it contributes trust, including in pre-existing saves.
export const spaceTrust=(old,p)=>2*(Number(publicSpace(p))-Number(publicSpace(old)))
export const demolitionWarning=(old,p)=>
 (losesLandmark(old,p)?'<p role="alert"><strong>Residents love this building · −5 trust</strong></p>':'')+
 (spaceTrust(old,p)<0?'<p role="alert"><strong>Loss of public space · −2 trust</strong></p>':'')

export function projectTrust(old,p,town,cleanAutomation=false){
 const homes=protectedCount(p,town)-protectedCount(old,town)
 // Do not stack a repeatable crew bonus on public space changes.
 const crew=cleanAutomation&&!publicSpace(old)&&!publicSpace(p)?1:0
 return spaceTrust(old,p)+(homes>0?Math.min(3,Math.ceil(homes/5)):0)+crew
}

// Credit a protected building once, even if it is released and listed again.
export function preservationTrust(p){
 if(!p.protected||p.age<20||p.style===6||p.recognized)return 0
 p.recognized=true
 return 1
}

// Return the actual change for the journal and the town editor's Undo action.
export function changeTrust(s,points){
 const before=s.trust
 s.trust=Math.min(100,Math.max(0,before+points))
 return s.trust-before
}

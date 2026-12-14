import {protectedCount} from './housing.js'

// Called once after the date rolls over. Scandals suspend recovery.
export function driftTrust(s){
 if(s.day>0&&s.day%7===0&&!(s.trust<60&&s.scandal>0))s.trust+=Math.sign(60-s.trust)
}

export const losesLandmark=(old,p)=>old.age>=20&&old.value>=8&&p.style!==old.style
export const demolitionWarning=(old,p)=>losesLandmark(old,p)
 ?'<p role="alert"><strong>Residents love this building · −5 trust</strong></p>':''

const publicSpace=p=>p?.style===4||p?.style===5
export function projectTrust(old,p,town){
 if(!p)return 0
 if(publicSpace(p)&&!publicSpace(old))return 2
 const homes=protectedCount(p,town)-protectedCount(old,town)
 return homes>0?Math.min(3,Math.ceil(homes/5)):0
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

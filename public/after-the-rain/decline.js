// Employment includes the standing town. Compare against recent local payroll,
// so a thriving port can lose its anchor firm while still above its starting size.
const fraction=n=>Number.isFinite(n)?Math.min(1,Math.max(0,n)):0
const payroll=(n,fallback)=>Number.isFinite(n)&&n>=0&&n<=1e7?n:fallback
export function decline(prev,jobs,base){
 const current=payroll(jobs,payroll(base,0))
 const start=payroll(base,current)
 const high=Math.max(current,payroll(prev?.peak,start))
 // Ignore normal changes in shifts. A mill matters more in a small village
 // than in Port Ellis. Half the gap to the new normal closes in 180 days.
 const gap=high-current
 const scale=Math.min(80,Math.max(30,Math.sqrt(start)*1.65))
 const pressure=fraction((gap-scale*.2)/scale)
 const prior=fraction(prev?.severity)
 // Effects build over weeks. Rehiring restores household confidence gradually.
 const next=prior+(pressure-prior)/(pressure>prior?14:28)
 return {peak:current+gap*2**(-1/180),severity:next<.0001?0:next}
}

// One deterministic decision per household per civic day. At maximum sustained
// distress about one in six unattached households leaves over a year.
export function leavesTown(s,h,d,severity,attachmentScore){
 const risk=fraction(severity)
 if(risk<=.05||h.tenure<30)return false
 const protection=(1-.85*fraction(attachmentScore))*(h.limited?.6:1)
 const chance=.18*risk*protection/365
 let key=Math.imul(s.day,0x9e3779b1)^Math.imul(h.id,0x85ebca6b)^Math.imul(d+1,0xc2b2ae35)
 key=Math.imul(key^key>>>16,0x7feb352d)
 key=Math.imul(key^key>>>15,0x846ca68b)
 return ((key^key>>>16)>>>0)/2**32<chance
}

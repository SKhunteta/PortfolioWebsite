// City cash and quotes use thousands. Loan schedules use whole dollars so
// the last payment clears the exact principal and fixed financing fee.
export const startingCash=2000
export const bondSizes=[250,500,1000]
const limit=2000000
const terms={construction:{days:90,fee:5},bond:{days:120,fee:8}}
export const newFinance=()=>({version:1,through:0,advanced:0,loans:[]})
const total=l=>Math.round(l.principal*(100+terms[l.kind].fee)/100)
export const left=l=>total(l)-l.paid
const scheduled=(l,day)=>Math.round(total(l)*Math.min(1,Math.max(0,day-l.start)/terms[l.kind].days))
const due=(l,day)=>Math.max(0,scheduled(l,day)-l.paid)
const dollars=n=>Math.round(n*1000)
const funds=s=>Math.max(0,Math.floor(s.cash*1000+1e-6))
export function restoreFinance(s){
 const f=s.finance
 if(!f){
  s.cash=startingCash
  s.finance=newFinance()
  return true
 }
 if(f.version!==1||!Array.isArray(f.loans)||f.loans.length>12||
    !Number.isInteger(f.through)||f.through<0||f.through>3||
    !Number.isFinite(f.advanced)||f.advanced<0||f.advanced>6000)throw Error('Invalid city finances')
 for(const l of f.loans){
  if(!l||!Object.hasOwn(terms,l.kind)||!Number.isSafeInteger(l.start)||l.start<0||l.start>s.day||
     !Number.isInteger(l.principal)||l.principal<=0||l.principal>limit||
     !Number.isInteger(l.paid)||l.paid<0||l.paid>=total(l))throw Error('Invalid payment schedule')
 }
 return false
}
export function debt(s,day=s.day+1){
 let balance=0,payment=0,overdue=0
 for(const l of s.finance.loans){
  balance+=left(l);payment+=due(l,day);overdue+=due(l,s.day)
 }
 return {balance:balance/1000,payment:payment/1000,overdue:overdue/1000}
}
function offer(s,kind,principal){
 const l={kind,principal,start:s.day,paid:0},book=debt(s)
 const blocked=book.overdue?'Clear missed payments first.':
  s.finance.loans.length>=12?'Repay an existing loan first.':
  dollars(book.balance)+total(l)>limit?'This exceeds the $2M repayment limit.':''
 return {loan:l,days:terms[kind].days,fee:terms[kind].fee,repay:total(l)/1000,
  daily:due(l,s.day+1)/1000,blocked}
}
export function projectQuote(s,cost,financed){
 const principal=Math.round(cost*800)
 if(!financed||principal<1)return {now:cost,full:cost,daily:0,blocked:''}
 const q=offer(s,'construction',principal)
 return {...q,now:(dollars(cost)-principal)/1000,full:(dollars(cost)-principal+total(q.loan))/1000}
}
export function bondQuote(s,value){
 if(!bondSizes.includes(value))return null
 return offer(s,'bond',dollars(value))
}
export function issueBond(s,value){
 const q=bondQuote(s,value)
 if(!q||q.blocked)return false
 s.finance.loans.push(q.loan)
 s.cash+=value
 return true
}
export function repayAll(s){
 const amount=debt(s).balance
 if(!amount||funds(s)<dollars(amount))return false
 s.cash=Math.max(0,s.cash-amount)
 s.finance.loans=[]
 return true
}
// An undo cancels the same local loan and refunds only money actually paid.
export function undoCredit(s,cost,loan){
 const i=s.finance.loans.indexOf(loan)
 if(i<0)return cost
 s.finance.loans.splice(i,1)
 return cost+(loan.paid-loan.principal)/1000
}
export function nextSlot(s){
 const slot=Math.max(s.finance.through,Math.floor(s.minute/360))+1
 return slot<4?String(slot*6).padStart(2,'0')+':00':'00:00'
}
// Never pay for dragging the clock, revisiting an earlier hour, or reloading.
// The advance comes out of the current day's operating surplus at settlement.
export function advanceIncome(s,from,to,budget){
 const f=s.finance,slot=Math.min(3,Math.floor(to/360))
 const first=Math.max(f.through,Math.floor(from/360))
 if(slot<=first)return 0
 const paid=nextAdvance(s,budget,slot-first)
 f.through=slot
 f.advanced=(dollars(f.advanced)+dollars(paid))/1000
 s.cash+=paid
 return paid
}
export function nextAdvance(s,b,slots=1){
 const amount=Math.max(0,Math.min(b.income-s.finance.advanced,b.income*slots/4))
 return Math.floor(amount*1000+1e-7)/1000
}
export function closingForecast(s,b){
 const remaining=b.income-s.finance.advanced
 const available=Math.max(0,s.cash+remaining)
 const {payment}=debt(s)
 const paid=Math.min(dollars(payment),Math.floor(available*1000+1e-6))/1000
 return {remaining,paid,unpaid:payment-paid,net:remaining-paid}
}
// Called after the calendar increments and before rail construction draws.
export function settleFinance(s,b){
 const f=s.finance
 s.cash=Math.max(0,s.cash+b.income-f.advanced)
 f.through=0;f.advanced=0
 let available=funds(s),paid=0
 for(const l of f.loans){
  const n=Math.min(available,due(l,s.day))
  l.paid+=n;available-=n;paid+=n
 }
 s.cash=Math.max(0,s.cash-paid/1000)
 f.loans=f.loans.filter(l=>left(l)>0)
 return paid/1000
}
// Ignore cash caps, grants and financing draws when comparing operations.
// A city's existing surplus is not income attributable to a new project.
export function payback(before,after,cost){
 const net=b=>b.receipts-b.upkeep-b.services
 const change=dollars(net(after)-net(before))/1000
 return {change,days:change>0?Math.ceil(dollars(cost)/dollars(change)):null}
}

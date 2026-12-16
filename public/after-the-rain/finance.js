// City accounts are in thousands of dollars. Cash changes once per day,
// apart from purchases, awards and individual events in the world.
export const startingCash=2000
export const newFinance=(unlimited=true)=>({version:2,unlimited,credited:0})
export function validateFinance(f){
 if(f==null)return
 if(f.version===1){
  if(!Array.isArray(f.loans)||f.loans.length>12||!Number.isFinite(f.advanced)||f.advanced<0||f.advanced>6000)throw Error('Invalid old budget')
  return
 }
 if(f.version!==2||typeof f.unlimited!=='boolean'||!Number.isFinite(f.credited)||f.credited<0||f.credited>6000)throw Error('Invalid budget')
}
export function restoreFinance(s){
 const f=s.finance
 validateFinance(f)
 // Retire legacy debt. Count any payment already received today once.
 if(f?.version!==2){
  s.finance={...newFinance(),credited:f?.advanced??0}
 }
 if(s.finance.unlimited&&s.cash!==Infinity)setUnlimited(s,true)
 return f?.version!==2
}
// All existing purchase paths compare and debit the same balance. Infinity
// keeps those operations free without bypassing non-financial restrictions.
// Only the finite balance is ever written to disk.
export function setUnlimited(s,on){
 if(on){
  if(!Number.isFinite(s.cash))return
  s.finance.bank=s.cash
  s.cash=Infinity
 }else if(s.finance.unlimited){
  s.cash=s.finance.bank
  delete s.finance.bank
 }
 s.finance.unlimited=on
}
export function budgetSnapshot(s){
 if(!s.finance?.unlimited||s.cash!==Infinity)return s
 const {bank,...finance}=s.finance
 return {...s,cash:bank,finance}
}
export function settleFinance(s,b){
 if(!s.finance.unlimited)s.cash=Math.max(0,s.cash+b.income-s.finance.credited)
 s.finance.credited=0
}

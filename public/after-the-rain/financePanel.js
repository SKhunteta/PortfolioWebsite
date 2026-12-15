import {bondSizes,bondQuote,debt,nextSlot,nextAdvance,left} from './finance.js'

const cash=n=>'$'+Math.round(Math.abs(n)*1000).toLocaleString('en-US')
const signed=n=>(n<0?'−':n>0?'+':'')+cash(n)

export function bondDesk(s,b,selected,btn){
 const book=debt(s)
 const q=bondQuote(s,selected)
 const daily=b.income-book.payment
 let h='<div class="bondDesk"><small>Municipal bonds</small>'+
  '<p>Borrow now for any city project. Repay over 120 midnights with an 8% fixed fee. Choose an amount to review.</p>'+
  '<div class="buttons">'+bondSizes.map(v=>btn('bondReview-'+v,v===1000?'$1M':'$'+v+'k',v===selected?'primary':'','aria-pressed="'+(v===selected)+'"')).join('')+'</div>'
 if(q){
  h+='<p>Receive '+cash(selected)+' now. Repay '+cash(q.repay)+' in all, starting tonight at '+cash(q.daily)+' per day.</p>'
  if(q.blocked)h+='<p class="financeRisk">'+q.blocked+'</p>'
  else h+=(daily<q.daily?'<p class="financeRisk">Today’s operating income won’t cover all payments.</p>':'')+
   btn('bondIssue-'+selected,'Issue bond · '+cash(selected),'primary')
 }
 return h+'</div>'
}

export function treasuryCard(s,b,closing,selected,btn,open){
 const book=debt(s),next=nextSlot(s)
 const advance=nextAdvance(s,b)
 const nextText=next==='00:00'?'Midnight settlement':next+' estimate'
 const payment=book.balance?'<p>Debt remaining <b>'+cash(book.balance)+'</b> · Due tonight <b>'+cash(book.payment)+'</b></p>':''
 const warn=book.overdue?'Overdue · '+cash(book.overdue):closing.unpaid>.0005?'Projected missed payment · '+cash(closing.unpaid):''
 return '<section class="financeCard"><small>Income through the day</small>'+
  '<div class="financePair"><div>Paid today<b>'+cash(s.finance.advanced)+'</b></div><div>'+nextText+'<b>'+signed(next==='00:00'?closing.net:advance)+'</b></div></div>'+
  '<p>At 06:00, noon and 18:00 you get a quarter of the estimated daily surplus. Midnight settles the difference and pays debt before rail works.</p>'+
  payment+(warn?'<p class="financeRisk">'+warn+'. Unpaid amounts carry forward without extra fees.</p>':'')+
  '<details id="bonds"'+(open||selected?' open':'')+'><summary>Municipal bonds & repayments</summary>'+
  (book.balance?s.finance.loans.map(l=>'<p>'+(l.kind==='bond'?'Bond':'Construction')+' · '+cash(l.principal/1000)+' borrowed · '+cash(left(l)/1000)+' left</p>').join('')+
    btn('retireDebt','Pay off all · '+cash(book.balance),'action',s.cash<book.balance?'disabled':''):'')+
  bondDesk(s,b,selected,btn)+'<p>Up to $2M in total repayments across 12 loans. Missed payments pause new borrowing. Paying early includes the fixed fee.</p></details></section>'
}

export function projectCard(s,b,estimate,q,selected,btn,open){
 const {change,days}=estimate,left=s.cash-q.now
 const due=debt(s).payment+q.daily
 const message=q.blocked||(left<0?'Short by '+cash(left)+'.':left<Math.max(q.now/4,due)?'Low cash after construction.':'')
 const daily=b.receipts-b.upkeep-b.services+change
 const risk=due>0&&daily<due?'Daily payments exceed the projected operating surplus.':''
 return '<div class="financeCard"><small>Project budget</small>'+
  '<div class="financePair"><div>Pay now<b>'+cash(q.now)+'</b></div><div>Cash left<b>'+(left<0?'−':'')+cash(left)+'</b></div></div>'+
  '<div class="buttons">'+btn('fundCash','Pay in full',q.loan?'':'primary','aria-pressed="'+!q.loan+'"')+
  btn('fundLoan','Finance · 20% now',q.loan?'primary':'','aria-pressed="'+!!q.loan+'"')+'</div>'+
  (q.loan?'<p>'+cash(q.daily)+'/day for '+q.days+' days, starting tonight. Total cost '+cash(q.full)+' including a '+q.fee+'% fee on the amount borrowed.</p>':'')+
  '<p class="payback">Estimated payback · <b>'+(days?days.toLocaleString('en-US')+' days':'No payback at current income')+'</b><br>'+signed(change)+'/day in added operating income at current occupancy. Excludes grants and reserve limits.</p>'+
  (message||risk?'<p class="financeRisk">'+[message,risk].filter(Boolean).join(' ')+'</p>':'')+
  '<details id="bonds"'+(open||selected?' open':'')+'><summary>Review municipal bonds</summary>'+bondDesk(s,b,selected,btn)+'</details></div>'
}

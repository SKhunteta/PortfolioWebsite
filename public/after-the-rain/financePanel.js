const cash=n=>'$'+Math.round(Math.abs(n)*1000).toLocaleString('en-US')
const signed=n=>(n<0?'−':n>0?'+':'')+cash(n)
const line=(label,value)=>'<div class="row">'+label+'<b>'+value+'</b></div>'

export function cityBudget(s,b,rail,btn,practice){
 const free=s.finance.unlimited
 const adjustment=s.finance.credited
 const net=b.income-rail.paid-adjustment
 const costs=b.upkeep+rail.paid
 return '<section class="financeCard cityBudget">'+
  line('Available funds',free?'Unlimited':cash(s.cash))+
  line('Daily revenue',signed(b.receipts))+
  line('Daily upkeep',signed(-costs))+
  (adjustment?line('Already received today',signed(-adjustment)):'')+
  line('Daily earnings',signed(net))+'</section>'+
  (rail.paid?'<p>Includes '+cash(rail.paid)+' for rail construction today.</p>':'')+
  (free?'<p>Your '+cash(s.finance.bank)+' balance is on hold. Builds are free and daily earnings are paused.</p>':
   '<p>Settles at midnight. '+(s.cash+net<0?'Funds will stop at $0. Reduce upkeep to recover.':'Grants and one-time payments are separate.')+'</p>')+
  (practice?'':btn('unlimitedBudget','Unlimited Budget · '+(free?'On':'Off'),'action','role="switch" aria-checked="'+free+'"'))+
  (!s.speed?btn('weather','Clock paused · Set speed','action'):'')
}

export function projectCard(s,cost,homes,change){
 const left=s.cash-cost
 return '<section class="financeCard cityBudget" aria-label="Project budget">'+
  line('Construction cost',s.finance.unlimited?'Free':cash(cost))+
  line(homes<0?'Homes removed':'New homes',Math.abs(homes))+
  line('Est. daily change',signed(change))+
  line(left<0?'Short by':'Remaining funds',s.finance.unlimited?'Unlimited':cash(left))+'</section>'
}

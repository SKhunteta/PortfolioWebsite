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
  (free?'':line('Daily revenue',signed(b.receipts))+
  line('Daily upkeep',signed(-costs))+
  (adjustment?line('Already received today',signed(-adjustment)):'')+
  line('Daily earnings',signed(net)))+'</section>'+
  (!free&&rail.paid?'<p>Includes '+cash(rail.paid)+' for rail construction today.</p>':'')+
  (free?'<p>Unlimited Budget is on. Build for free. Turn on Economy (Beta) to play with '+cash(s.finance.bank)+' and daily upkeep.</p>':
   '<p>Turn off Economy for Unlimited Budget. Earnings settle at midnight. '+(s.cash+net<0?'Funds will stop at $0. Reduce upkeep to recover.':'Grants and one-time payments are separate.')+'</p>')+
  (practice?'':btn('unlimitedBudget','Economy (Beta) · '+(free?'Off':'On'),'action','role="switch" aria-checked="'+(!free)+'"'))+
  (!s.speed?btn('weather','Clock paused · Set speed','action'):'')
}

export function projectCard(s,cost,homes,change){
 const left=s.cash-cost
 return '<section class="financeCard cityBudget" aria-label="Project budget">'+
  line('Construction cost',s.finance.unlimited?'Free':cash(cost))+
  line(homes<0?'Homes removed':'New homes',Math.abs(homes))+
  (s.finance.unlimited?'':line('Est. daily change',signed(change)))+
  (s.finance.unlimited?'':line(left<0?'Short by':'Remaining funds',cash(left)))+'</section>'
}

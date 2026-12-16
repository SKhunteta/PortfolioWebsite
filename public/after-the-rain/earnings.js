export function earnings(state,town,brief,{money,btn}){
 if(!brief)return ''
 const start=!town&&!state.awards.length&&state.lots[2].style===6&&!state.lots[2].protected&&!state.jobs.some(j=>j.i===2)
 return '<article class="report"><small>Next grant · '+money(brief[3])+'</small><p>'+
  (start?'Turn the lot at Alderton Quay into a park or plaza.':brief[2])+' The grant pays automatically.</p>'+
  (start?btn('firstSite','Design the station lot','primary'):'')+
  btn('mail','Read the brief · '+brief[0],'action')+'</article>'
}

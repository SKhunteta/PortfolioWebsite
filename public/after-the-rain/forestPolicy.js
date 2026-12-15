import {alignments,lineLength,workPath} from './forestFootprint.js'
import {regionalQuote} from './forestIndustry.js'
const num=n=>n.toLocaleString('en-US')
export function footprintSummary(w){
 if(w.error)return '<p role="alert">'+w.error+'</p>'
 const len=lineLength(workPath(w)),trust=w.opposition>=40?Math.ceil(w.opposition/25):0
 return '<div class="forestEstimate"><b>'+num(w.trees)+' trees · '+(w.area/10000).toFixed(2)+' ha</b>'+
  (w.old?' · '+num(w.old)+' old growth':'')+
  '<br>'+num(w.wood)+' m³ timber · '+num(w.carbon)+' t CO₂'+
  '<br>Habitat disturbed · '+(w.area/10000).toFixed(2)+' ha · '+w.opposition+'% opposed'+(trust?' · −'+trust+' trust':'')+
  (len?'<br>'+(len/1000).toFixed(2)+' km'+(w.bore?' · '+(w.bore/1000).toFixed(2)+' km underground':'')+(w.minutes?' · '+w.minutes+' min travel':''):'')+'</div>'
}
export function alignmentPicker(s,link,style){
 if(!s.longwater)return {html:'',premium:0}
 const w=regionalQuote(s,link,style)
 const options=[...alignments,...(s.longwater.design[link]?['My route']:[])]
 const html='<small>Longwater · Forest crossing</small><label>Alignment<select id="alignment">'+
  options.map((a,i)=>'<option value="'+i+'" '+(style===i?'selected':'')+'>'+a+'</option>').join('')+'</select></label>'+
  footprintSummary(w)+(w.cost?'<p>Additional works · $'+num(w.cost)+'k up front</p>':'')+
  '<p>Compare tree loss and travel time here. Protected crossings stay underground.</p>'+
  '<button data-map="surveyLine" class="action">Inspect or redraw in Longwater</button>'
 return {html,premium:w.cost||0,error:w.error}
}

// Device preferences belong to this browser, separately from each saved city.
const options={
 performance:['saver','balanced','high'],stick:['floating','fixed'],
 walkLook:['slow','normal','fast'],aerialLook:['slow','normal','fast'],
 invert:[false,true],fade:[true,false]
}
const defaults={performance:'balanced',stick:'floating',walkLook:'normal',aerialLook:'normal',invert:false,fade:true}
export function readPhoneSettings(){
 const settings={...defaults}
 try{
  const saved=JSON.parse(localStorage.getItem('rain.phone'))
  for(const [key,values] of Object.entries(options)){
   if(values.includes(saved?.[key]))settings[key]=saved[key]
  }
 }catch{}
 return settings
}
export function setPhoneOption(settings,key,index){
 if(!Object.hasOwn(options,key)||!Number.isInteger(index)||index<0||index>=options[key].length)return false
 settings[key]=options[key][index]
 try{localStorage.setItem('rain.phone',JSON.stringify(settings))}catch{}
 return true
}
export function phoneOptions(settings){
 function field(key,title,labels){
  const choices=labels.map((label,i)=>'<option value="'+i+'"'+(options[key][i]===settings[key]?' selected':'')+'>'+label+'</option>').join('')
  return '<label>'+title+'<select id="phone-'+key+'">'+choices+'</select></label>'
 }
 const speeds=['Slow','Normal','Fast']
 return '<hr><small>Touch controls</small>'+
  field('stick','Walking stick',['Floating','Fixed'])+
  field('walkLook','Look on foot',speeds)+field('aerialLook','Look from above',speeds)+
  field('invert','Vertical drag',['Normal','Inverted'])+
  field('fade','Interface',['Fade after 4 s','Always visible'])+
  '<p>Drag from the lower left to walk. Drag elsewhere to look. Tap Pace to change speed. Pinch to zoom from above.</p>'+
  '<p>Open Views to recenter the camera or take a photo. In portrait, drag the handle above a panel to resize it.</p>'+
  '<hr><small>Graphics</small>'+field('performance','Frame limit',['Saver · 24 fps','Balanced · 30 fps','High · 60 fps'])+
  '<p>Automatic resolution adjusts to your device. Choose a fixed resolution below to override it.</p>'
}

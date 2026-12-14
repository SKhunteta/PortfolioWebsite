import {restoreIndustry} from './industry.js'
import {ports,match,chartPanel,seaChart,restorePassage} from './passage.js'
import {coverage,restored} from './bus.js'
import {restore,townStats} from './plots.js'
import {settlement} from './growth.js'
// Alderton regional planning model. Money in this module is in nominal game dollars.
export const towns=[
 ['Alderton Quay',408,457,0,0,0,'The waterfront district and the southern terminus of the Sound Line.'],
 ['North Basin',417,343,0,0,0,'The northern transfer point for proposed valley trains.'],
 ['Alder Flats',621,202,2860,91,410,'Berry fields, a packing shed and long stretches of detached housing along Route 2.'],
 ['Foxglove',863,284,5180,88,590,'Apple orchards and dairy farms meet a growing commuter town at the foot of the pass.'],
 ['Stillwater',815,583,3810,94,520,'A glacier feeds the millrace below Red Bridge. Route 9 crosses the West Fork toward Port Ellis.'],
 ['Port Ellis',514,673,7450,84,390,'Port Ellis Regional Airport, island floatplanes and a ferry wharf serve the grain port and market gardens.']
]
export const newRegion=()=>({industry:restoreIndustry(),sea:restorePassage(),serviceTime:0,lines:[],plots:Array.from({length:8},()=>[]),age:Array(6).fill(0),works:Array(6).fill(0),life:Array.from({length:8},()=>({})),roads:1,auto:1,rail:[true,true,false,false,false,false],estates:Array(8).fill(0),demand:0,past:[]})
export function normalizeRegion(s){
 const a=newRegion(),r=s.region||{}
 for(const k of ['roads','auto'])if(Number.isInteger(r[k])&&r[k]>=0&&r[k]<=(k=='auto'?4:2))a[k]=r[k]
 for(let i=2;i<8;i++){
 a.plots[i]=restore(r.plots?.[i])
 if(i<6)a.rail[i]=r.rail?.[i]===true
 if(a.rail[i]&&Number.isFinite(r.age?.[i]))a.age[i]=Math.min(1e8,Math.max(0,r.age[i]))
 if(i<6&&[1,2,3].includes(r.works?.[i]))a.works[i]=r.works[i]
 for(let [key,val] of Object.entries(r.life?.[i]||{})){
 if(!/^[A-Za-z][A-Za-z0-9]*$/.test(key))continue
 if(typeof val==='boolean'||Number.isFinite(val))a.life[i][key]=val
 if(key==='memories'&&Array.isArray(val))a.life[i].memories=val.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&typeof p?.name==='string').slice(-15)
 }
 let n=r.estates?.[i];if(i<6&&Number.isInteger(n)&&n>=0&&n<=3)a.estates[i]=n
 }
 if(Number.isFinite(r.demand))a.demand=Math.min(420,Math.max(r.demand,0))
 if(Array.isArray(r.past))a.past=r.past.filter(x=>Number.isFinite(x)&&x>0).slice(-20)
 a.serviceTime=Number.isFinite(r.serviceTime)?r.serviceTime:0
 a.lines=restored(r.lines)
 a.sea=restorePassage(r.sea)
 a.industry=restoreIndustry(r.industry)
 s.region=a
}
// Road number for a car trip between two stops, as marked on the regional map.
export function roadBetween(from,to){
 const town=i=>i<2?0:i,a=town(from),b=town(to)
 if(a!==b&&[3,4,5].includes(a)&&[3,4,5].includes(b))return 9
 return [1,1,2,2,3,1][b||a]
}
export function network(r){
 return {links:r.rail.filter(Boolean).length-2,projects:r.estates.reduce((a,b)=>a+b,0)}
}
export function carShare(s,n,width,list){
 const detached=list.filter(p=>p.style===7).length
 return Math.min(97,Math.max(9,49+(s.region.roads-1)*25+2*s.region.auto+(width-5)*7-s.transit*7+detached*1.2+n.projects*2-n.links*3-coverage(s.region.lines,0)))
}
export function market(r,homes,beauty,n){
 // Local supply shifts rents more than homes a long commute away.
 const local=r.plots.reduce((v,_,i)=>v+settlement(r,i).units+settlement(r,i).extra,0)
 const excess=575-local*.4+r.demand-homes-r.estates.reduce((a,x,i)=>a+x*(r.rail[i]?18:8),0)
 const lease=Math.round(Math.max(825,2070+2.5*(beauty-62)+1.78*excess))
 const value=Math.round((lease*273+38000)/100)*100
 const mortgage=Math.round(value*.8*(.05/12)/(1-(1+.05/12)**(-360)))
 return {lease,value,mortgage}
}
export const dollars=n=>'$'+Math.round(n).toLocaleString('en-US')
export function housingRows(m,r){
 let a=m.housing,x=a.lease-r.past.at(-1)
 let series=[...r.past,a.lease],lo=Math.min(...series)-4,hi=Math.max(...series)+4
 let plot=series.map((v,i)=>(i*300/(series.length-1||1))+','+(40*(hi-v)/(hi-lo)+2)).join(' ')
 let spark=r.past.length?'<svg class="trend" viewBox="0 0 300 44" aria-label="Rent over the last '+r.past.length+' budget periods"><polyline points="'+plot+'"/></svg>':''
 let row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>'
 return '<hr><small>Housing · Alderton Quay</small>'+row('Homes on editable sites',m.homes)+row('Market rent estimate',dollars(a.lease)+(Number.isFinite(x)?'  '+(x>0?'+':x<0?'−':'±')+dollars(Math.abs(x)):''))+spark+row('Typical sale',dollars(a.value))+row('Mortgage per month',dollars(a.mortgage))+'<p>Simulated prices. Rent changes each budget period as households arrive and homes open. The loan assumes 20% down, 5% fixed for 30 years, before tax and insurance.</p>'
}
// Coordinates in a 1200 × 840 regional survey.
const highways=[
 'M693 -900 L504 -30 L486 128 Q479 161 461 199 L453 295 Q453 327 463 374 L475 432 Q487 513 460 542 L454 575 Q447 607 480 632 L521 658 Q552 694 555 720 L532 860 L497 1240',
 'M448 315 Q510 289 535 254 L586 196 Q596 186 652 188 L768 200 Q792 202 821 232 L850 257 Q875 277 920 254 L1010 188 L1180 165 L1600 100',
 'M475 439 Q550 406 587 431 L638 483 L751 513 Q770 523 790 569 Q801 599 841 601 L990 626 Q1020 632 1070 684 L1220 714 L1500 735',
 'M516 659 Q588 632 662 631 L792 579 M863 263 Q888 354 848 393 Q824 412 815 469 L793 579'
]
const rails=[
 'M408 457 L398 407 Q393 379 417 343',
 '',
 'M417 343 L460 332 Q524 299 556 270 L621 202',
 'M417 343 Q493 361 582 322 L745 278 Q796 266 863 284',
 'M408 457 Q488 523 579 517 T719 549 L815 583',
 'M408 457 L403 492 Q395 514 429 560 L438 605 Q443 638 514 673'
]
const water='M-10 -10H425 Q384 55 412 92 T432 177 L381 238 Q366 265 378 308 L397 328 Q345 376 378 406 L374 474 Q360 486 388 505 L424 558 Q400 593 433 646 Q480 652 503 672 Q483 702 418 713 L487 803 L453 856 H-10Z'
const river='M1210 357 Q1123 320 1020 389 T863 459 Q794 514 763 479 T688 490 Q638 532 571 466 T385 489'
const islands=['M-15 -15H147 Q181 113 123 212 Q70 273 96 304 Q124 405 35 432 L-15 485Z','M-15 527 Q57 498 111 558 Q155 615 239 610 Q276 676 226 733 L265 855H-15Z','M192 390 Q172 370 193 312 L228 258 Q257 288 241 317 Q211 337 222 377Z','M255 562 Q225 520 254 479 L280 460 Q310 513 288 548Z','M316 199 L309 133 Q338 85 363 124 L352 179Z']
function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function baseMap(){
 const cv=document.createElement('canvas');cv.width=1800;cv.height=1260
 let g=cv.getContext('2d');g.scale(1.5,1.5)
 let random=seeded(5463)
 function line(p,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(p))}
 function paint(p,c){g.fillStyle=c;g.fill(new Path2D(p))}
 g.fillStyle='#233a35';g.fillRect(0,0,1200,840)
 // Foothills, wooded ridgelines and a flatter agricultural valley
 for(let i=0;i<145;i++){
 let x=920+random()*400,y=random()*940-50,r=22+random()*114
 g.save();g.translate(x,y);g.rotate(.37);g.scale(.62,1)
 for(let j=0;j<7;j++){
 let d=r*(1-j/7)
 g.beginPath()
 for(let q=0;q<=50;q++){
 let a=q*Math.PI/25,m=d*(1+.18*Math.sin(5*a+i)+.11*Math.cos(3*a+i)+.065*Math.sin(11*a))
 g.lineTo(m*Math.cos(a),m*Math.sin(a))
 }
 g.fillStyle=j==0?'#20332fd1':'#889c7912';g.fill()
 g.lineWidth=.65;g.strokeStyle='#93ae8a26';g.stroke()
 }
 g.restore()
 }
 for(let i=2;i<6;i++){
 let [,x,y]=towns[i];g.save();g.translate(x,y);g.rotate([0,0,.27,-.28,.12,-.31][i])
 for(let j=-7;j<8;j++)for(let k=-6;k<=6;k++){
 if(j*j+k*k+random()*14>47)continue
 g.fillStyle=['#344c3f','#526044','#445941','#384f40','#475540','#305043','#56644d'][Math.floor(random()*7)]
 g.fillRect(25*j,16*k,24,15)
 if(random()<.5){g.fillStyle='#a3b48325';for(let t=1;t<24;t+=3)g.fillRect(25*j+t,16*k,1,15)}
 }
 g.restore()
 }
 for(let i=0;i<6;i++){
 let [,x,y]=towns[i];g.save();g.translate(x,y);g.rotate([-.12,.14,.27,-.28,.12,-.31][i])
 let range=i<2?13:i===5?5:4
 for(let j=-range;j<=range;j++)for(let k=-range;k<=range;k++){
 if(j*j+k*k>range*range*(random()*.66+.66))continue
 let a=j*10,b=k*8;g.fillStyle=i<2?'#626866':'#737867';g.fillRect(a,b,10,8)
 g.fillStyle=random()>.4?'#344343':'#405151';g.fillRect(a+.52,b+.5,8.92,7)
 g.fillStyle='#8291807d';g.fillRect(a+1,b+1,3+random()*3,2+random()*3)
 }
 g.restore()
 }
 paint(water,'#112836');line(water,'#83a5aa',1)
 for(let p of islands){paint(p,'#2f4843');line(p,'#638583',1)}
 const westFork='M789 489 Q773 520 792 548 Q799 566 786 591 T789 643'
 line(westFork,'#627e85',5);line(westFork,'#112836',3)
 line(river,'#627e85',9);line(river,'#112836',7)
 for(let i=0;i<63000;i++){
 let x=random()*1200,y=random()*840
 g.fillStyle=random()<.5?'#b5d0bb12':'#101e212c';g.fillRect(x,y,1+random()*3,1.2)
 }
 for(let path of highways)line(path,'#abb3a324',1.4)
 return cv
}
export function createMap(root,access,commit,leave){
 const q=s=>root.querySelector(s)
 const chartTowns=[...towns,...[6,7].map(i=>[ports[i].name,...ports[i].at])]
 let marine=false,from=0,to=6,frequency=1,source=null
 function pair(a,b){
  from=a;to=a===b?(a>=6?5:6):b
  frequency=access().region.sea.levels[match(from,to)]||1
 }
 function seaView(on,dest){
  marine=on;zoom=1;dx=dy=0;source=null
  const id=ports[access().current]?access().current:0
  pair(id,dest??(id>=6?5:6))
  info();q('aside').scrollTop=0
 }
 let chosen=0,zoom=1,dx=0,dy=0,layers=[true,true,true],base
 root.innerHTML='<div class="mapStage"><canvas id="cartography" aria-label="Regional map"></canvas><div class="mapHeading"><small>Regional planning &nbsp; / &nbsp; <span id="mapYear"></span></small><h2>Alderton Sound</h2></div><div class="scaleBar">5 km</div><div class="zoomLine"><button data-map="minus" aria-label="Zoom out">−</button><button data-map="fit" aria-label="Fit region">⌖</button><button data-map="plus" aria-label="Zoom in">+</button></div></div><aside id="regionInfo"><button class="dismiss" aria-label="Close regional map" data-map="exit">×</button><small>Map layers</small><div class="layers">'+['Highways','Sprawl','Rail'].map((l,i)=>'<button aria-pressed="true" data-map="layer'+i+'">'+l+'</button>').join('')+'</div><button class="primary" data-map="passage">Inside Passage</button><button class="action" data-map="buses">Draw bus routes</button><div id="placeInfo"></div><div id="policies"></div><button data-map="exit" class="action">Close map</button></aside>'
 let c=q('canvas'),g=c.getContext('2d'),points=[],labels=[],w,h,s,ox,oy
 const scaled=(x,y)=>[ox+x*s,oy+y*s]
 const line=(path,color,width,dash=[])=>{g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=color;g.stroke(new Path2D(path));g.setLineDash([])}
 function draw(){
 if(!root.open)return
 const {region:r,year}=access()
 q('#mapYear').textContent=year
 let dpr=Math.min(2,window.devicePixelRatio||1);w=c.clientWidth;h=c.clientHeight
 if(!w||!h)return
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0)
 s=Math.min(w/(marine?490:1030),h/(marine?565:795))*zoom
 let limit=(v,a)=>Math.max(-a,Math.min(a,v))
 dx=limit(dx,480*s);dy=limit(dy,320*s)
 ox=w/2-(marine?327:562)*s+dx;oy=h/2-(marine?483:403)*s+dy
 g.fillStyle='#152a32';g.fillRect(0,0,w,h)
 g.save();g.translate(ox,oy);g.scale(s,s)
 if(!base)base=baseMap()
 // Continue the survey past the viewport edges at fitting zoom.
 g.drawImage(base,0,0,1800,4,0,-900,1200,900)
 g.drawImage(base,0,1256,1800,4,0,840,1200,900)
 g.drawImage(base,0,0,4,1260,-900,0,900,840)
 g.drawImage(base,1796,0,4,1260,1200,0,900,840)
 g.drawImage(base,0,0,1200,840)
 g.lineCap='round';g.lineJoin='round'
 g.save();g.clip(new Path2D("M0 0H1200V840H0Z "+water),"evenodd")
 if(!marine&&layers[1])towns.forEach(([,x,y],i)=>{
 let size=i<2?84+(r.roads-1)*13:37+r.estates[i]*13
 g.save();g.translate(x,y);g.rotate(i===2?.27:i==3?-.28:i===5?-.31:.12)
 let rand=seeded(501+i)
 for(let j=-15;j<16;j++)for(let k=-15;k<16;k++){
 let v=rand(),u=j*7,t=k*6
 if(Math.hypot(u,t)>size*(.77+.39*v)||i<2&&x+u<391)continue
 g.fillStyle=i<2?'#f8af7861':'#ef997c99';g.fillRect(u,t,6.2,5.2)
 if(i>=2){g.fillStyle='#fed4a595';g.fillRect(u+1,t+1,2,2);g.fillRect(u+4,t+2,1,2)}
 }
 g.restore()
 })
 g.restore()
 if(!marine&&layers[0])for(let path of highways){line(path,'#1c2929',7/s);line(path,'#eaba74',3.6/s);line(path,'#835d34',.68/s)}
 if(!marine&&layers[0]&&s>.55){
 g.textAlign='center';g.font='bold '+(10/s)+'px Arial'
 for(let [n,x,y] of [[1,464,199],[1,460,542],[2,729,197],[9,818,459],[9,640,632],[3,638,483]]){
 g.fillStyle='#152229';g.strokeStyle='#eaba74';g.lineWidth=1/s
 g.beginPath();g.arc(x,y,9/s,0,7);g.fill();g.stroke();g.fillStyle='#fce4c0';g.fillText(String(n),x,y+3.6/s)
 }
 }
 if(!marine&&layers[2])rails.forEach((p,i)=>{
 if(!p)return
 let built=i==0||r.rail[i]
 if(built){line(p,'#142629',7/s);line(p,'#89e8d2',3.6/s)}
 else line(p,i===chosen?'#f5fff6':'#badbd0bc',(i===chosen?2.8:1.5)/s,[5/s,5/s])
 })
 if(!marine&&layers[2]&&Number.isFinite(r.life[4].viaduct))line('M815 583 Q683 626 514 673','#89e8d2',3/s,access().seconds-r.life[4].viaduct>=36?[]:[4/s,4/s])
 if(!access().tutorial)seaChart(g,s,r,marine?match(from,to):-1)
 g.restore()
 g.textAlign='center';g.font='italic '+Math.max(14,Math.min(24,24*s))+'px Georgia'
 g.fillStyle='#a5c9d0b0';if(!marine)g.fillText('Alderton Sound',...scaled(w<540?183:220,422))
 points=(access().tutorial?towns:chartTowns).map(([,x,y],i)=>marine&&!ports[i]?[-1e4,-1e4]:scaled(...(marine?ports[i].at:[x,y])))
 labels=[]
 points.forEach(([x,y],i)=>{
 if(marine&&!ports[i])return
 const active=marine?i===from||i===to:chosen===i
 if(active){g.fillStyle='#ffe7b434';g.beginPath();g.arc(x,y,18,0,7);g.fill()}
 g.fillStyle=active?'#ffdf9d':r.rail[i]?'#a9f4e6':'#f4f0db';g.strokeStyle='#0f2024';g.lineWidth=2.5
 g.beginPath();g.arc(x,y,active?7:5,0,7);g.fill();g.stroke()
 if(i===5){
 g.save();g.translate(x-22,y-6);g.rotate(.4)
 g.fillStyle='#ffde9c';g.beginPath()
 for(const [u,v] of [[0,-10],[1,-9],[2,-3],[9,2],[9,4],[1,1],[1,6],[4,8],[4,9],[0,8],[-4,9],[-4,8],[-1,6],[-1,1],[-9,4],[-9,2],[-2,-3],[-1,-9]])g.lineTo(u,v)
 g.closePath();g.stroke();g.fill();g.restore()
 }
 let small=w<540
 g.font=(active?'bold ':'')+(small?'12':'15')+'px Arial'
 let length=g.measureText(chartTowns[i][0]).width
 let lx=Math.min(w-length/2-7,Math.max(x,length/2+7)),ly=y+(i===0||i===4||i===5?25:-15)
 if(i===7&&s<1.05){lx=Math.max(length/2+8,x-length*.39);ly=y+24}
 if(i===0&&s<1.05)lx=Math.min(w-length/2-7,x+length*.31)
 if(x<0||x>w)return
 labels[i]=[lx,ly-5,length/2+7]
 g.fillStyle='#0e1b20df';g.fillRect(lx-length/2-5,ly-15,length+10,21)
 g.fillStyle=active?'#ffde9c':'#f6efe4';g.fillText(chartTowns[i][0],lx,ly)
 })
 q('.scaleBar').style.width=80*s+'px'
 }
 function info(){
 root.classList.toggle('maritime',marine)
 q('.mapHeading h2').textContent=marine?(source===null?'Inside Passage':'Choose destination'):'Alderton Sound'
 q('[data-map=passage]').textContent=marine?'Return to regional map':'Inside Passage · Ferries'
 q('[data-map=passage]').style.display=access().tutorial?'none':''
 for(const sel of ['[data-map=buses]','.layers','#regionInfo > small','#policies'])q(sel).style.display=marine?'none':''
 if(marine){q('#placeInfo').innerHTML=chartPanel(access(),from,to,frequency);draw();return}
 const {region:r,cash,metrics:m}=access(),[name,x,y,pop,share,cost,desc]=towns[chosen],i=chosen
 const row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>'
 let rural=i>1,n=r.estates[i],car=rural?Math.min(99,share-coverage(r.lines,i)+2*n+(r.roads-1)*3-(r.rail[i]?34:0)-settlement(r,i).shift):Math.round(m.driving)
 let html='<small>Municipal funds &nbsp; '+dollars(cash*1000)+'</small><select id="town" aria-label="Town" class="full">'+towns.map(([name],k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+name+'</option>').join('')+'</select><p>'+desc+'</p>'
 html+=row(rural?'Town population':'District population',(rural?pop+settlement(r,i).people-Math.round((m.vacancies?.[i]||0)*2.3):m.population).toLocaleString())+row('Trips by car',car+'%')
 if(rural&&r.plots[i].length)html+=row('Local projects',r.plots[i].length)+row('Homes added locally',townStats(r.plots[i]).homes)
 if(rural)html+=row('Detached homes',(Math.round(pop*.39)+n*42+townStats(r.plots[i]).houses).toLocaleString())+row('Farmland converted',n*7+' ha')
 html+=row('Rail',!r.rail[i]?'Proposed':rural?'Open · '+(i<=3?'North Basin':'Quay'):'Sound Line')
 html+=row('Bus lines',r.lines.filter(l=>l.id===(i===1?0:i)).length)
 if(i===5&&!access().tutorial)html+='<button class="action" data-map="airport">Port Ellis Airport</button>'
 if(i===4&&Number.isFinite(r.life[4].viaduct))html+=row('West Fork rail',access().seconds-r.life[4].viaduct>=36?'Open':'Under construction')
 if(rural&&!r.rail[i])html+='<button class="primary" data-map="rail">Extend rail · $'+cost+'k</button>'
 if(rural&&n<3)html+='<button class="action" data-map="estate">Build 42 detached homes · $135k</button>'
 if(access().current>=6)html+='<button class="primary" data-map="passage">Plan a return by sea or air</button>'
 else if(rural)html+='<button class="primary" data-map="visit">'+(access().current===i?'Explore town':'Travel to '+name)+'</button>'
 else html+='<button class="primary" data-map="visit">Walk at this station</button>'
 q('#placeInfo').innerHTML=html+'<div role="status" id="mapStatus"></div>'
 q('#policies').innerHTML='<hr><small>Regional transport</small><label>Land use<select aria-label="Land use" id="roads">'+['Transit first','Mixed access','Car dependent'].map((l,k)=>'<option '+(r.roads===k?'selected':'')+' value="'+k+'">'+l+'</option>').join('')+'</select></label><label>Autonomous cars<select id="auto" aria-label="Autonomous cars">'+[0,25,50,75,100].map((l,k)=>'<option value="'+k+'" '+(k===r.auto?'selected':'')+'>'+l+'%</option>').join('')+'</select></label>'+row('Human drivers',(100-r.auto*25)+'%')+row('District car trips',Math.round(m.driving)+'%')+row('District rent',dollars(m.housing.lease)+'/mo')+'<p>Policy changes apply immediately. Roof sensors mark autonomous cars. Solid rail lines are open. Dotted lines are proposals. Select a town to fund a connection or build homes.</p>'
 draw()
 }
 function change(id,value){
 let result=commit(id,value)
 info();q('#mapStatus').textContent=result
 }
 root.onchange=e=>{
 let id=e.target.id,v=+e.target.value
 if(marine){
  source=null
  if(id==='origin')pair(v,v===to?from:to)
  if(id==='port')pair(from,v)
  if(id==='frequency')frequency=v
  info();return
 }
 if(id==='town'){chosen=v;dx=dy=0;zoom=1;info()}
 else if(['roads','auto'].includes(id))change(id,v)
 }
 const magnify=k=>{let before=zoom;zoom=Math.min(4,Math.max(1,zoom*k));dx*=zoom/before;dy*=zoom/before;draw()}
 root.onclick=e=>{
 let b=e.target.closest('[data-map]');if(!b)return
 let id=b.dataset.map
 if(id==='passage')return seaView(!marine)
 if(id==='homePort')return seaView(true)
 if(id==='service'||id==='retire'){
  change('marine',{from,to,level:id==='retire'?0:frequency})
  q('aside').scrollTop=0;return
 }
 if(['sail','air','airHome','wharf','pier'].includes(id)){
  root.close();leave(-3,{op:id,from,to:id==='airHome'?5:to});return
 }
 if(id==='airport'){root.close();leave(-4);return}
 if(id==='buses'){root.close();leave(-2,chosen===1?0:chosen);return}
 if(id==='exit'||id==='visit'){root.close();leave(id==='visit'?chosen:-1);return}
 if(id.startsWith('layer')){let l=+id.slice(-1);b.setAttribute('aria-pressed',layers[l]=!layers[l]);draw()}
 if(id==='fit'){zoom=1;dx=dy=0;draw()}
 if(id==='plus'||id==='minus')magnify(id==='plus'?1.35:1/1.35)
 if(id==='rail'||id==='estate')change(id,chosen)
 }
 let pan=new Map(),pinch=0
 c.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);pan.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0});pinch=0}
 c.onpointermove=e=>{
 let p=pan.get(e.pointerId);if(!p)return
 let a=e.clientX-p.x,b=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.travel+=Math.abs(a)+Math.abs(b)
 if(pan.size===2){let [u,v]=[...pan.values()],d=Math.hypot(u.x-v.x,u.y-v.y);u.travel=v.travel=20;if(pinch)magnify(d/pinch);pinch=d;return}
 dx+=a;dy+=b;draw()
 }
 c.onpointerup=e=>{
 let v=pan.get(e.pointerId);pan.delete(e.pointerId)
 if(v&&v.travel<9){
 let box=c.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
 let i=points.findIndex(([a,b])=>Math.hypot(a-x,b-y)<15)
 if(i<0)i=labels.findIndex(label=>label&&Math.abs(label[0]-x)<label[2]&&Math.abs(label[1]-y)<13)
 if(i>=0){
  if(marine){
   if(source===null){source=i;pair(i,i===to?from:to)}
   else{pair(source,i);source=null}
  }else if(i>=6)return seaView(true,i)
  else chosen=i
  info();q('aside').scrollTop=0
 }
 }
 }
 c.onlostpointercapture=c.onpointercancel=e=>pan.delete(e.pointerId)
 root.oncancel=e=>{e.preventDefault();root.close();leave(-1)}
 new ResizeObserver(draw).observe(c)
 return (i,sea=false)=>{chosen=i>=6?0:i;root.showModal();seaView(sea)}
}

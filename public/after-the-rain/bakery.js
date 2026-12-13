// Bread counter facing the end of the commuter path. The return wall and broad
// steps serve as improvised seats. Upper flats change the building's shadow.
const fascia=[0,0,0x285646,0x773e33,0x354e59,0x3c6373]
const brickwork=[0,0,0xe6bea2,0xc19278,0xd8cab8,0xffebd7]

export function bakeryScene(a){
 const {box,flat,wall,facade,sign,block,pole,bench,brick,concrete,paving,wood,steel,warm,white,win,landmark,end,id,stage}=a
 const {open,hour}=trade(a)
 rendered.set(a.life,hour+(open?1:0))
 const ink=fascia[id],brass=0xc4995d,pale=0xe5d7b8,cedar=0xba7641,frame=0x292c2b
 const full=stage>=3
 landmark('Five Minute Bakery',-35,39.4)
 // Public forecourt and split-level lunch terrace, north of the oven.
 flat(-30,.032,43.75,20,13.5,white,5,paving,5,3.4)
 for(let j=0;j<3;j++){
  const y=.44+j*.34,z=38.62+j*.82
  box(-26.3,y/2,z,6.2,y,.82,0xccc8bd,0,concrete)
  for(let k=0;k<4;k++)box(-26.3,y+.026,z-.285+k*.177,6.21,.051,.17,cedar)
 }
 block(-26.3,39.47,3.1,1.22)
 // Retaining wall at the bright eastern end, beyond the future roofline.
 box(-21.4,.22,39.53,.88,.46,4.55,0xdacaae,0,concrete)
 box(-21.4,.48,39.53,.94,.07,4.58,0xc99664)
 block(-21.4,39.53,.44,2.27)
 if(a.life.sunseat){
  for(const z of [44.47,47.6]){
   facade(-21.73,z,Math.PI/2,()=>bench(0,0))
   block(-21.52,z,.24,1.01)
  }
 }
 for(const x of [-30,-22.6]){
  box(x,.42,41.3,.85,.89,.98,ink)
  for(let j=0;j<5;j++)box(x+.25*Math.cos(j*2.4),.99,41.3+.31*Math.sin(j*2.4),.31,.21+j*.078,.35,0x546239)
 }
 end()

 // An open doorway and two large panes divided by bronze glazing bars.
 flat(-35,.055,45.5,8,7,0xf2d2a3,0,wood,3,2)
 box(-35,1.87,49.05,8.14,3.8,.24,brickwork[id],0,brick)
 block(-35,49.05,4.07,.14)
 for(const side of [-1,1]){
  const x=-35+4*side,bay=-35+side*2.48
  box(x,1.87,45.5,.18,3.8,7.1,brickwork[id],0,brick)
  block(x,45.5,.1,3.55)
  box(bay,.335,42,3,.67,.2,ink)
  box(bay,.69,42,3.05,.09,.33,brass)
  for(let j=-1;j<=1;j++)box(bay+1.45*j,1.83,42,.08,2.22,.12,frame)
  box(bay,2.47,42,2.95,.062,.09,frame)
  block(bay,42,1.49,.09)
 }
 box(-35,3.82,45.5,8.37,.33,7.49,frame)
 box(-35,3.27,42,8,1.02,.21,ink)
 box(-35,2.8,41.35,8.43,.148,1.7,ink)
 box(-35,2.81,40.48,8.47,.042,.043,brass)
 facade(-35,41.86,Math.PI,()=>{
  sign(0,3.32,0,7.76,.81,'F I V E   M I N U T E    /    B R E A D','#203839','#f8dca5',true)
  sign(-2.48,.37,.01,2.06,.4,'0'+hour+':00    –    18:00','#203839','#f8dca5')
 })
 for(const x of [-38,-36.5,-33.5,-32]){
  box(x,3.36,44.6,.02,.63,.02,frame)
  pole(x,2.98,44.6,.32,.14,brass)
  pole(x,2.9,44.6,.303,.039,open?warm:0x82624a,open?1:0)
 }
 // Bakehouse. Charred bricks, hot oven mouth and a slate price board.
 box(-37.69,1.24,48.28,2.24,2.48,1.37,0x996650,0,brick)
 box(-37.69,1.41,47.56,1.71,.67,.12,frame)
 box(-37.69,1.23,47.48,1.5,.23,.045,open?0xe88a39:0x3d332d,open?1:0)
 box(-37.69,1.09,47.44,2.28,.12,.5,steel)
 box(-34.1,2.2,48.84,4.32,.94,.1,0x263731)
 for(let j=0;j<7;j++){
  box(-34.8,2.51-.105*j,48.78,1.3+.3*(j%3),.028,.02,0xd1cbb8)
  box(-32.45,2.51-.105*j,48.78,.37,.028,.02,0xd1cbb8)
 }
 box(-35,.54,46.38,6.1,1.08,.78,ink)
 box(-35,1.08,46.38,6.23,.1,.91,pale)
 block(-35,46.38,3.1,.43)
 if(open){
  for(const x of [-37.2,-35,-32.8])box(x,1.18,46.38,1.6,.09,.63,cedar)
  for(let j=0;j<3;j++)for(let k=0;k<4;k++){
   let x=-37.72+j*2.2+.354*k,z=46.38
   // Scored loaves
   box(x,1.29,z,.285,.145,.49,[0x955126,0xc57834,0xb56530][j],9)
   box(x,1.366,z,.19,.04,.423,0xe49b48,9)
   for(let m=-1;m<=1;m++)box(x,1.39,z+m*.113,.138,.012,.027,0xf5ce91,9)
  }
  box(-35,2.702,41.29,5.2,.045,.071,warm,1)
 }else{
  box(-35,1.74,41.88,7.85,2.16,.074,0x454c48)
  for(let j=0;j<15;j++)box(-35,.69+.14*j,41.84,7.94,.026,.04,frame)
  box(-35,.35,41.88,2,.7,.1,ink)
  block(-35,42,1.06,.1)
 }
 end()

 if(full){
  // Four floors, four homes per landing. Their footprint reaches the terrace.
  box(-27,1.89,45.5,7.98,3.78,7.1,brickwork[id],0,brick)
  block(-27,45.5,4.01,3.56)
  box(-31,9.92,45.5,16.24,12,7.2,pale,0,concrete)
  for(const side of [-1,1])facade(-31,45.5+side*3.64,side===1?0:Math.PI,()=>{
   for(let row=0;row<4;row++){
    const y=5.55+row*2.99
    box(0,y-1.45,.035,16.41,.16,.23,frame)
    for(let j=0;j<4;j++){
     const x=j*4-6
     box(x,y,.03,3.54,2.41,.13,ink)
     wall(x,y,.11,3.4,2.28,white,2,win[1],.25,.125,j*.25,(row+id)%8/8)
     if((j+row)%2)continue
     box(x,y-1.28,.48,3.62,.19,.97,0xc9beaf)
     box(x,y-.31,.93,3.6,.063,.073,frame)
     for(let k=-2;k<=2;k++)box(x+.85*k,y-.79,.93,.045,.95,.06,frame)
    }
   }
  })
  for(let k of [-1,1])facade(-31+k*8.14,45.5,Math.PI*.5*k,()=>{
   wall(0,10,.05,4.62,10.55,white,2,win[0],.25,.5,.25,.125)
  })
  box(-31,16.02,45.5,16.59,.34,7.52,ink)
  box(-33,16.63,46,3.1,.99,2,steel)
 }else{
  box(-35,4.08,45.5,8.39,.24,7.48,ink)
  box(-37.73,4.76,48.21,.91,1.59,.92,0xae734c,0,brick)
  box(-37.73,5.56,48.21,1.08,.1,1.07,steel)
 }
 end()
}

// Commuters passing the bakery before 06:00. A sustained change in service
// matters more than a single train. The shop opens early above 14 passers.
const rendered=new WeakMap()
function trade(a){
 const early=a.rail&&a.life.early&&(a.life.bread||0)>=14
 const hour=early?5:7
 return {hour,open:a.minute>=hour*60&&a.minute<1080}
}

export function bakeryTick(a){
 const {life,stage,rail,estates,transit,dt}=a
 let target=rail&&life.early?18+stage*3+estates*2+transit*6:0
 let last=Number.isFinite(life.bread)?Math.max(0,Math.min(60,life.bread)):0
 life.bread=last+(target-last)*(1-Math.exp(-dt/12))
 const {open,hour}=trade(a),key=hour+(open?1:0)
 if(rendered.has(life)&&rendered.get(life)!==key){
  rendered.set(life,key)
  a.dirty=true
 }
}

export function bakeryActors(a){
 const {t,minute,stage,wet,walk,sit,life}=a
 const {hour,open}=trade(a)
 if(!open)return
 const breakfast=minute<hour*60+150
 const noon=minute>=690&&minute<825
 // The baker behind the counter. Those who walk to the station queue for
 // coffee, then leave via the western half of the doorway.
 walk(14,-35.13+.73*Math.sin(.8*t),47.42,Math.PI,false)
 if(breakfast||noon||stage>0)walk(3,-34.46,45.39,0,false)
 if(breakfast||noon)walk(11,-35.19,44.63,.14,false)
 if(breakfast&&hour===5)walk(6,-35.23,43.73,0,false)
 if(breakfast||noon||stage>=2){
  const phase=(t*1.19)%15.6,leaving=phase>7.8
  walk(20,leaving?-35.46:-34.54,35.1+(leaving?15.6-phase:phase),leaving?Math.PI:0)
 }
 if(!noon)return
 if(wet>.32){
  walk(21,-32.61,41.25,Math.PI,false)
  return
 }
 // Sun ray in both renderers advances .35 m south per vertical metre.
 // The four new storeys shade the stairs but leave the east ledge in sun.
 if(stage<3){
  sit(12,-28.62,38.32,Math.PI,.51)
  sit(8,-27.81,38.32,Math.PI-.22,.51)
  sit(9,-24.58,38.32,Math.PI+.27,.51)
 }
 sit(1,-21.13,40.6,Math.PI/2,.52)
 if(life.sunseat){
  sit(10,-21.43,44.15,Math.PI/2,.49)
  sit(5,-21.43,44.89,Math.PI/2,.49)
  sit(2,-21.43,47.54,Math.PI/2,.49)
 }
}

export function bakeryInfo(a){
 const {open,hour}=trade(a)
 const dawn=!a.rail?'The baker starts at 07:00.':!a.life.early?'An earlier first train could bring dawn trade.':hour===5?'Commuters keep the 05:00 opening.':'The baker is counting early commuters.'
 const lunch=a.life.sunseat?'East benches catch the midday sun.':a.stage>=3?'The new flats shade the lunch steps.':'Neighbors sit on the steps at noon on dry days.'
 return 'Bakery '+(open?'open':'closed')+' · 0'+hour+':00–18:00. '+dawn+' '+lunch
}

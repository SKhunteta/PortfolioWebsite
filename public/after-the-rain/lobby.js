// Three overlapping notices. Neighbours replace one slip every two days.
const slips=[
 ['Lost a green scarf?', 'I left it on the hook.', '— Jo, upstairs'],
 ['Free spider plants!', 'Take a little one.', 'Pots can go too.'],
 ['Away for a week?', 'I can water your plants.', 'Knock twice at 3B.'],
 ['Found a mitten', 'Yellow, tiny, left hand.', 'By the mailboxes.'],
 ['Too much basil!', 'Help yourself before', 'the cat does. — Mae'],
 ['Borrow my trolley', 'for the grocery run.', 'Just bring it back!']
]
export function lobbyNotes(town,index,day){
 const start=town*7+Math.max(0,index)*5+Math.floor(day/2)
 return [0,1,2].map(i=>slips[(start+i)%slips.length])
}
export function paintHandwriting(c,str){
 c.font='italic bold 43px "Segoe Print", "Comic Sans MS", cursive'
 c.textBaseline='middle'
 const letters=[...str],widths=letters.map(ch=>c.measureText(ch).width+1)
 const width=widths.reduce((a,b)=>a+b,0)
 c.save()
 c.translate(256,32)
 c.scale(Math.min(1,474/width),1)
 let x=-width/2
 letters.forEach((ch,i)=>{
  c.save()
  c.translate(x,1.7*Math.sin(i*.84))
  c.rotate(.045*Math.cos(i*4))
  c.fillText(ch,0,0)
  c.restore()
  x+=widths[i]
 })
 c.restore()
}

// Like a covered garage, the ground floor has an enclosed view of its own.
export function lobbyRoom(notes){
 const step=(p,dx,dz)=>{
  p.x=Math.max(-2.27,Math.min(2.27,p.x+dx))
  p.z=Math.max(-1.37,Math.min(1.85,p.z+dz))
 }
 function draw({box,ball,pole,sign,wood,end}){
  const teal=0x245452,oak=0x9d623d,brass=0xf0bd66
  const B=(x,y,z,w,h,d,color,texture=0)=>box(x,y,z,w,h,d,color,9,texture)
  B(0,-.08,0,5.6,.16,4.8,0xd3ad84,wood)
  B(0,3,0,5.6,.16,4.8,0xffedce)
  B(0,2.88,-1.06,2.25,.09,.24,0xffebb7)
  for(const k of [-1,1]){
   B(2.75*k,1.5,0,.13,3,4.8,0xebe3ca)
   B(0,1.5,2.34*k,5.6,3,.12,0xe6d6b9)
   B(0,.49,2.26*k,5.6,.98,.09,teal)
   B(2.67*k,.49,0,.09,.98,4.8,teal)
   B(0,1,2.23*k,5.6,.07,.14,oak)
   B(2.63*k,1,0,.13,.07,4.8,oak)
   B(.49*k,1.18,2.16,.94,2.36,.12,oak)
   B(.49*k,1.63,2.08,.72,1.12,.06,0x32464b)
   B(.16*k,1,2.04,.04,.46,.06,brass)
  }
  B(0,1.63,-2.18,2.96,1.19,.16,oak,wood)
  B(0,1.63,-2.085,2.82,1.06,.05,0xb78659)
  sign(0,2.39,-2.18,1.83,.21,'N E I G H B O U R S','#215452','#fff0be')
  notes.forEach((lines,i)=>{
   const x=(i-1)*.91,y=[1.68,1.55,1.64][i],paper=['#ebcf81','#a7d4c7','#ecae95'][i]
   B(x,y,-2.05,.84,.64,.036,parseInt(paper.slice(1),16))
   lines.forEach((s,j)=>sign(x,y+.136-j*.145,-2.025,.825,.112,s,paper,'#152736','hand'))
   ball(x+.03,y+.264,-2.01,.06,.06,.06,[0xb22e30,0x194f72,0xb4402d][i],9)
  })
  for(let i=0;i<8;i++){
   const x=-2.31+i%2*.44,y=1.16+Math.floor(i/2)*.24
   B(x,y,-2.13,.42,.22,.22,0x344b50)
   B(x,y+.04,-2,.27,.025,.04,brass)
   B(x-.07,y-.036,-2,.085,.037,.027,0xeee7cd)
  }
  B(0,.72,-1.98,3.59,.09,.52,oak,wood)
  for(const x of [-1.56,1.56]){
   B(x,.35,-1.98,.11,.71,.39,oak)
   pole(x,.87,-1.97,.24,.21,0xbe603e,9)
   for(let k=-2;k<=2;k++)ball(x+.048*k,1.04,-1.97,.069,.28,.093,0x44835a,9,-k*.42)
  }
  B(0,.016,1.65,2,.025,.91,0x905c41)
  return end()
 }
 return {y:0,enclosed:true,step,draw,notes}
}

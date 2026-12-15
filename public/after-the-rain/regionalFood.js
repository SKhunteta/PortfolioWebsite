// Stable cuisine IDs share one catalogue with shop signs, groceries and homes.
// Each walk points to a public landmark, independent of player-owned leases.
export const regionalFood=[
 {
  id:'soundcoffee',name:'Sound Coffee Company',type:'Coffee & breakfast',walk:'green',
  format:'cafe',start:5,end:19,input:'provisions',color:'#19544c',
  menu:'First Boat drip coffee, oat cortado, Longwater sourdough toast',
  product:'First Boat beans',pack:'bag',
  story:'The first cart on Ferry Green punched a hole in your ticket for each refill. Every branch still takes an old ten-punch ticket. The hole in the green bag is the same size.'
 },
 {
  id:'alderton',name:'Alderton Teriyaki',type:'Sound-style teriyaki',walk:'eastbank',
  format:'fast',start:10,end:23,input:'produce',color:'#873a27',
  menu:'Charred tofu or chicken, two scoops of rice, cabbage and apple-ginger glaze',
  product:'Apple-ginger glaze',pack:'bottle',
  story:'A Seattle cook took over a lunch window in the Eastbank rail yards. When a crate of bruised Foxglove apples came off the train, she grated them into the sauce. Ask for “yard style” and the rice gets a turn on the grill.'
 },
 {
  id:'rainshadow',name:'Rainshadow Cider',type:'Orchard tasting room',taproom:true,walk:'cream',
  format:'table',start:11,end:21,input:'produce',color:'#5a602b',
  menu:'Dry Wild Pear cider, fresh apple juice, cheddar toast with pear chutney',
  product:'Wild Pear cider',pack:'bottle',
  story:'One row of pear trees survived when the Pell family replanted the upper orchard in apples. At the Foxglove press, the pears go into the last barrel. Look for a star cut into the cork.'
 },
 {
  id:'glacier',name:'Glacier Creamery',type:'Ice cream & floats',walk:'iceprint',
  format:'counter',start:11,end:21,input:'provisions',color:'#265477',
  menu:'Blue ice huckleberry ripple, toasted milk waffle cones, blackberry oat sorbet',
  product:'Blue ice ripple',pack:'tub',
  story:'The Stillwater lodge sold its first cones through the ski rental window. Every spring the staff photograph a cone against the glacier from the same brass nail. In the early prints the two peaks line up.'
 },
 {
  id:'ellis',name:'Ellis Drive-In',type:'Drive-in burgers',walk:'wings',
  format:'fast',start:0,end:24,input:'provisions',color:'#98332d',
  menu:'Dock double or mushroom burger, crinkle fries, Glacier Creamery malt',
  product:'Dock fry sauce',pack:'jar',
  story:'When the flight kitchen closed at dusk, the Port Ellis night crew kept the drive-in going. The order slips still have a box for a tail number. Walk-ups write “feet.”'
 },
 {
  id:'longwater',name:'Longwater Sourdough',type:'Bread & soup counter',walk:'lift',
  format:'cafe',start:5,end:15,input:'provisions',color:'#704322',
  menu:'Deck loaf, smoked tomato soup, sourdough griddle cakes with berry jam',
  product:'Deck loaf',pack:'loaf',
  story:'The bakery traces its starter to a Last Chance boardinghouse. Bellhaven crews took jars north in their sea bags. After a winter power cut, three boats brought the starter home on the same tide.'
 },
 {
  id:'narrows',name:'Narrows Brewing',type:'Independent taproom',taproom:true,walk:'light',
  format:'night',start:16,end:1,input:'produce',color:'#443258',
  menu:'Fog Bell hazy IPA, spruce-tip soda, pretzels with cider mustard',
  product:'Fog Bell hazy IPA',pack:'can',
  story:'The founders of this Spruce Narrows brewery still take the last ferry to deliver the island kegs themselves. The short and long bars on a Fog Bell can match the flashes at Spruce Point.'
 }
]
export const foodById=Object.fromEntries(regionalFood.map(item=>[item.id,item]))
export const foodByWalk=Object.fromEntries(regionalFood.map(item=>[item.walk,item]))

// Local metres above a counter. Keep one reusable label per product.
export function packagedFood(item,x,y,z,{box,sign}){
 const ink=parseInt(item.color.slice(1),16),paper=0xffebc2
 const block=(h,w,height,depth,color)=>box(x,y+h,z,w,height,depth,color,9)
 const sizes={loaf:[.36,.17,.19],bag:[.21,.29,.13],bottle:[.115,.23,.11],
  jar:[.155,.16,.145],tub:[.22,.16,.2],can:[.12,.23,.12]}
 const [w,h,d]=sizes[item.pack]
 block(h/2,w,h,d,item.pack==='loaf'?0xc68742:ink)
 if(item.pack==='bottle'){
  block(h+.045,.057,.09,.055,ink)
  block(h+.092,.066,.02,.066,0xecb550)
 }else if(item.pack==='bag'||item.pack==='loaf'){
  block(h+.014,w*.87,.028,d*.66,0xd6a366)
  block(h+.037,w*.73,.018,d*.35,paper)
 }else block(h+.012,w+.012,.024,d+.012,paper)
 block(h*.52,w+.004,h*.44,d+.004,paper)
 sign?.(x,y+h*.52,z+d/2+.003,w,Math.min(h*.35,w*.28),item.name,item.color,'#fff1cb',true)
}

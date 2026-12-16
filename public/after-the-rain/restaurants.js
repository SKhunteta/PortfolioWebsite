import {regionalFood} from './regionalFood.js'
// Stable menu keys live on leases. All kitchens share the existing restaurant
// sector, its finite pool of customers, hiring rules and cruise trade.
const formats={
 fast:[36,6,16,'#8a3425'],
 counter:[48,7,18,'#23575c'],
 cafe:[56,9,22,'#61426a'],
 kitchen:[74,12,28,'#79412e'],
 table:[86,16,32,'#304b65'],
 night:[92,14,30,'#612d4d'],
 diner:[108,16,36,'#873633']
}
const groups=[
 ['Fast food',[
  ['drive','24/7 fast food · burgers','Beacon Burger','fast',0,24,'provisions','Double cheeseburger, crinkle fries, vanilla shake'],
  ['chicken','Fried chicken','Crispy Skiff','fast',10,23,'provisions','Chicken tenders, biscuit, honey mustard'],
  ['slice','Pizza by the slice','Slice Signal','fast',11,2,'provisions','Pepperoni slice, garlic knots, fountain soda'],
  ['burrito','Burrito bar','Roll Call','fast',8,23,'produce','Bean burrito, fajita bowl, chips and salsa'],
  ['falafel','Falafel wraps','Pocket Rocket','fast',10,1,'produce','Falafel pita, pickled turnips, tahini fries'],
  ['vegburger','Vegan burgers','Green Buoy','fast',10,23,'produce','Lentil burger, onion rings, chocolate oat shake'],
  ['vadapav','Mumbai fast food','Pav Express','fast',7,22,'produce','Vada pav, masala fries, cutting chai'],
  ['teriyaki','Seattle teriyaki','Boxcar Teriyaki','fast',10,22,'provisions','Chicken or tofu teriyaki, rice, cabbage salad'],
  ['fish','Fish & chips','Fry Dock','fast',11,21,'catch','Battered cod, thick-cut chips, mushy peas'],
  ['dog','Hot dogs','Platform Dogs','fast',11,2,'provisions','Seattle dog, veggie dog, kettle chips'],
  ['wok','Chinese takeout','Lucky Wok','fast',11,23,'provisions','Orange chicken, broccoli tofu, chow mein'],
  ['fries','Poutine','Gravy Boat','fast',11,3,'provisions','Classic poutine, mushroom gravy fries, root beer']
 ]],
 ['South Asia',[
  ['indian','Indian · North Indian','Saffron Quay','table',11,22,'produce','Paneer tikka, dal makhani, garlic naan'],
  ['dosa','South Indian dosa house','Filter & Fold','cafe',7,21,'produce','Masala dosa, idli with sambar, filter coffee'],
  ['chaat','Indian street food','Chaat Stop','counter',11,23,'produce','Pani puri, aloo tikki, bhel puri'],
  ['gujarati','Gujarati thali','The Brass Thali','kitchen',11,21,'produce','Undhiyu, kadhi, rotli and shrikhand'],
  ['nepali','Nepali momo shop','Cloudline Momos','counter',11,22,'produce','Vegetable momos, tomato achar, thukpa'],
  ['pakistani','Pakistani grill','Ember House','table',12,23,'provisions','Seekh kebab, chana masala, fresh naan'],
  ['lankan','Sri Lankan hoppers','Coconut & Lime','kitchen',8,21,'produce','Egg hoppers, pol sambol, dhal curry']
 ]],
 ['East & Southeast Asia',[
  ['thai','Thai','Lime Leaf','kitchen',11,22,'produce','Pad see ew, green curry, mango sticky rice'],
  ['chinese','Chinese · Sichuan','Red Lantern','table',11,23,'provisions','Mapo tofu, dry-fried green beans, dan dan noodles'],
  ['dimsum','Cantonese dim sum','Bamboo Basket','table',8,16,'catch','Har gow, turnip cake, custard buns'],
  ['ramen','Japanese ramen','Last Train Ramen','night',17,3,'provisions','Miso ramen, mushroom gyoza, sesame greens'],
  ['sushi','Japanese sushi','Tide Line Sushi','table',11,22,'catch','Salmon nigiri, inari, cucumber maki'],
  ['korean','Korean BBQ','Seoul Ember','table',12,23,'provisions','Bulgogi, grilled mushrooms, kimchi pancakes'],
  ['viet','Vietnamese pho','Morning Broth','cafe',6,20,'provisions','Pho, tofu banh mi, iced coffee'],
  ['filipino','Filipino','Calamansi Club','kitchen',10,22,'provisions','Chicken adobo, pancit, halo-halo'],
  ['malay','Malaysian kopitiam','Kaya Corner','cafe',6,16,'provisions','Kaya toast, nasi lemak, kopi'],
  ['indo','Indonesian','Sambal Pier','kitchen',11,21,'produce','Gado-gado, tempeh satay, nasi goreng']
 ]],
 ['Africa & West Asia',[
  ['ethiopian','Ethiopian','Blue Nile Table','table',11,22,'produce','Injera with misir wot, shiro and gomen'],
  ['somali','Somali','Cardamom Coast','kitchen',7,21,'provisions','Canjeero, suqaar, spiced shaah'],
  ['nigerian','Nigerian','Pepper & Palm','kitchen',12,22,'provisions','Jollof rice, fried plantain, moi moi'],
  ['moroccan','Moroccan','Preserved Lemon','table',12,22,'produce','Vegetable tagine, couscous, mint tea'],
  ['lebanese','Lebanese mezze','The Olive Grove','kitchen',10,22,'produce','Falafel, hummus, fattoush and warm pita'],
  ['persian','Persian','Rosewater','table',12,22,'provisions','Tahdig, ghormeh sabzi, saffron ice cream'],
  ['turkish','Turkish pide','The Stone Oven','night',11,2,'provisions','Spinach pide, lentil soup, baklava']
 ]],
 ['The Americas',[
  ['mexican','Mexican taquería','Luna Tacos','night',11,3,'produce','Mushroom tacos, elote, agua de jamaica'],
  ['salvadoran','Salvadoran pupusería','Comal de Oro','counter',8,20,'produce','Bean pupusas, curtido, tomato salsa'],
  ['peruvian','Peruvian','Costa Brava','table',12,22,'catch','Ceviche, causa, chicha morada'],
  ['brazilian','Brazilian','Café Maré','cafe',7,19,'provisions','Pão de queijo, feijoada, brigadeiro'],
  ['jamaican','Jamaican','Pimento Wharf','kitchen',11,22,'provisions','Jerk chicken, rice and peas, festival'],
  ['trini','Trinidadian doubles','Tamarind Road','counter',6,15,'produce','Doubles, aloo pie, sorrel drink'],
  ['cajun','Cajun','Bayou Kitchen','table',11,22,'catch','Crawfish étouffée, shrimp gumbo, dirty rice'],
  ['soul','Southern soul food','Sunday Table','kitchen',10,21,'provisions','Cornbread, collard greens, mac and cheese']
 ]],
 ['Europe & the Mediterranean',[
  ['pizza','Neapolitan pizza','Brick & Basil','kitchen',11,23,'produce','Margherita, marinara, lemon granita'],
  ['pasta','Italian trattoria','Riva','table',17,23,'provisions','Squash ravioli, mushroom risotto, tiramisu'],
  ['greek','Greek taverna','The Fig Tree','table',11,22,'produce','Spanakopita, gigantes, lemon potatoes'],
  ['spanish','Spanish tapas','Sal y Mar','night',16,1,'catch','Patatas bravas, garlic shrimp, tortilla española'],
  ['french','French crêperie','Petite Pluie','cafe',7,18,'provisions','Buckwheat galettes, pear crêpes, cider'],
  ['polish','Polish pierogi','Dill & Dough','counter',10,20,'produce','Potato pierogi, red barszcz, apple cake'],
  ['georgian','Georgian','Walnut House','table',12,22,'provisions','Khachapuri, mushroom khinkali, lobio']
 ]],
 ['All night & around the Sound',[
  ['diner','24/7 diner','Night Owl Diner','diner',0,24,'provisions','Blueberry pancakes, hash browns, bottomless coffee'],
  ['rail','24/7 vegetarian diner','Third Shift','diner',0,24,'produce','Tofu scramble, black bean melts, cherry pie'],
  ['bagel','Bagel & breakfast counter','First Ferry','counter',5,14,'provisions','Everything bagels, smoked salmon, potato latkes'],
  ['vegan','Vegan comfort food','Fern & Fir','kitchen',9,21,'produce','Oyster mushroom sandwiches, slaw, oat shakes'],
  ['salmon','Sound salmon grill','Cedar Smoke','table',11,21,'catch','Cedar-plank salmon, wild rice, berry crumble'],
  ['hawaii','Hawaiian plate lunch','Island Lunch','counter',10,18,'catch','Ahi poke, rice, macaroni salad'],
  ['burgers','Burger & shake shop','Switchback','night',11,1,'provisions','Smash burgers, shoestring fries, malt shakes'],
  ['tea','Taiwanese bubble tea','Pearl Drop','counter',10,22,'provisions','Brown sugar milk tea, taro tea, pineapple cakes'],
  ['ice','Ice cream parlor','Fog & Frost','counter',12,22,'provisions','Huckleberry swirl, salted caramel, lemon sorbet']
 ]]
]
export const regionalGroup='Food of the Sound'
const menus=groups.flatMap(([group,items])=>items.map(([id,type,name,format,start,end,input,menu])=>
 ({group,id,type,name,format,start,end,input,menu})))
export const restaurants=menus.concat(regionalFood.map(r=>({...r,group:regionalGroup}))).map(r=>{
 const {format,start,end}=r
 const [grant,jobs,min,color]=formats[format]
 const hour=h=>String(h).padStart(2,'0')+':00'
 const hours=end===24?'Open 24/7':hour(start)+'–'+hour(end)
 return {color,...r,grant,jobs,min,hours}
})
const byId=new Map(restaurants.map(r=>[r.id,r]))
export const restaurant=id=>byId.get(id)
export const menuFor=b=>b?.k===2?restaurant(b.cuisine):undefined
export const menusAt=p=>p.tenants?.filter(b=>!b?.opening&&menuFor(b)).map(menuFor)||[]

// A shared hall stays lively until its last kitchen closes.
export function service(r,minute){
 const h=minute/60
 if(r.start<r.end?h<r.start||h>=r.end:h<r.start&&h>=r.end)return 0
 return h>=7&&h<9||h>=12&&h<14||h>=18&&h<21||r.start>r.end&&h<1?2:1
}

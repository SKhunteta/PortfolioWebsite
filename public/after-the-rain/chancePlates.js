// Glass negatives rendered as scalable albumen prints. Old and modern views
// share a vanishing point so the surviving landmarks stay in register.
const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function miner(x,y,s,i){
 const coat=['#614e39','#332c24','#786045','#463829'][i%4]
 return `<g transform="translate(${x} ${y}) scale(${s})">
 <ellipse rx="43" ry="7" fill="#352e27" opacity=".57"/>
 <path d="M-23-85H22L25-5H8L0-60L-8-5H-25Z" fill="#36312b"/>
 <path d="M-23-12L-36 0H-9V-13M10-13V0H36L23-12" fill="#241e18"/>
 <path d="M-10-154L-34-139L-41-86L-30-84L-22-124L-26-65L24-65L22-124L30-84L42-86L35-139L10-154" fill="${coat}" stroke="#29231d" stroke-width="2"/>
 <path d="M-12-151L0-123L13-151M-20-105H-6" fill="#d4bd95" stroke="#d0b88c" stroke-width="2"/>
 <path d="M-15-145L-4-82H4L16-145M-21-75H21" fill="none" stroke="#ab946e" stroke-width="4"/>
 <ellipse cy="-163" rx="15" ry="19" fill="${i%3?'#b7926a':'#896647'}"/>
 <path d="M-15-165Q0-141 15-165L12-146L0-139L-11-146" fill="${i%2?'#463527':'#887257'}"/>
 <path d="M-6-163h3m8 0h3" stroke="#271f17" stroke-width="3"/>
 <path d="M-28-172H28L13-177L10-191H-12L-17-176Z" fill="#382f25"/>
 <circle cy="-183" r="5" fill="#e7d2b0"/></g>`
}
function street(now,hotel){
 return row(10,i=>{
  const k=4-Math.floor(i/2),dir=i%2?-1:1
  if(now&&[2,5,7].includes(i))return ''
  const label=(hotel?['NORTH STAR','LAUNDRY','BAKERY','BARBER','BANK']:['GAZETTE','TOWN HALL','PLATES','COURT','ASSAY'])[k]
  return `<g transform="translate(${360+dir*(50+k*64)} ${207+17*k}) scale(${.31+k*.24}) rotate(${now?k-2:0})">
  <path d="M-88 0V-159H80V0" fill="${now?'#6e6050':i%2?'#8c7656':'#b19a77'}" stroke="#362b20" stroke-width="3"/>
  <path d="M-90-158H83M-90-120H83M-90 0H85" stroke="#352918" stroke-width="7"/>
  <text text-anchor="middle" fill="#f9e9c3" y="-131" font-family="Georgia" font-size="18" font-weight="bold">${label}</text>
  ${row(3,j=>`<path d="M${-70+j*53}-25v-74h33v74Z" fill="${now?'#27241f':'#584839'}" stroke="#cfb68b" stroke-width="3"/>`)}
  ${now?'<path d="M-77-28L71-95M24-104L67-26" stroke="#93724d" stroke-width="12"/>':''}</g>`
 })+(now?'':row(9,j=>miner(256+28*j,281-(j%3)*28,.36+(j%3)*.07,j)))
}
export function plate(i,now=false){
 const title=['No. 2 • Change of shift','Broadway • North Star','Civic Square • East side'][i]
 const gantry='<path d="M225 256L260 78H452L498 256M247 110L473 210M463 110L232 210M230 119H478" fill="none" stroke="#413124" stroke-width="13"/><path d="M235 93V28H475V93" fill="#594734"/><path d="M220 35H487" stroke="#2e291e" stroke-width="14"/><text x="353" y="72" font-size="29" font-family="Georgia" text-anchor="middle" fill="#ebd6b4">No. 2</text>'
 const pip='<g transform="translate(362 268)"><ellipse cy="24" rx="26" ry="5" fill="#584431"/><path d="M0-21V-48" stroke="#f5e6c1" stroke-width="4"/><circle cy="-47" r="5" fill="#cfac65"/><circle r="28" fill="#f3e1b9"/><rect x="-32" y="-5" width="64" height="11" rx="5" fill="#8e5234"/><rect x="-22" y="-15" width="44" height="31" rx="13" fill="#211f1b"/><path d="M-7-6V6M7-6V6" stroke="#fff7ca" stroke-width="4"/></g>'
 return `<figure class="lcplate"><svg role="img" aria-label="${title} ${now?'today':i?'in 1901':'with a Pip among the miners in 1901'}" viewBox="0 0 720 360">
 <defs><radialGradient id="glass"><stop offset=".48" stop-color="#fff1bf" stop-opacity=".01"/><stop offset="1" stop-color="#251605" stop-opacity=".65"/></radialGradient><filter id="dust"><feTurbulence type="fractalNoise" baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter></defs>
 <path fill="#ddcfab" d="M0 0H720V360H0Z"/><path fill="#94886c" d="M0 0L110 72L161 53L220 148L300 83L413 113L553 38L590 66L720 0V254H0Z"/>
 ${row(125,j=>`<path fill="${j%2?'#5c523b':'#4a4839'}" d="M${j*6-10} 226l20 -${75+43*Math.sin(j*17)+85*Math.abs(1-j/60)} 20 ${75+43*Math.sin(j*17)+85*Math.abs(1-j/60)}"/>`)}
 <path d="M0 207H720V360H0Z" fill="#b3976c"/>
 ${i?street(now,i===1):gantry+(now?'<path d="M315 359L341 221M444 359L399 221" stroke="#433b2d" stroke-width="6"/>':row(8,j=>miner(64+84*j,305-18*Math.sin(j),.94+.07*Math.cos(j),j))+pip)}
 <rect width="720" height="360" filter="url(#dust)" opacity=".27"/><rect width="720" height="360" fill="url(#glass)"/>
 ${row(37,j=>`<path d="M${(j*113)%720} ${(j*53)%360}l1 ${5+j%23}" stroke="#fff8d6" opacity=".32"/>`)}</svg>
 <figcaption>${title} · ${now?'Present-day sketch':'R. Pike, 1901 • Plate '+(i+1)}</figcaption></figure>`
}

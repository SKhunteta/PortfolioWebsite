// The cabinet advances one beat per move, so the same controls work on a
// keyboard, touch screen or switch. Cracked tunnels cave in after crossing.
export const levels=[
 ['Last Chance',['###########','#S..#.....#','###.#.###.#','#...#.#...#','#.###.#.###','#.....#..E#','###########']],
 ['Freight drift',['###########','#S..#....E#','#.#.#.###.#','#.#...#.M.#','#.#####.#.#','#M..!..!..#','###########']],
 ['Bell Creek',['###########','#S..!..#.E#','###.##.#.##','#M..#..!..#','#.#.#.###.#','#.!...#M..#','###########']],
 ['Shaft No. 2',['###########','#S.!..#M.E#','#.#.#.#.#.#','#M#.#.!.#M#','###.#.#.#.#','#...M.#.!.#','###########']]
]
// Eight helmets across the three drifts. The cereal maze is a separate game.
const crews=levels.map(([,rows])=>rows.join('').split('M').length-1)
export const crewTotal=crews.slice(1).reduce((sum,n)=>sum+n,0)
export const rescued=g=>g.i?crews.slice(1,g.i+1).reduce((sum,n)=>sum+n,0)-g.left:0
export function start(i){
 const [title,rows]=levels[i],cells=rows.join('').split('')
 const total=crews[i]
 return {i,title,cells,pos:cells.indexOf('S'),moves:0,total,left:total,won:false}
}
export const directions={ArrowLeft:-1,ArrowRight:1,ArrowUp:-11,ArrowDown:11}
export function step(g,key){
 if(g.won||!Object.hasOwn(directions,key))return false
 const next=g.pos+directions[key],c=g.cells[next]
 if(!c||c==='#'||c==='X'||(c==='E'&&g.left))return false
 if(g.cells[g.pos]==='!')g.cells[g.pos]='X'
 if(c==='M'){g.left--;g.cells[next]='+'}
 g.pos=next
 g.moves++
 g.won=c==='E'
 return true
}
// A flood fill misses cutoffs where two miners need the same one-use tunnel.
// The cabinet only needs this check on entering or leaving a cracked square.
export function canFinish(g){
 const queue=[g],seen=new Set()
 for(const board of queue){
  if(board.won)return true
  const key=board.pos+':'+board.cells.join('')
  if(seen.has(key))continue
  seen.add(key)
  for(const arrow of Object.keys(directions)){
   const next={...board,cells:board.cells.slice()}
   if(step(next,arrow))queue.push(next)
  }
 }
 return false
}
export function screen(g){
 let tiles=''
 for(let i=0;i<g.cells.length;i++){
  const x=i%11*24,y=Math.floor(i/11)*24,c=g.cells[i]
  const tile=c==='#'?'<path fill="#85574f" d="M0 0H23V23H0Z"/><path fill="#bf8861" d="M0 0H23V3H0ZM3 9H13V12H3Z"/>':
   c==='X'?'<path fill="#503b38" d="M0 0H24V24H0Z"/><path fill="#ac7660" d="M1 22L3 14L8 11L13 16L12 22ZM11 10L14 3L20 5L23 13L16 14ZM15 22L17 16H22L23 22Z"/>':
   c==='!'?'<path fill="#663c2b" d="M0 0H24V24H0Z"/><path stroke="#ffb057" stroke-width="3" fill="none" d="M14 0L8 10H15L8 24M0 3V21M23 3V21"/>':
   c==='+'?'<path stroke="#73d7bc" stroke-width="3" fill="none" d="M5 13L10 18L19 7"/>':
   c==='E'&&g.left?'<path fill="#e48a68" d="M1 23V1H22V23H17V6H6V23ZM3 11H20V16H3Z"/><path fill="#ffe9b4" d="M9 9H15V18H9Z"/>':
   c==='E'?'<path fill="#6eeac3" d="M1 23V1H22V23H17V6H6V23ZM10 13V9L16 15L10 21V17H2V13Z"/>':
   c==='M'?'<path fill="#e79365" d="M6 5H18V14H6ZM8 14H16V21H8Z"/><path fill="#f9da50" d="M6 2H18V6H21V9H3V6H6Z"/>':''
  tiles+='<g transform="translate('+x+' '+y+')">'+tile+(i===g.pos?'<path fill="#ffbe45" d="M11 0H13V5H20V8H23V18H20V21H4V18H1V8H4V5H11Z"/><path fill="#132935" d="M5 8H19V18H5Z"/><path stroke="#fff2c7" stroke-width="3" d="M9 11V15M15 11V15"/>':'')+'</g>'
 }
 return '<svg role="img" aria-label="'+g.title+' maze" viewBox="0 0 264 168" shape-rendering="crispEdges">'+tiles+'</svg>'
}

import {picture} from './bookPip.js'
// Small two-colour woodcuts for the pocket editions. The ink follows the binding.
const cuts=[
 'M9 38h82M14 28h72v6H14zm0-10h72v6H14zm5 21v13m62-13v13M26 7l-4 6M50 4l-5 9M77 7l-3 6',
 'M51 21C22-8 12 40 39 51L51 48 61 51C89 35 78 6 51 21ZM51 21Q50 9 40 5M51 15Q52 1 69 5Q65 15 51 15',
 'M6 31h87L79 44H18ZM17 31V19H80V31M25 18V11H65V18M38 11V5H51V11M6 50h39m6 0h30',
 'M3 47L40 9L53 22L64 14L97 47ZM30 19L39 26L44 21L50 26L53 22M12 8V51H85V8M50 28V50',
 'M48 8a22 22 0 1 0 1 0M48 15V31L62 38M31 6L25 11M66 6L72 11',
 'M50 3L22 40H78ZM50 11V54M32 14L9 45H37M20 45V52M68 14L91 45H63M80 45V52M45 32H47M53 32H55',
 'M12 10H88V48H12ZM12 10L50 36L88 10M12 48L37 29M88 48L63 29',
 'M6 35L24 9L48 28L62 6L94 35ZM24 9L30 34L38 24M62 6L61 34L78 21M11 41H88M22 48H61',
 'M6 9L40 17L6 24M41 24V14L50 7L59 14V24ZM43 24L37 49H63L57 24M25 50H83M40 15H60M50 30V34',
 'M12 27Q43-3 73 27L90 13V41L73 27Q43 57 12 27ZM27 24H29M39 14Q47 26 39 39',
 'M50 3Q15 48 50 50Q85 48 50 3ZM48 24L39 38H49L46 45L61 30H51L54 24',
 'M9 51V41H24V32H39V23H54V14H69V5H84V51ZM18 29L54 6M70 33H76M70 41H76',
 'M22 14C22 2 78 2 78 14S22 26 22 14V42C22 54 78 54 78 42V14M35 15H67M22 31Q50 41 78 31',
 'M15 32Q30 28 46 34T80 34M15 42Q30 38 46 44T80 44M25 14H62V22H25ZM21 22H79L70 31H36',
 'M30 51Q69 21 56 6C32 14 20 28 30 51ZM30 51L51 17M37 38L35 24M42 32L55 27M44 48Q62 18 83 22Q78 41 44 48Z',
 'M11 14H33L38 7H61L67 14H89V48H11ZM50 19a12 12 0 1 0 .1 0M75 21H81',
 'M50 5a23 23 0 1 0 .1 0M50 19a9 9 0 1 0 .1 0M32 29Q32 17 45 10M68 29Q68 41 55 46M50 27V29',
 'M10 29Q50-12 90 29ZM12 36H88Q50 68 12 36M39 24L44 17M55 24L60 17M23 52H77',
 'M14 51V6H85V51ZM49 6V51M14 28H85M60 42L66 35L75 42M29 11Q39 19 27 23Q46 20 29 11',
 'M10 14L21 22H34L44 14V36Q28 54 10 36ZM51 11L63 20H78L90 11V35Q71 55 51 35ZM19 30H22M31 30H34M61 29H64M77 29H80'
]
export function cover(b){
  const author=b.author.split(/ with | · | & /)[0].split(' ').at(-1)
  return '<span class="binding'+(b.title.length>30?' long':'')+'" style="--ink:#'+b.ink+'" aria-hidden="true"><b>'+b.title+'</b>'+
    '<svg viewBox="0 0 100 56"><path d="'+cuts[b.id-1]+'" fill="none" stroke="currentColor" stroke-width="2.8"/></svg><span>'+author.toUpperCase()+'</span></span>'
}

export function illustration(id,i,name){
  if(id===15)return fieldPlate(i)
  if(id===17&&[1,3,4].includes(i))return recordArt(i)
  if(id===13&&[0,2,6].includes(i)){
    const n=[0,2,6].indexOf(i)
    return '<figure><img width="936" height="576" src="./books/bay'+n+'.jpg" alt="'+["Bellhaven Cannery","Net Loft","The sheltered basin from the fishing pier"][n]+'"></figure>'
  }
  if(id===20)return picture(i)
  if(id===16&&i>=0){
    const vintage=i<4?'silver':i<7?'earlyColor':''
    return '<figure><img width="936" height="576" class="'+vintage+'" src="./books/ice'+i+'.jpg" alt="Stillwater from the lodge. The ice '+(i<3?'fills much of the gap between peaks.':i<7?'falls in a narrower tongue above the trees.':'has receded, exposing the dark rock on both sides.')+'"><figcaption>Plate '+(i+1)+' · West Fork Lodge / '+(i<9?'Archive reconstruction':'2042 survey')+'</figcaption></figure>'
  }
  if(id===16){
    const rise=Number(name)*.72
    return '<figure><svg viewBox="0 0 300 128" role="img" aria-label="Ice outline, 2042 compared with the most recent survey">'+
      '<path fill="#c4dbdf" d="M0 0H300V128H0Z"/><path fill="#536874" d="M0 50L47 16L68 40L98 23L135 62L186 20L209 41L235 9L300 56V128H0Z"/>'+
      '<path fill="#354c50" d="M0 65L47 47L123 77L224 48L281 65L300 50V128H0Z"/>'+
      '<path fill="#92c0c5" d="M54 128L96 112L127 102L148 90L192 85L217 97L204 114L228 128Z"/>'+
      '<path fill="#faf7df" transform="translate(0 -'+rise+')" d="M54 128L96 112L127 102L148 90L192 85L217 97L204 114L228 128Z"/></svg>'+
      '<figcaption>Survey tracing · Ivory shows the latest extent. Blue marks ice lost since 2042.</figcaption></figure>'
  }
  return ''
}

function fieldPlate(i){
  const pine='<path d="M0 0L-30 0L-12-30H-23L-8-55H-17L0-96L17-55H8L23-30H12L30 0Z" fill="#295547"/>'
  const tree=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+pine+'</g>'
  const row=(n,draw)=>Array.from({length:n},(_,j)=>draw(j)).join('')
  const grass=x=>'<path d="M'+x+' 131q-4-30-20-44q20 12 26 38q-1-45 9-48l-4 50q6-27 21-31q-13 15-16 35Z" fill="#839349"/>'
  const muskeg=tree(280,111,.59)+tree(238,110,.44)+row(6,j=>grass(35+j*45))
  const log='<path fill="#905939" d="M40 80H313V116H40Z"/><ellipse fill="#d59461" cx="40" cy="98" rx="17" ry="18"/><path d="M39 90q-13 10 0 16q12-10 0-12M72 92h100m-54 12h159m-77-13h94" stroke="#6f4c33" fill="none"/>'
  const raven='<path fill="#202e38" d="M28 46L93 52L42 30L98 42L59 18Q136 38 172 82Q222 11 301 18L251 39L310 26L267 51L323 47Q278 84 215 89L188 108L224 133L121 124L154 103L128 89Q51 82 28 46Z"/><path fill="#10232e" d="M158 92Q150 42 183 55L208 67L187 69L190 103Z"/><circle cx="175" cy="61" r="2" fill="#f7e2a4"/>'
  const prints='<g fill="#493427"><path d="M60 30Q14 96 57 95ZM64 30Q109 96 67 95ZM139 84Q138 56 169 63Q204 55 205 83Q185 100 167 93Q145 102 139 84Z"/>'+
    row(5,j=>'<ellipse cx="'+(141+j*15)+'" cy="'+(36+(2-j)**2*3)+'" rx="'+(5+j*.3)+'" ry="10"/>')+
    '<path d="M273 67L266 25L277 62L307 36L279 70L278 104L272 71L243 42Z"/></g>'+
    ['Deer','Bear','Raven'].map((s,n)=>'<text text-anchor="middle" font-family="Georgia" font-size="14" fill="#493427" x="'+(62+107*n)+'" y="125">'+s+'</text>').join('')
  const scenes=[
    tree(55,134,1.59)+tree(126,138,1.1)+tree(286,145,1.6)+tree(227,141,.85),
    log+tree(94,80,.28)+tree(151,80,.53)+tree(205,80,.32)+tree(246,80,.62),
    row(4,j=>'<g transform="translate('+(52+j*73)+' '+(44+10*(j%2))+')"><path d="M0 0V34L-25 76M0 28L11 60L32 77M-13 56L-34 56M9 54L-1 72" fill="none" stroke="#755333" stroke-width="2"/><path d="M-5 0L-7 36H6L4 0" fill="#ae8e64"/><path d="M-26 5Q0-40 26 5Z" fill="#b9542a"/></g>'),
    tree(57,115,.95)+tree(111,113,.68)+'<path fill="#52888c" d="M157 92L105 150H254L182 92Z"/><path d="M241 114V48M241 78L260 55M282 112V65" stroke="#683e30" stroke-width="6"/><g fill="#889b57"><circle cx="239" cy="44" r="27"/><circle cx="275" cy="54" r="26"/></g>',
    muskeg,prints,
    '<path fill="#975143" d="M105 77L164 30L184 65M135 94L182 124L172 88M231 89L257 113L250 83"/><path fill="#ab5236" d="M29 78Q60 37 138 49Q252 74 264 68L312 45L303 74L314 103L266 83Q69 126 29 78Z"/><path d="M31 78Q78 112 262 83Q165 91 79 76Z" fill="#ebdaac"/><path d="M28 79L59 83M75 60Q92 73 75 91" fill="none" stroke="#61352a"/><circle fill="#312b22" cx="58" cy="65" r="4"/>',
    raven,tree(42,112,.55)+grass(124)+'<circle cx="209" cy="69" r="28" fill="#cb6335"/>'+tree(295,116,.93)+'<path d="M278 63L295 26L310 63L294 51Z" fill="#fffef0"/>',
    log+grass(80)+grass(148)+grass(218)+row(8,j=>'<circle cx="'+(66+j*23)+'" cy="'+(94+Math.sin(j*8)*6)+'" r="5" fill="#b2452b"/>')
  ]
  const names=['Canopy gap','Young spruce on a nurse log','Fruit bodies and mycelium','Conifers and broadleaf trees across the river','Muskeg','Tracks, drawn at different scales','Coho salmon','Raven','Four seasons','New shoots after windthrow']
  return '<figure><svg viewBox="0 0 340 146" role="img" aria-label="'+names[i]+'"><path fill="#e5dbb9" d="M0 0H340V146H0Z"/>'+scenes[i]+'</svg><figcaption>Fig. '+(i+1)+' · '+names[i]+'</figcaption></figure>'
}

function recordArt(i){
  const [paper,ink,lines,design]=({
    1:['#f5e4bc','#84292d',['HEAVY APRONS','HIGH WATER MARK','ST 01'],'<path d="M147 52V139A36 36 0 1 0 219 139V113L198 141M138 52a9 9 0 1 0 18 0a9 9 0 1 0-18 0" fill="none" stroke="#84292d" stroke-width="7"/>'],
    3:['#e8c537','#1d231d',['THE UNDERTOW','9 MAY 1987','$3'],'<g transform="rotate(-7 170 115)"><path fill="#20211e" d="M0 62H340V160H0Z"/><text x="170" y="106" fill="#e8c537" font-size="30">HEAVY APRONS</text><text x="170" y="143" fill="#e8c537" font-size="27">+ MOUTH OF JUNE</text></g>'],
    4:['#184967','#ff9740',['MOUTH OF JUNE','OPEN LATE',''],'<circle cx="170" cy="116" r="65" fill="none" stroke="#ff8436" stroke-width="7"/><path d="M170 60V116L204 96" stroke="#ffac4a" stroke-width="6" fill="none"/>']
  })[i]
  return '<figure class="recordArt"><svg viewBox="0 0 340 255" role="img" aria-label="'+lines.join(' ')+'"><rect width="340" height="255" fill="'+paper+'"/><g font-family="Arial,sans-serif" font-weight="bold" text-anchor="middle" fill="'+ink+'">'+design+
    lines.map((line,n)=>'<text x="170" y="'+[36,220,241][n]+'" font-size="'+[28,22,16][n]+'">'+line+'</text>').join('')+'</g></svg></figure>'
}

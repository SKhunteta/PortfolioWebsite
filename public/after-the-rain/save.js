import {budgetSnapshot} from './finance.js'
// Store each set of journal fields once. Sparse pages (e.g. a single event)
// share a header too. Keep the live state, exported JSON and JPEGs intact.
export function encodeCity(city){
 city=budgetSnapshot(city)
 const book=city.people
 if(book?.v!==1||!book.pages)return JSON.stringify(city)
 const groups=new Map()
 for(const [id,page] of Object.entries(book.pages)){
  const fields=Object.keys(page).filter(k=>page[k]!==undefined).sort()
  const key=fields.join(',')
  if(!groups.has(key))groups.set(key,[fields,[]])
  groups.get(key)[1].push([+id,...fields.map(k=>page[k])])
 }
 return JSON.stringify({...city,people:{...book,pages:undefined,pageRows:[...groups.values()]}})
}

export function decodeCity(raw,reviver){
 const city=JSON.parse(raw,reviver),book=city?.people
 if(book?.v!==1||book.pageRows===undefined)return city
 const pages={}
 for(const [fields,rows] of book.pageRows){
  if(!Array.isArray(fields)||fields.length>32||!fields.every(k=>typeof k==='string'&&/^[a-zA-Z]{1,24}$/.test(k))||
     new Set(fields).size!==fields.length||!Array.isArray(rows))throw Error('Invalid journal fields')
  for(const row of rows){
   if(!Array.isArray(row)||row.length!==fields.length+1||!Number.isSafeInteger(row[0])||pages[row[0]])throw Error('Invalid journal entry')
   const page=pages[row[0]]={}
   fields.forEach((k,i)=>{page[k]=row[i+1]})
  }
 }
 book.pages=pages
 delete book.pageRows
 return city
}

// Browser quotas vary. Estimate conservatively with UTF-16 code units and
// leave about 1 MiB of headroom in a 5 MiB store, including other keys.
export function storageLow(storage,key,raw){
 let units=key.length+raw.length
 for(let i=0;i<storage.length;i++){
  const other=storage.key(i)
  if(other!==null&&other!==key)units+=other.length+(storage.getItem(other)?.length??0)
 }
 return units>=2*1024*1024
}

// Own the browser slot for the lifetime of this page. An exclusive Web Lock
// closes the race between reading localStorage and making a synchronous write.
// Older browsers still compare the last saved bytes on every write.
export function claimCitySlot(key,view){
 const fallback=()=>{}
 return new Promise(resolve=>{
  // Accessing the property can itself throw in a sandboxed document.
  const locks=view?.navigator?.locks
  if(!locks){resolve(fallback);return}
  locks.request(key,{ifAvailable:true},lock=>{
   if(!lock){resolve(null);return}
   return new Promise(release=>resolve(release))
  }).catch(()=>resolve(fallback))
 }).catch(()=>fallback)
}

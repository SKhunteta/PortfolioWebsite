// Run from any directory with Node 20+. Each test owns its game and DOM.
import {spawnSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const cwd=fileURLToPath(new URL('.',import.meta.url))
const checks=readdirSync(cwd).filter(f=>/^check-.*\.mjs$/.test(f)).sort()
const required=['longrun','playtest','cruise','sound','people','housing','feedback']
const failures=[]
for(const name of required){
 const file='check-'+name+'.mjs'
 if(!checks.includes(file))failures.push(file+' missing')
}
for(const file of checks){
 const args=file==='check-longrun.mjs'?[file,'50']:[file]
 console.log('Running node after-the-rain/'+args.join(' '))
 const result=spawnSync(process.execPath,args,{cwd,stdio:'inherit',timeout:600_000})
 if(result.status!==0){
  failures.push(file)
  console.error('FAILED',file,result.error?.message??result.signal??result.status)
 }
}
if(failures.length){
 console.error('Playtest failures:',failures.join(', '))
 process.exitCode=1
}else console.log('All '+checks.length+' After the Rain checks passed')

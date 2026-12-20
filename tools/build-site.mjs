// Produce a strict public asset set. Never copy the checkout, API, test fixtures or credentials.
import {mkdirSync,readFileSync,writeFileSync,readdirSync,existsSync,lstatSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {createHash} from 'node:crypto'
const files=[
  'index.html','workbench.css','lessons.js','fabrication.js','kiosk.webp','mark.svg','style.css','studio.css','studio.js','app.js','model.js','workshop-geometry.js','parts.js','minjerribah.webp',
  'catalogue.js','activities.js','ledger.js','desk.js','desk.css','workshop.webp','sprites.webp','noticeboard.webp',
  'A.svg','B.svg','A.json','B.json','equipment.json','register.csv','courses.json','twin-example.json',
  ...process.argv.includes('--pages')?[]:['CREDITS.md','LICENCE.md']
]
for(const [folder,rule] of [['art',/^[a-z0-9.-]+@1\.(webp|png|asset\.json)$/],['photos',/^[a-zA-Z0-9_().]+\.jpg$/],['lessons',/^T\d\d\.json$/]]){
  for(const entry of readdirSync(folder,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){
    if(entry.isFile()&&rule.test(entry.name))files.push(folder+'/'+entry.name)
  }
}
const mode=process.argv.includes('--pages')?'public':'member'
const out='site-staging'
if(mode==='member' && existsSync(out)){
  if(lstatSync(out).isSymbolicLink())throw Error('Use an ordinary staging folder.')
  for(const name of readdirSync(out,{recursive:true})){
    const info=lstatSync(join(out,name))
    if(info.isSymbolicLink()||(!info.isDirectory()&&name!=='offline.js'&&!files.includes(name.replaceAll('\\','/'))))
      throw Error('Unexpected file in site-staging: '+name)
  }
}
const template=readFileSync('tools/offline.template','utf8').replaceAll('\r\n','\n')
const hash=createHash('sha256').update(template).update(mode)
const manifest={}
for(const file of files){
  let data=readFileSync(file)
  if(!/\.(webp|png|jpg)$/.test(file))data=Buffer.from(data.toString().replaceAll('\r\n','\n'))
  if(mode==='member'&&file==='index.html'){
    data=Buffer.from(data.toString().replace('data-service="local"','data-service="member"'))
  }
  manifest[file]=createHash('sha256').update(data).digest('hex')
  hash.update(file).update(manifest[file])
  if(mode==='member'){
    mkdirSync(dirname(join(out,file)),{recursive:true})
    writeFileSync(join(out,file),data)
  }
}
const version=hash.digest('hex').slice(0,16)
const script=template.replace('/*MANIFEST*/',JSON.stringify(manifest,null,2)).replace('/*VERSION*/',version)
writeFileSync(mode==='member'?join(out,'offline.js'):'offline.js',script)
console.log(mode,files.length,'public files, cache version',version)

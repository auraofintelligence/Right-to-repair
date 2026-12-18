// Test harness only. A loopback gateway substitutes fictional sessions for the co-op resolver.
const {Miniflare,convertV4MiniflareOptions}=require('miniflare')
const fs=require('node:fs')
const path=require('node:path')
const read=file=>fs.readFileSync(file,'utf8')
const gateway=read('cloud/gateway.mjs')+`
export default {async fetch(request,env) {
  const url=new URL(request.url)
  if(!['127.0.0.1','localhost'].includes(url.hostname))return new Response(null,{status:403})
  const session=async req=>{
    const member=req.headers.get('Cookie')?.match(/(?:^|; )fixture=([a-z]+)/)?.[1]
    return member?{accountId:member,status:'active'}:null
  }
  return await repairRoute(request,env,session) || new Response(null,{status:404})
}}`

async function setup(){
  const compiled=process.env.CHECK_PACKAGE==='1'
  const output='.cloudflare/output/v1/workers/default/'
  const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[
    {name:'gateway',modules:true,script:gateway,compatibilityDate:'2026-12-01',
      d1Databases:{DB:'test-session-store'},serviceBindings:{REPAIR:'workshop'}},
    {name:'workshop',compatibilityDate:'2026-12-01',modules:true,script:read(compiled?output+'bundle/index.js':'cloud/register.mjs'),
      d1Databases:{DB:'test-workshop'},assets:{directory:path.resolve(compiled?output+'assets':'site-staging'),binding:'ASSETS',htmlHandling:'none'}}
  ]}))
  try{
    const base=(await mf.ready).origin
    const db=await mf.getD1Database('DB','workshop')
    const [tables,trigger]=read('cloud/0001.sql').split('CREATE TRIGGER')
    for(const sql of tables.split(';').filter(s=>s.includes('CREATE TABLE')))await db.prepare(sql).run()
    await db.prepare('CREATE TRIGGER'+trigger).run()
    await db.prepare("INSERT INTO members(account,role) VALUES ('host','steward'),('east','member'),('west','member')").run()
    return {base,db,mf}
  }catch(e){await mf.dispose();throw e}
}
module.exports={setup}
if(require.main===module)setup().then(({base})=>console.log('Loopback test site',base+'/repair/'))

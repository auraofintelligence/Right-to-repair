// Optional contract check. The only database here is an in-memory SQLite fixture.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {DatabaseSync}=require('node:sqlite')
const {registerHooks}=require('node:module')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {randomBytes,createHash}=require('node:crypto')

test('co-op resolver accepts only live sessions and sends only the account ID to RPC',async t=>{
  const repo=process.env.COOP_PATH||'../ready-set-co-op-trust-hub-learning'
  const accounts=pathToFileURL(resolve(repo,'cloudflare/accounts.mjs')).href
  const {repairRoute}=await import('../cloud/gateway.mjs')
  // Fail if this read-only session check ever invokes sign-in or registration libraries.
  const stub='function unused(){throw Error("Unexpected ceremony")} export {unused as generateRegistrationOptions,unused as verifyRegistrationResponse,unused as generateAuthenticationOptions,unused as verifyAuthenticationResponse,unused as getPasswordRuntime}'
  const hooks=registerHooks({resolve(spec,ctx,next){
    if(ctx.parentURL===accounts&&['@simplewebauthn/server','./password-runtime.mjs'].includes(spec))
      return {shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent(stub)}
    return next(spec,ctx)
  }})
  t.after(()=>hooks.deregister())
  const {resolveAccountSession}=await import(accounts)
  const sql=new DatabaseSync(':memory:')
  t.after(()=>sql.close())
  for(const migration of ['0005_member_accounts','0007_member_passwords'])
    sql.exec(readFileSync(resolve(repo,'migrations/'+migration+'.sql'),'utf8'))
  const token=randomBytes(32).toString('hex')
  const account=crypto.randomUUID()
  const stamp=new Date().toISOString()
  sql.prepare("INSERT INTO member_accounts(id,username,display_name,email,status,created_at,updated_at,created_by,original_payload_json,last_operation_id) VALUES (?,'example','Example','anonymous@example.invalid','active',?,?,'test','{}','test')").run(account,stamp,stamp)
  sql.prepare('INSERT INTO member_sessions(token_hash,account_id,auth_version,created_at,expires_at) VALUES (?,?,1,?,?)')
    .run(createHash('sha256').update(token).digest('hex'),account,stamp,new Date(Date.now()+60000).toISOString())
  const calls=[]
  const env={
    DB:{withSession(mode){
      assert.equal(mode,'first-primary')
      return {prepare:q=>({bind:(...args)=>({first:()=>sql.prepare(q).get(...args)})})}
    }},
    READY_AUTH_SECRET:randomBytes(32).toString('base64url'),
    REPAIR:{exchange:async(...args)=>{calls.push(args);return {status:200,body:{items:[]}}}}
  }
  const check=(value=token)=>repairRoute(new Request('https://workshop.invalid/repair/api/register',{
    headers:{'X-Workshop':'1',Cookie:'__Host-ready_session='+value}
  }),env,resolveAccountSession)
  assert.equal((await check('')).status,401)
  assert.equal((await check()).status,200)
  sql.exec("UPDATE member_accounts SET status='disabled'")
  assert.equal((await check()).status,401)
  sql.exec("UPDATE member_accounts SET status='active',auth_version=2")
  assert.equal((await check()).status,401)
  sql.exec("UPDATE member_sessions SET auth_version=2,expires_at='2000-01-01T00:00:00Z'")
  assert.equal((await check()).status,401)
  assert.deepEqual(calls,[[account,null]])
})

const test=require('node:test')
const assert=require('node:assert/strict')
const {setup}=require('./local.cjs')

test('one loan, durable decisions and separate member permissions',async t=>{
  const {base,mf,db}=await setup()
  t.after(()=>mf.dispose())
  async function api(who,command,headers={}){
    const write=command!==undefined
    return fetch(base+'/repair/api/register',{
      method:write?'POST':'GET',
      headers:{'X-Workshop':'1',Cookie:'fixture='+who,...(write?{Origin:base,'Content-Type':'application/json'}:{}),...headers},
      body:write?JSON.stringify(command):undefined
    })
  }
  async function view(who) {
    const res=await api(who)
    assert.equal(res.status,200)
    assert.match(res.headers.get('cache-control'),/no-store/)
    return res.json()
  }
  assert.equal((await api('')).status,401)
  assert.equal((await api('unknown')).status,403)
  const host=await view('host'),east=await view('east'),west=await view('west')
  const asset=crypto.randomUUID()
  const cmd=(action,base,user=host)=>({op:crypto.randomUUID(),asset,action,base,kind:'Projector',seat:user.seat})
  const newItem=cmd('register',0)
  assert.equal((await api('east',newItem)).status,403)
  assert.equal((await api('host',newItem,{Origin:'https://other.invalid'})).status,403)
  assert.equal((await api('host',{...newItem,notes:'Never synchronise this'})).status,400)
  assert.equal((await api('host',{...newItem,notes:'x'.repeat(2048)})).status,413)
  assert.equal((await api('host',newItem)).status,200)
  assert.equal((await api('host',newItem)).status,200)
  assert.equal((await api('host',{...newItem,kind:'Display'})).status,409)
  assert.equal((await api('east',cmd('loan',1,east))).status,409)
  assert.equal((await api('host',cmd('pass',1))).status,200)
  const a=cmd('loan',2,east),b=cmd('loan',2,west)
  const both=await Promise.all([api('east',a),api('west',b)])
  assert.deepEqual(both.map(r=>r.status).sort(),[200,409])
  const [e,w]=await Promise.all([view('east'),view('west')])
  assert.equal(e.items[0].mine+w.items[0].mine,1)
  assert.ok(!JSON.stringify(e).includes(west.seat))
  assert.equal((await api('east',cmd('return',3,east))).status,403)
  assert.equal((await api('host',cmd('withdraw',3))).status,409)
  assert.equal((await api('host',cmd('return',3))).status,200)
  assert.equal((await api(e.items[0].mine?'east':'west',e.items[0].mine?a:b)).status,200)
  assert.equal((await view('host')).items[0].state,'review')
  for(const [action,version] of [['pass',4],['repair',5],['withdraw',6]])
    assert.equal((await api('host',cmd(action,version))).status,200)
  assert.equal((await view('west')).items.length,0)
  assert.equal((await api('host',cmd('register',0))).status,409)
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM decisions').first()).n,7)
  await db.prepare("WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n WHERE x<500) INSERT INTO equipment(id,kind,state,rev) SELECT x,'Display','ready',1 FROM n").run()
  const extra={...cmd('register',0),asset:crypto.randomUUID()}
  assert.equal((await api('host',extra)).status,409)
  assert.equal((await view('east')).items.length,500)
  await db.prepare("UPDATE members SET active=0 WHERE account='host'").run()
  assert.equal((await api('host')).status,403)
  assert.equal((await api('host',newItem)).status,403)
})

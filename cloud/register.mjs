// Only the co-op gateway can call this method through a private service binding.
import { WorkerEntrypoint } from 'cloudflare:workers'

const kinds = ['Display','Projector','Laptop','Portable radio','Meter','Oscilloscope','Tool kit']
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
function valid(command) {
  if (!command || typeof command !== 'object' || Array.isArray(command)) return false
  const {op,asset,base,action,kind,seat} = command
  return Object.keys(command).sort().join() === 'action,asset,base,kind,op,seat' &&
    [op,asset].every(x=>typeof x==='string' && uuid.test(x)) &&
    typeof seat==='string' && /^[a-f0-9]{32}$/.test(seat) &&
    Number.isSafeInteger(base) && base>=0 && kinds.includes(kind) &&
    ['register','pass','repair','loan','return','withdraw'].includes(action) &&
    (action==='register')===(base===0)
}

// Membership, authority and the expected revision are checked in the write itself.
// A unique (asset,base) also excludes competing transitions at that revision.
const commit = `INSERT INTO decisions(op,seat,asset,action,base,kind)
  SELECT ?1,m.seat,?2,?3,?4,?5 FROM members m
  LEFT JOIN equipment e ON e.id=?2
  WHERE m.account=?6 AND m.active=1 AND m.seat=?7
  AND (
    (?3='register' AND m.role='steward' AND e.id IS NULL AND
        (SELECT count(*) FROM equipment WHERE state!='withdrawn')<500) OR
    (e.rev=?4 AND e.kind=?5 AND (
      (?3='loan' AND e.state='ready') OR
      (m.role='steward' AND (
        (?3='return' AND e.state='loaned') OR
        (?3='pass' AND e.state='review') OR
        (?3='repair' AND e.state='ready') OR
        (?3='withdraw' AND e.state IN ('review','ready'))
      ))
    ))
  ) ON CONFLICT DO NOTHING`

export default class Workshop extends WorkerEntrypoint {
  // HTTP exposes only explicitly packaged site files. No header grants RPC access.
  async fetch(request) {
    const url = new URL(request.url)
    if (!['GET','HEAD'].includes(request.method) || url.pathname.startsWith('/api') || !this.env.ASSETS)
      return new Response('Not found',{status:404})
    return this.env.ASSETS.fetch(request)
  }

  async exchange(account, command) {
    const db=this.env.DB.withSession('first-primary')
    const member=await db.prepare('SELECT seat,role FROM members WHERE account=? AND active=1').bind(account).first()
    if (!member) return {status:403}
    const {seat,role}=member
    if (command!==null) {
      if (!valid(command)) return {status:400}
      if (seat!==command.seat || (role!=='steward'&&command.action!=='loan')) return {status:403}
      const {op,asset,base,action,kind}=command
      const [,receipt]=await db.batch([
        db.prepare(commit).bind(op,asset,action,base,kind,account,seat),
        db.prepare('SELECT 1 AS accepted FROM decisions WHERE op=? AND seat=? AND asset=? AND action=? AND base=? AND kind=?')
          .bind(op,seat,asset,action,base,kind)
      ])
      if (!receipt.results.length) return {status:409}
      return {status:200,body:{accepted:op}}
    }
    const items=await db.prepare(`SELECT id,kind,state,rev,CASE WHEN borrower=? THEN 1 ELSE 0 END AS mine
      FROM equipment WHERE state!='withdrawn' ORDER BY id LIMIT 501`).bind(seat).all()
    if(items.results.length>500) return {status:503}
    return {status:200,body:{seat,role,items:items.results}}
  }
}

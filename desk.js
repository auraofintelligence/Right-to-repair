'use strict'
;(async function(){
  const status=el('offlineStatus'), install=el('cacheNow'), clear=el('clearCache')
  if(location.protocol==='file:'){
    install.hidden=true
    status.textContent='You are using the extracted offline edition.'
    return
  }
  if(!('serviceWorker' in navigator)){
    install.hidden=true
    status.textContent='This browser does not support saving the site offline.'
    return
  }
  const scope=new URL('./',location.href).href
  async function current(){
    const reg=await navigator.serviceWorker.getRegistration(scope)
    return reg?.scope===scope && reg.active?.scriptURL===scope+'offline.js'?reg:null
  }
  function show(ready){
    clear.hidden=!ready
    install.textContent=ready?'Check offline edition':'Save for offline use'
    status.textContent=ready?'Public workshop saved. Reopen this address offline.':'About 14 MB · optional'
  }
  try{show(!!await current())}catch{status.textContent='Offline storage unavailable.'}
  install.onclick=async()=>{
    install.disabled=true
    status.textContent='Saving the public workshop…'
    try{
      const reg=await navigator.serviceWorker.register(scope+'offline.js',{scope,updateViaCache:'none'})
      const worker=reg.installing
      if(worker)await new Promise((resolve,reject)=>{
        worker.onstatechange=()=>{
          if(worker.state==='installed'||worker.state==='activated')resolve()
          if(worker.state==='redundant')reject(Error())
        }
      })
      if(!reg.active&&!reg.waiting)throw Error()
      show(true)
      if(reg.waiting)status.textContent='Update saved. Close all workshop tabs to switch editions.'
    }catch{status.textContent='Could not save a complete copy. Reconnect and retry.'}
    finally{install.disabled=false}
  }
  clear.onclick=async()=>{
    const reg=await current()
    if(reg)await reg.unregister()
    const prefix='rtr:'+new URL(scope).pathname+':'
    for(const name of await caches.keys())if(name.startsWith(prefix))await caches.delete(name)
    show(false)
    status.textContent='Public copy removed. Pilot entries are unchanged.'
  }
})()

// Only the private co-op build can call the same-origin workshop gateway.
if(document.documentElement.dataset.service==='member') startDesk()

async function startDesk(){
  const container=el('desk'),status=el('syncState'),items=el('sharedItems')
  const connect=el('connectDesk'),forget=el('forgetDesk')
  container.hidden=false
  el('portalLink').href='/portal.html'
  const kinds=['Display','Projector','Laptop','Portable radio','Meter','Oscilloscope','Tool kit']
  const verbs={pass:'Confirm service pass',repair:'Hold for repair',loan:'Request loan',return:'Confirm physical return',withdraw:'Withdraw listing',register:'Register'}
  const states={review:'Service review due',ready:'Available',loaned:'On loan'}
  let db,busy=false,locked=false
  const tell=message=>{status.textContent=message}
  try{
    db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('workshop-member-v1',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('register')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }catch{
    connect.disabled=true
    tell('Private device storage unavailable. No shared changes can be queued.')
    return
  }
  // Read and amend one snapshot in a serialised transaction, including across tabs.
  function store(change){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('register',change?'readwrite':'readonly')
      const table=tx.objectStore('register'),req=table.get('current')
      let state
      req.onsuccess=()=>{
        state=req.result
        if(change){
          state=change(state)
          if(state)table.put(state,'current')
          else table.delete('current')
        }
      }
      tx.oncomplete=()=>resolve(state)
      tx.onabort=()=>reject(tx.error)
    })
  }
  function make(tag,parent,text){
    const node=document.createElement(tag)
    if(text!==undefined)node.textContent=text
    parent.append(node)
    return node
  }
  function button(parent,label,fn){
    const b=make('button',parent,label)
    b.disabled=busy
    b.onclick=fn
    return b
  }
  function render(data){
    items.replaceChildren()
    connect.disabled=busy
    forget.hidden=!data
    forget.disabled=busy
    connect.textContent=data?'Sync now':'Connect this device'
    if(!data||locked)return
    const steward=data.role==='steward'
    const {queue,seat}=data
    make('p',items,`${steward?'Steward':'Member'} · Last checked ${new Date(data.time).toLocaleString('en-AU')} · ${queue.length} pending`)
    if(steward){
      const row=make('div',items);row.className='row'
      const kind=make('select',row)
      kind.setAttribute('aria-label','New shared equipment category')
      kinds.forEach(k=>kind.add(new Option(k,k)))
      button(row,'Register shared item',()=>enqueue('register',{id:crypto.randomUUID(),rev:0,kind:kind.value},seat))
    }
    for(const conflict of data.conflicts){
      const row=make('div',items);row.className='unit'
      make('span',row,conflict.kind+' · '+conflict.asset.slice(0,8)+' · '+verbs[conflict.action]+' was not accepted. Review the latest state.')
      button(row,'Dismiss',async()=>{
        render(await store(s=>{
          if(s?.seat===seat)s.conflicts=s.conflicts.filter(c=>c.op!==conflict.op)
          return s
        }))
      })
    }
    for(const asset of [...queue.filter(q=>q.action==='register').map(q=>({id:q.asset,kind:q.kind})),...data.items]){
      const row=make('div',items);row.className='unit'
      const label=make('strong',row,asset.kind+' · '+asset.id.slice(0,8))
      label.title=asset.id
      const pending=queue.find(q=>q.asset===asset.id)
      if(pending){
        make('span',label,verbs[pending.action]+' pending · unconfirmed').className='pending'
        continue
      }
      make('span',label,(asset.mine?'Loan confirmed for you':states[asset.state])+' · v'+asset.rev)
      const controls=make('div',row);controls.className='row'
      const choices=steward?{ready:['loan','repair','withdraw'],review:['pass','withdraw'],loaned:['return']}:{ready:['loan']}
      for(const action of choices[asset.state]||[]){
        button(controls,verbs[action],()=>{
          if(['withdraw','return','pass'].includes(action)&&!confirm(verbs[action]+' for '+asset.kind+' '+asset.id.slice(0,8)+'?'))return
          enqueue(action,asset,seat)
        })
      }
    }
    if(!data.items.length&&!queue.length)make('p',items,'No active listings in this workshop.')
  }
  async function enqueue(action,item,seat){
    if(busy||locked)return
    try{
      const data=await store(s=>{
        if(!s||s.seat!==seat||s.queue.some(q=>q.asset===item.id))return s
        s.queue.push({op:crypto.randomUUID(),seat,action,asset:item.id,base:item.rev,kind:item.kind})
        return s
      })
      if(!data||data.seat!==seat){locked=true;render(data);tell('Device profile changed. Reconnect.');return}
      render(data)
      await sync(false)
    }catch{tell('Unable to verify local storage. Check the queue before retrying.')}
  }
  async function request(command){
    const headers={'X-Workshop':'1'}
    if(command)headers['Content-Type']='application/json'
    const response=await fetch('./api/register',{
      method:command?'POST':'GET',headers,credentials:'same-origin',cache:'no-store',
      redirect:'error',signal:AbortSignal.timeout(10000),body:command?JSON.stringify(command):undefined
    })
    if(!response.ok)throw Object.assign(Error(),{status:response.status})
    return response.json()
  }
  async function sync(optIn){
    if(busy)return
    busy=true
    let data
    try{
      data=await store()
      if(!data&&!optIn)return
      render(data)
      if(!navigator.onLine){tell('Offline. The list may be stale. No pending loan is confirmed.');return}
      tell('Checking the shared register…')
      const snapshot=await request()
      if(data && data.seat!==snapshot.seat){
        locked=true
        tell('Different account. Pending work stays here. Sign back in with the original account or forget this device.')
        return
      }
      locked=false
      const seat=snapshot.seat
      if(!data)data=await store(s=>s||{...snapshot,time:Date.now(),queue:[],conflicts:[]})
      if(data.seat!==seat){locked=true;tell('Device profile changed. Reconnect.');return}
      const receipts=new Set(), conflicts=new Set()
      for(const op of data.queue){
        try{
          const result=await request(op)
          if(result.accepted!==op.op)throw Error()
          receipts.add(op.op)
        }catch(err){
          if(err.status!==409)throw err
          conflicts.add(op.op)
        }
      }
      // Keep the original operation IDs until the authoritative read also succeeds.
      const fresh=data.queue.length?await request():snapshot
      if(fresh.seat!==seat){locked=true;tell('Account changed. Reconnect with the original account.');return}
      data=await store(s=>{
        if(s?.seat!==seat)return s
        s.conflicts.push(...s.queue.filter(c=>conflicts.has(c.op)))
        s.queue=s.queue.filter(c=>!receipts.has(c.op)&&!conflicts.has(c.op))
        return {...s,...fresh,time:Date.now()}
      })
      if(!data||data.seat!==seat){locked=true;tell('Device profile changed. Reconnect.');return}
      tell(data.conflicts.length?'A request conflicts with another change. Review it below.':data.queue.length?'More changes pending. Sync again.':'Up to date. Only confirmed loans are shown as yours.')
    }catch(err){
      if([401,403].includes(err.status)){
        locked=true
        tell('Sign in with an approved workshop account. No pending data was discarded.')
      }else tell('Could not confirm the latest state. Keep this device and retry when connected.')
    }finally{busy=false;render(data)}
  }
  connect.onclick=()=>sync(true)
  forget.onclick=async()=>{
    if(!confirm('Remove this device’s cached listings and any unsent requests? The server record will not change.'))return
    await store(()=>null)
    locked=false;render(null);tell('This device has been disconnected.')
  }
  window.addEventListener('offline',()=>tell('Offline. The list may be stale. Pending requests have no effect until confirmed.'))
  window.addEventListener('online',()=>sync(false))
  window.addEventListener('hashchange',()=>{if(location.hash==='#twins')sync(false)})
  await sync(false)
}

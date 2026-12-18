// Import into the co-op Worker. Pass its authoritative session resolver, never client claims.
export async function repairRoute(request, env, resolveAccountSession) {
  const url=new URL(request.url)
  if (!url.pathname.startsWith('/repair/')) return null
  const deny=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
  if (!env.REPAIR) return deny(503)
  try {
    if (url.pathname!=='/repair/api/register') {
      if (!['GET','HEAD'].includes(request.method)) return deny(405)
      // Never forward member cookies or authorisation headers to the site.
      const asset=new URL('https://workshop.internal/')
      asset.pathname=url.pathname==='/repair/'?'/index.html':url.pathname.slice('/repair'.length)
      const upstream=await env.REPAIR.fetch(new Request(asset,{method:request.method}))
      if(!upstream.ok)return deny(404)
      const response=new Response(upstream.body,{status:upstream.status,headers:upstream.headers})
      response.headers.delete('Set-Cookie')
      response.headers.set('X-Content-Type-Options','nosniff')
      response.headers.set('Referrer-Policy','no-referrer')
      response.headers.set('Content-Security-Policy',[
        "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:", "connect-src 'self'", "worker-src 'self'",
        "base-uri 'none'", "frame-ancestors 'none'", "form-action 'none'"
      ].join('; '))
      return response
    }
    const write=request.method==='POST'
    if (!write && request.method!=='GET') return deny(405)
    if (request.headers.get('X-Workshop')!=='1' ||
        (request.headers.has('Sec-Fetch-Site')&&request.headers.get('Sec-Fetch-Site')!=='same-origin') ||
        ((write||request.headers.has('Origin'))&&request.headers.get('Origin')!==url.origin)) return deny(403)
    const identity=await resolveAccountSession(request,{...env,DB:env.DB.withSession('first-primary')},{now:new Date().toISOString()})
    if (!identity?.accountId || identity.status!=='active') return deny(401)
    let command=null
    if (write) {
      if(request.headers.get('Content-Type')!=='application/json') return deny(415)
      const reader=request.body?.pipeThrough(new TextDecoderStream()).getReader()
      if(!reader)return deny(400)
      let raw=''
      while(true) {
        const {done,value}=await reader.read()
        if(done)break
        raw+=value
        if(raw.length>1024){await reader.cancel();return deny(413)}
      }
      try {command=JSON.parse(raw)} catch {return deny(400)}
      if(!command)return deny(400)
    }
    const result=await env.REPAIR.exchange(identity.accountId,command)
    if(result.status!==200) return deny(result.status)
    return Response.json(result.body,{headers:{
      'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
      'Cross-Origin-Resource-Policy':'same-origin'
    }})
  } catch {return deny(503)}
}

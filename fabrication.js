'use strict'
// A single closed shell in millimetres. Subdivide the U profile on a shared
// grid, emit only exposed faces and keep the same edges on adjacent patches.
function clipFaces(wall,gap,length){
  if(![wall,gap,length].every(Number.isFinite)||wall<1||wall>8||gap<.1||gap>2||length<8||length>100)
    throw RangeError('Check clip dimensions.')
  const x=[0,2,2+wall+gap,4+wall+gap],y=[0,2,12,19],faces=[]
  const filled=(i,j)=>i>=0&&i<3&&j>=0&&j<3&&(j===0||i===0||(i===2&&j===1))
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    if(!filled(i,j))continue
    const ring=z=>[[x[i],y[j],z],[x[i+1],y[j],z],[x[i+1],y[j+1],z],[x[i],y[j+1],z]]
    const bottom=ring(0),top=ring(length)
    faces.push(top,[...bottom].reverse())
    ;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],k)=>{
      if(filled(i+dx,j+dy))return
      const n=(k+1)%4
      faces.push([bottom[k],bottom[n],top[n],top[k]])
    })
  }
  return faces
}
// A blind square socket on a fluted dial. The coupon carries only the socket.
// Every ring has a matching vertex at each corner and each grip ridge.
function dialFaces(shaft,gap,sample=false){
  if(![shaft,gap].every(Number.isFinite)||shaft<2||shaft>8||gap<.1||gap>2)throw RangeError('Check shaft dimensions.')
  const n=64,faces=[],height=sample?4:14
  const ring=(z,radius)=>Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n,x=Math.cos(a),y=Math.sin(a)
    const r=radius?radius-(sample?0:i%2*.85):(shaft+gap)/2/Math.max(Math.abs(x),Math.abs(y))
    return [x*r,y*r,z]
  })
  const base=ring(0,sample?10:12),top=ring(height,sample?10:12)
  const lip=ring(height,0),end=ring(sample?0:4,0)
  function join(a,b){
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      faces.push([a[i],a[j],b[j],b[i]])
    }
  }
  join(base,top)
  join(top,lip)
  join(lip,end)
  if(sample)join(end,base)
  else for(let i=0;i<n;i++){
    const j=(i+1)%n
    faces.push([[0,0,0],base[j],base[i]],[[0,0,4],end[i],end[j]])
  }
  return faces
}
function partSTL(faces){
  const rows=['solid repair_part_mm']
  for(const face of faces)for(let i=2;i<face.length;i++){
    const a=face[0],b=face[i-1],c=face[i]
    const [x,y,z]=b.map((v,k)=>v-a[k])
    const [u,v,w]=c.map((n,k)=>n-b[k])
    const normal=[y*w-z*v,z*u-x*w,x*v-y*u],length=Math.hypot(...normal)
    rows.push(' facet normal '+normal.map(value=>value/length).join(' '),'  outer loop')
    for(const p of [a,b,c])rows.push('   vertex '+p.map(n=>Number(n.toFixed(5))).join(' '))
    rows.push('  endloop',' endfacet')
  }
  return rows.concat('endsolid repair_part_mm').join('\n')
}
function saveModel(blob,name){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download=name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
let printerView
function openPrinter(){
  if(printerView){printerView.configure();return}
  let scene,printer=false
  const machine=printerGeometry(),fields=['rim','gap','strip'].map(el)
  const viewer=benchView(el('fabricationView'),part=>{
    if(printer&&part)el('renderNote').textContent=part+' · Concept printer · Drag to rotate'
  },()=>scene)
  const home=()=>viewer.update({angle:printer?-29:-39,tilt:printer?19:el('partKind').value==='dial'?48:29,select:''})
  function refresh(){
    const dial=el('partKind').value==='dial'
    const ok=fields.every(f=>f.disabled||f.value&&f.validity.valid)
    const [wall,gap,length]=fields.map(f=>f.valueAsNumber)
    el('coupon').disabled=el('fullPart').disabled=!ok
    const fit=(wall+gap).toFixed(2)
    el('partSize').textContent=ok?(dial?'Socket '+fit+' mm square · 10 mm deep':'Slot '+fit+' mm · Face '+length+' × 19 mm'):
      (dial?'Shaft 2–8 mm':'Wall 1–8 mm · Length 20–100 mm')+' · Gap 0.10–2.00 mm in 0.05 steps'
    const shape=sample=>dial?dialFaces(wall,gap,sample):clipFaces(wall,gap,sample?8:length)
    const faces=ok?shape(false):[]
    const depth=4+wall+gap
    scene=printer?{faces:machine,bounds:[-11,-1,53,46],height:50,middle:23}:
      dial?{faces:faces.map(points=>({points,colour:0x54daca,part:''})),bounds:[-13,-13,26,26],height:16,middle:7}:
      {faces:faces.map(q=>({part:'',colour:0xffb642,points:q.map(([x,y,z])=>[z,x,y])})),
        bounds:[-2,-2,(length||48)+4,(depth||8)+4],height:24,middle:9.5}
    el('renderNote').textContent=printer?'Concept cutaway · Select a component or drag to rotate':'Full part · Drag or use arrow keys to rotate'
    el('switchView').textContent=printer?'See the part':'Inspect the printer'
    el('printerFile').hidden=!printer
    for(const [id,sample] of [['coupon',true],['fullPart',false]]){
      const name=(dial?'dial':'tray-clip')+'-'+fit+'mm-'+(sample?'sample':dial?'full':length+'mm')
      el(id).onclick=()=>saveModel(new Blob([partSTL(shape(sample))],{type:'model/stl'}),name+'.stl')
    }
    viewer.update()
  }
  const values={clip:el('rim').value,dial:6}
  function configure(){
    const dial=el('partKind').value==='dial'
    fields[0].min=dial?2:1
    fields[0].value=values[el('partKind').value]
    fields[2].closest('label').hidden=dial
    fields[2].disabled=dial
    el('rimLabel').textContent=dial?'Square shaft width':'Wall thickness'
    el('printAdvice').textContent=dial?
      'For a practice controller only. Print the test ring first. Check fit by hand on a loose square shaft. Slice the 24 mm knob flat face down with the socket up. Avoid safety controls.':
      'Slice flat on the U-shaped end in mm. Test the 8 mm sample on a straight edge. Adjust the extra gap if it binds or rocks. Add a stick-on label to the long face.'
    printer=false
    refresh()
    home()
  }
  el('partKind').onchange=configure
  for(const field of fields)field.oninput=()=>{
    if(field===fields[0]&&field.validity.valid&&field.value)values[el('partKind').value]=field.value
    refresh()
  }
  el('switchView').onclick=()=>{printer=!printer;refresh();home()}
  el('resetPrint').onclick=home
  el('printerFile').onclick=()=>saveModel(geometryGLB(machine),'printer-cutaway.glb')
  el('grams').oninput=el('spool').oninput=()=>{
    el('material').textContent=['grams','spool'].every(id=>el(id).value&&el(id).validity.valid)?
      'Material · AUD $'+(el('grams').value*el('spool').value/1000).toFixed(2):'Enter both amounts.'
  }
  printerView={configure,values}
  configure()
}

function scanSummary(data){
  if(data?.schema!=='aura-scan-metadata/2.0'||data.capture_mode!=='asset'||data.frame?.units!=='m'||data.frame.up_axis!=='Z'||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(data.id)||!data.geometry_files||typeof data.geometry_files!=='object'||Array.isArray(data.geometry_files))
    throw Error('Use an Aura Scan v2 asset record in metres with Z up.')
  const dims=['length_m','width_m','height_m'].map(key=>data.dimensions?.[key])
  if(!dims.every(n=>Number.isFinite(n)&&n>0&&n<=100))throw Error('The scan needs three positive asset dimensions in metres.')
  const scale=data.scale
  const error=scale?.max_error_m
  if(error!=null&&(!Number.isFinite(error)||error<0||error>100))throw Error('Invalid scale error.')
  // No names, paths, source imagery, consent text or coordinates travel with the job.
  return {source:data.id,mm:dims.map(n=>n*1000),scaleVerified:scale?.verified===true,
    maxErrorMM:error==null?null:error*1000,modelListed:Object.values(data.geometry_files).some(path=>typeof path==='string'&&/\.glb$/i.test(path))}
}
// Local preview of Aura's uncompressed, single-mesh LOD1 output. Read only
// packed positions. Never load a material, URI, executable, or external buffer.
function scanPoints(buffer){
  const reject=()=>{throw Error('Choose an uncompressed Aura LOD1 GLB with one static mesh.')}
  const view=new DataView(buffer)
  const uint=i=>view.getUint32(i,true)
  if(buffer.byteLength<32||uint(0)!==0x46546c67||uint(4)!==2||uint(8)!==buffer.byteLength||
     uint(16)!==0x4e4f534a||uint(12)>1048576||uint(12)+28>buffer.byteLength)reject()
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,uint(12))))
  const binary=20+uint(12)
  if(uint(binary+4)!==0x004e4942||uint(binary)+binary+8!==buffer.byteLength||
    doc.buffers?.length!==1||doc.buffers[0].uri||doc.meshes?.length!==1||
    doc.meshes[0].primitives?.length!==1||doc.animations||doc.skins||!Array.isArray(doc.nodes))reject()
  const identity='1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1'
  for(const node of doc.nodes){
    if(node.translation||node.rotation||node.scale||node.matrix&&node.matrix.join(',')!==identity)reject()
  }
  const primitive=doc.meshes[0].primitives[0]
  const pos=doc.accessors?.[primitive.attributes?.POSITION]
  const source=doc.bufferViews?.[pos?.bufferView]
  if(!source||source.buffer!==0||source.extensions||pos.componentType!==5126||pos.type!=='VEC3'||pos.sparse||primitive.extensions)reject()
  const offset=source.byteOffset??0,start=pos.byteOffset??0,stride=source.byteStride??12,n=pos.count
  if(![offset,start,stride,n,source.byteLength].every(v=>Number.isSafeInteger(v)&&v>=0)||
    n<3||n>1500000||stride<12||stride>252||offset+source.byteLength>uint(binary)||
    start+stride*(n-1)+12>source.byteLength)reject()
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],points=[]
  const skip=Math.ceil(n/18000)
  for(let i=0;i<n;i++){
    const index=binary+8+offset+start+i*stride
    const p=[view.getFloat32(index,true),-view.getFloat32(index+8,true),view.getFloat32(index+4,true)]
    for(let j=0;j<3;j++){
      if(!Number.isFinite(p[j]))reject()
      lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])
    }
    if(i%skip===0)points.push(p)
  }
  const spans=hi.map((v,j)=>v-lo[j])
  const radius=Math.hypot(...spans)/2
  if(radius<.00001||radius>100)reject()
  return {heightMM:1000*spans[2],points:points.map(p=>p.map((v,j)=>(v-(lo[j]+hi[j])/2)/radius))}
}
function showCloud(cloud,scan){
  const canvas=el('cloud'),ctx=canvas.getContext('2d')
  el('cloudPanel').hidden=!cloud
  if(!cloud){ctx.clearRect(0,0,canvas.width,canvas.height);el('orbit').oninput=null;return}
  el('meshNote').textContent='Sampled vertices · GLB height '+cloud.heightMM.toFixed(2)+' mm'+
    (scan?' · '+(cloud.heightMM-scan.mm[2]).toFixed(2)+' mm from metadata. Check that the files match.':' · No scale record. Confirm by hand.')
  el('orbit').oninput=()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height)
    const angle=el('orbit').value*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
    const size=cloud.points.length<500?6:2.8
    const dots=cloud.points.map(([x,y,z])=>[x*c-y*s,x*s+y*c,z])
    dots.sort((a,b)=>(a[1]-b[1])*.87+(a[2]-b[2])*.5)
    for(const [x,y,z] of dots){
      const depth=(.87*y+.5*z+1)/2
      ctx.fillStyle='rgb('+Math.round(55+130*depth)+' '+Math.round(104+150*depth)+' '+Math.round(130+90*depth)+')'
      ctx.fillRect(350+225*x,240+225*(y*.5-z*.87),size,size)
    }
  }
  el('orbit').value=30
  el('orbit').oninput()
}
function setupCapture(){
  let scan=null,meshHeight=null,pending=false,failed=false,version=0
  const fields=['Length','Width','Height'].map(name=>{
    const label=document.createElement('label')
    label.innerHTML=name+'<input type="number" min=".01" max="100000" step=".01" placeholder="mm">'
    el('dimensions').append(label)
    return label.querySelector('input')
  })
  const input=el('scanInput'),code=el('assetCode'),wall=el('wallMeasure')
  function review(){
    const valid=f=>f.value!==''&&f.validity.valid
    const mm=fields.map(f=>f.valueAsNumber)
    const complete=fields.every(valid)
    const deviations=complete&&scan?mm.map((v,i)=>Number((v-scan.mm[i]).toFixed(4))):null
    const possible=!wall.value||valid(wall)&&wall.valueAsNumber<Math.min(...mm)
    const ready=!pending&&!failed&&complete&&/^[a-z0-9_-]{1,32}$/i.test(code.value)&&valid(el('revision'))&&el('consent').checked&&possible
    el('compare').textContent=deviations?'Measured minus scan (mm) · '+deviations.join(' / ')+'. Review each difference before use.':
      complete?'Manual dimensions only.':'Enter all three measurements to check the record.'
    if(complete&&!possible)el('compare').textContent='Check the wall. It must be 1–8 mm and smaller than the object.'
    el('saveRecord').disabled=!ready
    el('useWall').disabled=!ready||!valid(wall)||wall.valueAsNumber>=Math.min(...mm)
    el('saveRecord').onclick=()=>downloadJSON(code.value+'-r'+el('revision').value,{
      schema:'repair-measurements/1',code:code.value,revision:el('revision').valueAsNumber,
      recorded:new Date().toISOString(),status:'needs physical review',scan,glbHeightMM:meshHeight,
      measuredMM:{length:mm[0],width:mm[1],height:mm[2],wall:wall.valueAsNumber||null},
      measuredMinusScanMM:deviations,permissionToRecord:true
    })
    el('referenceFile').disabled=!ready
    el('referenceFile').onclick=()=>saveModel(geometryGLB(referenceBox(mm)),code.value+'-r'+el('revision').value+'-envelope.glb')
  }
  el('useWall').onclick=()=>{
    el('partKind').value='clip'
    el('rim').value=wall.value
    if(printerView)printerView.values.clip=wall.value
    location.hash='print'
  }
  for(const f of [...fields,code,wall,el('revision'),el('consent')])f.oninput=review
  function reset(){
    version++
    scan=null
    meshHeight=null
    showCloud(null,null)
    failed=pending=false
    el('consent').checked=false
    for(const f of [...fields,wall,code])f.value=''
    el('revision').value=1
    el('clearScan').hidden=true
    el('scanStatus').textContent='No scan loaded. You can practise with manual measurements.'
    review()
  }
  el('clearScan').onclick=()=>{input.value='';reset()}
  input.onchange=async()=>{
    const files=Array.from(input.files)
    if(!files.length)return
    reset()
    const at=version
    pending=true
    el('clearScan').hidden=false
    el('scanStatus').textContent='Checking files…'
    try{
      const meta=files.find(f=>/\.json$/i.test(f.name)),model=files.find(f=>/\.glb$/i.test(f.name))
      if(files.length!==Number(!!meta)+Number(!!model))throw Error('Choose one metadata file, one LOD1 GLB or both together.')
      if(meta?.size>1048576||model?.size>33554432)throw Error('Limit metadata to 1 MB and the GLB to 32 MB.')
      const [text,bytes]=await Promise.all([meta?.text(),model?.arrayBuffer()])
      if(at!==version)return
      const summary=meta?scanSummary(JSON.parse(text)):null
      const cloud=bytes?scanPoints(bytes):null
      scan=summary
      meshHeight=cloud?Number(cloud.heightMM.toFixed(4)):null
      showCloud(cloud,scan)
      el('scanStatus').textContent=scan?scan.mm.map(n=>n.toFixed(2)).join(' × ')+' mm · '+
        (scan.scaleVerified?'Source reports verified scale':'Unverified scale · check against the original')+
        (scan.maxErrorMM==null?' · No error supplied':' · Max error '+scan.maxErrorMM.toFixed(2)+' mm')+
        (scan.modelListed?' · GLB listed':' · No GLB listed'):'Preview only. Enter your own measurements.'
    }catch(err){
      if(at!==version)return
      failed=true
      el('scanStatus').textContent=err instanceof SyntaxError||err instanceof TypeError||err instanceof RangeError?'Unreadable scan. Choose another file or remove it.':err.message
    }
    pending=false
    review()
  }
  review()
}
// A measured envelope for checking clearances, separate from any captured mesh.
function referenceBox(mm){
  const [x,y,z]=mm.map(v=>v/10)
  const ring=h=>[[0,0,h],[x,0,h],[x,y,h],[0,y,h]]
  const a=ring(0),b=ring(z)
  const sides=a.map((p,i)=>[p,a[(i+1)%4],b[(i+1)%4],b[i]])
  return [b,a.reverse(),...sides].map(points=>({points,colour:0x48cdb0,part:'Measured envelope only'}))
}

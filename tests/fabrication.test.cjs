const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const {validateBytes}=require('gltf-validator')
const lib=vm.runInNewContext(['workshop-geometry.js','fabrication.js'].map(path=>fs.readFileSync(path,'utf8')).join('\n')+'\n;({scanPoints,dialFaces,clipFaces,partSTL,printerGeometry,geometryGLB,referenceBox,scanSummary,workshopGLB})',{Blob,TextEncoder,TextDecoder})

function verifySolid(stl){
  const vertices=Array.from(stl.matchAll(/vertex (.*)/g),m=>m[1].split(' ').map(Number))
  const edges=new Map()
  let volume=0
  for(let i=0;i<vertices.length;i+=3){
    const [a,b,c]=vertices.slice(i,i+3)
    for(const [from,to] of [[a,b],[b,c],[c,a]]){
      const edge=from+'>'+to
      assert.notDeepEqual(from,to)
      assert.ok(!edges.has(edge),edge)
      edges.set(edge,to+'>'+from)
    }
    volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6
  }
  for(const edge of edges.values())assert.ok(edges.has(edge),edge)
  assert.ok(volume>0)
  return volume
}
test('clip STL slices form a closed oriented shell with the specified clearance',()=>{
  for(const [rim,gap] of [[1,.1],[3,.4],[3.12,.15],[8,2]])for(const length of [8,20,48,100]){
    const volume=verifySolid(lib.partSTL(lib.clipFaces(rim,gap,length)))
    assert.ok(Math.abs(volume-length*(2*19+2*12+2*(rim+gap)))<.001)
  }
})
test('fluted dial and fit ring have closed sockets and positive volume',()=>{
  for(const shaft of [2,6,8])for(const gap of [.1,.4,2])for(const sample of [true,false])
    verifySolid(lib.partSTL(lib.dialFaces(shaft,gap,sample)))
})
test('printer, measured envelope and printer layouts export valid GLBs in metres',async()=>{
  for(const model of [lib.geometryGLB(lib.printerGeometry()),lib.geometryGLB(lib.referenceBox([125,60,24])),
    ...['A','B'].map(id=>lib.workshopGLB(require('../'+id+'.json'),true,false,true))]){
    const bytes=Buffer.from(await model.arrayBuffer())
    const report=await validateBytes(bytes)
    assert.equal(report.issues.numErrors+report.issues.numWarnings,0,JSON.stringify(report.issues.messages.slice(0,3)))
    const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
    if(doc.scenes[0].name==='Measured envelope only'){
      assert.deepEqual(doc.accessors[0].max.map(n=>Math.round(n*1000)),[125,24,60])
    }
  }
})
test('Aura asset metadata must identify scale and axes, omit personal fields and retain uncertainty',()=>{
  const src={schema:'aura-scan-metadata/2.0',capture_mode:'asset',frame:{units:'m',up_axis:'Z'},
    id:'4c62eb2c-80aa-43f7-9334-60c754fb81e3',scale:{verified:false,max_error_m:.002},
    dimensions:{length_m:.125,width_m:.06,height_m:.024},geometry_files:{lod1_glb:'private.glb'},
    permissions:{captured_by:'private'},location:'private'}
  const result=lib.scanSummary(src)
  assert.deepEqual([...result.mm],[125,60,24])
  assert.equal(result.maxErrorMM,2)
  assert.equal(result.scaleVerified,false)
  assert.ok(!JSON.stringify(result).includes('private'))
  for(const delta of [{schema:'other'},{capture_mode:'site'},{frame:{units:'mm',up_axis:'Z'}},{id:'bad'},{dimensions:{}},{scale:{max_error_m:-1}}])
    assert.throws(()=>lib.scanSummary({...src,...delta}))
})

test('GLB preview reads Y-up binary heights independently of metadata',async()=>{
  const bytes=await lib.geometryGLB(lib.referenceBox([125,60,24])).arrayBuffer()
  const cloud=lib.scanPoints(bytes)
  assert.ok(Math.abs(cloud.heightMM-24)<.001)
  assert.equal(cloud.points.length,36)
  assert.throws(()=>lib.scanPoints(bytes.slice(0,-2)))
  assert.throws(()=>lib.scanPoints(new ArrayBuffer(8)))
})

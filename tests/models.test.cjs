const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const {validateBytes}=require('gltf-validator')
const make=vm.runInNewContext(fs.readFileSync('workshop-geometry.js','utf8')+'\nworkshopGLB',{Blob,TextEncoder})
for(const layout of ['A','B'])test('Workshop '+layout+' exports in metres with named fittings',async()=>{
  const plan=require('../'+layout+'.json')
  for(const clear of [false,true]){
    const bytes=Buffer.from(await make(plan,true,clear).arrayBuffer())
    const report=await validateBytes(bytes)
    assert.equal(report.issues.numErrors,0,JSON.stringify(report.issues.messages.slice(0,4)))
    assert.equal(report.issues.numWarnings,0,JSON.stringify(report.issues.messages.slice(0,4)))
    const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
    assert.equal(doc.nodes.length,1+Object.keys(plan.assets).length-Number(clear))
    for(const [name,{bounds:[x,y,w,d]}] of Object.entries(plan.assets)){
      const node=doc.nodes.find(n=>n.name===name)
      if(clear&&name==='folding capture table'){assert.equal(node,undefined);continue}
      const box=doc.accessors[doc.meshes[node.mesh].primitives[0].attributes.POSITION]
      if(['test bench','intake counter','conference table','folding capture table'].includes(name)){
        for(const [actual,expected] of [[box.min[0],x],[box.min[2],y],[box.max[0],x+w],[box.max[2],y+d]])
          assert.ok(Math.abs(actual*100-expected)<.001,name+' footprint')
      }
    }
  }
})

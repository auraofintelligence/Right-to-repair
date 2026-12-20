'use strict'
// All footprint coordinates come from the two plans, in cm. Heights and equipment
// details are proposed. X runs along the shell, Y across it and Z points up.
// Enclosed filament printer, shown cut away at the front. Dimensions in cm.
// The standalone view and removable table configuration use the same parts.
function printerGeometry(x=0,y=0,z=0){
  const faces=[]
  const black=0x122633,slate=0x3c5b6b,mint=0x41dcca,white=0xdcebe8,
    amber=0xffb33a,silver=0x9ebabf
  let part='Enclosure'
  function solid(bottom,top,colour){
    const add=points=>faces.push({part,colour,points:points.map(([a,b,c])=>[a+x,b+y,c+z])})
    add(top);add([...bottom].reverse())
    bottom.forEach((p,i)=>{
      const j=(i+1)%bottom.length
      add([p,bottom[j],top[j],top[i]])
    })
  }
  function box(a,b,c,w,d,h,colour){
    const ring=k=>[[a,b,k],[a+w,b,k],[a+w,b+d,k],[a,b+d,k]]
    solid(ring(c),ring(c+h),colour)
  }
  function axle(a,b,c,r,length,colour,axis=0){
    const ring=k=>Array.from({length:32},(_,n)=>{
      const angle=n*Math.PI/16,u=r*Math.cos(angle),v=r*Math.sin(angle)
      return axis===0?[a+k,b+u,c+v]:axis===1?[a+v,b+k,c+u]:[a+u,b+v,c+k]
    })
    solid(ring(0),ring(length),colour)
  }
  for(const a of [3,36])for(const b of [3,36]){
    axle(a,b,0,2,1.6,black,2)
    box(a-2,b-2,5,3,3,40,slate)
    box(a-1.6,b+.95,5,.55,.3,39,silver)
  }
  box(0,0,1.5,40,40,5.5,black)
  box(0,0,7,40,2,37,slate)
  box(0,0,43,40,40,2,black)
  box(1,1,45,38,38,.6,slate)
  box(4,4,45.6,32,32,.25,0x437785)
  box(1,39,42,38,1,1,mint)
  for(let i=0;i<12;i++)box(3+i*1.3,40,3,.7,.25,2.8,slate)
  for(let j=0;j<3;j++)box(39,1,8+j*12,1,36,1,slate)
  part='Print bed'
  for(const a of [6,33]){
    axle(a,6,7,.7,36,silver,2)
    axle(a,32,7,.6,36,silver,2)
  }
  box(5,6,12,30,29,2,slate)
  box(6,7,14,28,27,.6,0xc08c55)
  for(let i=0;i<10;i++){
    box(6+i*3,7,14.6,.075,27,.04,white)
    box(6,7+i*3,14.6,28,.075,.04,white)
  }
  part='Gantry and hot end'
  for(const a of [4,36])axle(a,2,31,.8,34,silver,1)
  for(const t of [29,33])axle(3,20,t,.68,34,silver)
  box(16,16,26,9,9,10,white)
  box(16,25,26,9,.5,1.6,amber)
  axle(20.5,25,31.5,3.4,.65,black,1)
  axle(20.5,25.7,31.5,1,.35,mint,1)
  for(let i=0;i<6;i++)box(17+i*1.3,26.1,29,.35,.2,5,slate)
  axle(20.5,21,24,1.6,2,slate,2)
  axle(20.5,21,22,.55,2,amber,2)
  part='Filament spool'
  axle(-9,19,24,1.6,12,slate)
  axle(-8,19,24,9,7,amber)
  for(const n of [-8.7,-1.7])axle(n,19,24,10,.9,black)
  axle(-9,19,24,3,.4,silver)
  for(let i=0;i<10;i++)axle(-9,19+6*Math.sin(i*.628),24+6*Math.cos(i*.628),1.45,.4,amber)
  part='Control panel'
  box(22,40,2,16,2,8,slate)
  box(23,42,3,10,.4,6,black)
  for(let i=0;i<3;i++)box(24,42.4,4+i*1.6,4+i*1.5,.2,.6,i===1?white:mint)
  axle(35.5,42,6,1.5,1.4,amber,1)
  return faces
}

function workshopGeometry(plan,partitions,clearStudio,printing=false) {
  const faces=[]
  let part=''
  const ink=0x213e4b,steel=0x527181,white=0xf0f4ef,wood=0xefba7b,teal=0x13978b,
    gold=0xffaf38,navy=0x132936,rust=0xe8663e
  function solid(bottom,top,colour) {
    const face=points=>faces.push({points,colour,part})
    face(top)
    face([...bottom].reverse())
    for(let i=0;i<bottom.length;i++){
      const j=(i+1)%bottom.length
      face([bottom[i],bottom[j],top[j],top[i]])
    }
  }
  function box(x,y,z,w,d,h,c){
    const ring=t=>[[x,y,t],[x+w,y,t],[x+w,y+d,t],[x,y+d,t]]
    solid(ring(z),ring(z+h),c)
  }
  function drum(x,y,z,r,h,c,n=16){
    const ring=t=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),t])
    solid(ring(z),ring(z+h),c)
  }
  const [W,D]=plan.footprint
  box(-4,-4,-25,W+8,D+8,20,ink)
  box(-4,-4,-6,W+8,D+8,4,0x76a6ae)
  const floors={meeting:0x98b7ca,studio:0x8ccebc,common:0xf2daaa,workshop:0x76b3b5,preparation:0xc0c7c5,
    rework:0xe09873,store:0x8ea7a9,kitchen:0xd9cab4,washroom:0xd1e5ea}
  for(const [room,[x,y,w,d]] of Object.entries(plan.rooms)){
    box(x,y,-2,w,d,2,floors[room])
    for(let a=50;a<w;a+=50)box(x+a,y,0,.8,d,.12,0x8babb0)
    for(let a=50;a<d;a+=50)box(x,y+a,0,w,.8,.12,0x8babb0)
  }
  if(partitions)for(const [x,y,u,v] of plan.walls){
    const exterior=x===u?(x===0||x===W):(y===0||y===D)
    const a=Math.min(x,u)-(x===u?4:0),b=Math.min(y,v)-(y===v?4:0)
    const w=Math.abs(x-u)||8,d=Math.abs(y-v)||8,h=y===0&&v===0?136:exterior?42:66
    box(a,b,0,w,d,h,white)
    box(a,b,h,w,d,3,exterior?teal:steel)
    box(a-.2,b-.2,0,w+.4,d+.4,9,steel)
  }
  for(const [name,{bounds:[x,y,w,d]}] of Object.entries(plan.assets)){
    if(clearStudio&&name==='folding capture table')continue
    part=name
    const b=(i,j,k,l,m,n,c)=>box(x+i,y+j,k,l,m,n,c)
    const cyl=(i,j,k,r,h,c)=>drum(x+i,y+j,k,r,h,c)
    function legs(height){
      for(const i of [4,w-9])for(const j of [4,d-9])b(i,j,0,5,5,height,ink)
      b(0,0,height,w,d,6,wood)
    }
    function display(i,j,width,back=false){
      const front=back?j-.5:j+5
      b(i+width*.27,j-6,84,width*.46,17,2,ink)
      b(i+width/2-2,j,86,4,4,19,steel)
      b(i,j,94,width,5,width*.6,navy)
      b(i+2,front,96,width-4,.6,width*.6-4,back?0xff9976:0x1e6e80)
      for(let a=0;a<4;a++)b(i+6,front+(back?-.5:.5),101+a*4,Math.min(width-11,10+a*5),.7,1.4,0x8cffe5)
    }
    function drawers(n,m,h){
      b(0,0,0,w,d,h,ink)
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const c=[teal,0x488d99,0x83b6bc,gold][(i+j)%4]
        const l=w/n,t=h/m
        b(i*l+1,-2,j*t+1,l-2,3,t-2,c)
        b(i*l+l*.3,-3,j*t+t*.5,l*.4,2,3,white)
      }
      b(0,0,h,w,d,4,wood)
    }
    if(name==='test bench'){
      legs(78)
      b(0,0,84,w,5,83,ink)
      for(let i=0;i<15;i++)b(9+i*18,5,145,12,10,14,i%4===0?gold:0x50bdaf)
      b(0,2,142,w,15,3,steel)
      for(let i=0;i<8;i++)b(106+i*9,6,108,4,4,19,i%2?gold:rust)
      b(7,23,84,w-14,50,1,teal)
      display(12,16,64)
      b(17,53,85,54,16,3,ink)
      for(let i=0;i<4;i++)b(20,55+i*3,88,46,1,.5,0xbac9bb)
      b(88,26,85,54,27,30,white)
      b(92,53,89,29,1,22,navy)
      for(let i=0;i<14;i++)b(94+1.8*i,54,99+5*Math.sin(i),1.9,1,2,0x74f7bf)
      for(let i=0;i<3;i++)b(126,53,89+8*i,9,3,5,i===1?gold:steel)
      b(155,39,85,44,27,1.5,0x085344)
      for(let i=0;i<6;i++)b(157+6*i,42,87,4,9,2,navy)
      // Oscilloscope grid, plated board contacts and two flexible meter leads.
      for(let i=0;i<8;i++)b(94+i*3.6,54,90,.22,.15,20,steel)
      for(let i=0;i<5;i++)b(93,54,91+i*4,27,.15,.22,steel)
      for(let i=0;i<19;i++)b(158+i*2,63,86.5,1,3,.35,gold)
      for(let i=0;i<6;i++){
        for(const j of [41,51])for(let n=0;n<3;n++)b(157+i*6+n*1.4,j,86.5,.8,1.4,.55,white)
        cyl(187+i*1.7,58,86.5,.75,3,steel)
      }
      for(const [tint,offset] of [[rust,0],[navy,4]]){
        for(let i=0;i<=44;i++){
          const t=i/44
          cyl(211+offset-26*t,62+offset+8*Math.sin(Math.PI*t),89-1.5*t,.65,.95,tint)
        }
        b(181+offset,54+offset,89,1.8,9,1.6,tint)
        b(181.5+offset,50+offset,89,.6,4,1,white)
      }
      b(163,56,86,20,5,3,gold)
      b(207,38,85,14,26,4,gold)
      b(209,40,89,10,7,1,navy)
      cyl(214,55,89,4,2,ink)
      for(const i of [81,247]){
        cyl(i,12,84,3,58,white)
        b(i-2,10,140,4,42,4,white)
        b(i-17,47,137,34,8,6,0xffe9a7)
      }
      b(232,20,85,37,26,31,steel)
      b(235,46,98,30,1,14,navy)
      b(237,47,102,21,1,5,0x8ff7ae)
    }else if(name.startsWith('stool')){
      cyl(21,21,0,18,4,ink);cyl(21,21,4,4,50,steel);cyl(21,21,52,20,9,gold)
    }else if(/seat|chair/.test(name)){
      legs(38);b(0,0,42,w,d,6,teal);b(0,y<100||y>400?0:d-5,47,w,5,38,teal)
    }else if(name==='parts drawers'){
      b(0,0,0,w,d,124,steel)
      for(let i=0;i<5;i++)for(let j=0;j<6;j++){
        b(-3,2+i*24,4+j*20,4,21,17,j%3?teal:gold)
        b(-4,6+i*24,9+j*20,2,12,5,white)
      }
      b(0,0,124,w,d,4,wood)
    }else if(name==='locked shelves')drawers(4,4,110)
    else if(name==='video screen'){
      b(0,0,74,w,d,77,navy);b(w,4,78,1,d-8,69,0x389aa1)
      for(let i=0;i<3;i++)b(w+1,12+37*i,93,1,31,35,0x96dfdb)
    }else if(name==='camera')b(0,0,153,w,d,8,ink)
    else if(name==='local extraction'){
      b(0,0,0,w,d,89,steel);cyl(w/2,d/2,88,13,60,ink)
      b(-60,d/2-7,140,84,14,15,steel);cyl(-54,d/2,119,15,24,ink)
    }else if(name==='WC'){
      b(0,d-22,0,w,22,80,white);cyl(w/2,25,0,21,43,white);cyl(w/2,25,43,15,1,steel)
    }else if(name==='kitchenette'||name==='basin'){
      drawers(name==='basin'?1:3,1,80)
      b(8,8,84,48,35,2,steel);b(14,13,86,36,25,1,0xacc3c0);b(24,45,84,4,4,19,ink);b(24,34,102,4,15,3,ink)
    }else{
      legs(78)
      if(name==='intake counter'){
        b(6,6,0,w-12,d-12,77,0x327e81);b(5,7,84,w-10,42,2,white)
        b(9,74,84,50,62,6,ink);b(12,77,90,44,56,1,0x547a88)
      }else if(name==='conference table'){
        b(54,28,84,46,28,2,steel);b(54,52,86,46,3,28,ink)
        cyl(130,40,84,7,5,ink)
      }else if(name==='rework station'){
        b(8,8,84,w-16,d-16,1,teal);display(12,52,48,true)
        b(78,20,85,22,30,21,ink);cyl(89,34,106,7,6,gold)
        b(110,13,85,19,48,5,steel)
      }else if(name==='folding capture table'){
        if(printing){
          for(const f of printerGeometry(x+76,y+3,84))faces.push({...f,part})
          continue
        }
        b(36,6,84,96,38,2,white);cyl(85,26,86,16,4,teal);b(82,1,84,6,5,61,ink)
        b(82,1,144,6,27,6,steel);b(78,19,136,14,15,10,navy)
        cyl(85,26,132,5,4,steel);cyl(85,26,131,4,1,navy)
        for(const i of [39,126]){cyl(i,22,86,2,37,steel);b(i-2,10,117,4,25,6,0xffedbf)}
        for(let i=0;i<16;i++)cyl(85+14*Math.cos(i*.393),26+14*Math.sin(i*.393),90,.65,.2,white)
        b(79,20,90,12,12,7,gold);b(81,22,97,8,8,.4,navy)
      }else if(name==='cleaning bench'){
        b(6,7,84,w-12,d-14,5,steel);b(9,10,89,w-18,d-20,1,0x9dc6ce)
      }
    }
  }
  return faces
}

// GLB export uses the same faces as the viewer. The local plan is in centimetres
// with Z up. Swapping Y/Z for glTF reverses winding, so reverse each triangle.
function workshopGLB(plan,partitions=true,clearStudio=false,printing=false){
  return geometryGLB(workshopGeometry(plan,partitions,clearStudio,printing),plan.id,{partitions,clearStudio,printing:printing&&!clearStudio})
}
function geometryGLB(faces,name=faces[0].part,options={}){
  const groups=new Map()
  for(const {part,colour,points} of faces){
    const name=part||'Shell and floors'
    if(!groups.has(name))groups.set(name,[])
    const linear=[colour>>16,colour>>8&255,colour&255].map(n=>{
      const v=n/255
      return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
    })
    for(let i=2;i<points.length;i++){
      for(const [x,y,z] of [points[0],points[i],points[i-1]])
        groups.get(name).push(x/100,z/100,y/100,...linear)
    }
  }
  const doc={
    asset:{version:'2.0',generator:'Right to Repair',copyright:'Luke Nathan Hayes / Strange But True / Aura of Intelligence'},
    scene:0,scenes:[{name,nodes:[],extras:{status:'Illustrative model',...options}}],
    nodes:[],meshes:[],bufferViews:[],accessors:[],buffers:[],
    materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.85}}]
  }
  const chunks=[]
  let bytes=0
  for(const [name,values] of groups){
    const data=new Float32Array(values),index=chunks.length,attr=doc.accessors.length
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
    for(let i=0;i<data.length;i+=6)for(let j=0;j<3;j++){
      min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j])
    }
    doc.scenes[0].nodes.push(index)
    doc.nodes.push({mesh:index,name})
    doc.meshes.push({name,primitives:[{attributes:{POSITION:attr,COLOR_0:attr+1},material:0}]})
    doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:data.byteLength,byteStride:24,target:34962})
    const accessor={bufferView:index,componentType:5126,count:data.length/6,type:'VEC3'}
    doc.accessors.push({...accessor,min,max},{...accessor,byteOffset:12})
    chunks.push(data);bytes+=data.byteLength
  }
  doc.buffers.push({byteLength:bytes})
  const json=new TextEncoder().encode(JSON.stringify(doc))
  const padding=new Uint8Array((4-json.length%4)%4).fill(32)
  const size=json.length+padding.length
  return new Blob([new Uint32Array([0x46546c67,2,28+size+bytes,size,0x4e4f534a]),
    json,padding,new Uint32Array([bytes,0x004e4942]),...chunks],{type:'model/gltf-binary'})
}

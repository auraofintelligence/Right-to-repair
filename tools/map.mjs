// Package one north-up WMS mosaic. No retouching or inferred geography.
import sharp from 'sharp'
import {readFileSync,existsSync} from 'node:fs'
const tiles=[]
for(let row=0;row<8;row++)for(let col=0;col<4;col++){
  const west=153.355+col*.055,north=-27.37-row*.04875
  const bbox=[north-.04875,west,north,west+.055].map(n=>+n.toFixed(5))
  const url='https://ows.dea.ga.gov.au/?service=WMS&version=1.3.0&request=GetMap&layers=ga_s2_tidal_composites_cyear_3&styles=high_true&crs=EPSG:4326&width=512&height=512&format=image/png&time=2024-01-01&bbox='+bbox
  const file=process.argv[2]+'/rtr-dea-'+row+'-'+col+'.png'
  const input=process.argv[2]&&existsSync(file)?readFileSync(file):Buffer.from(await (await fetch(url)).arrayBuffer())
  const info=await sharp(input).metadata()
  if(info.width!==512||info.height!==512)throw Error('Map tile unavailable')
  tiles.push({input,left:512*col,top:512*row})
}
await sharp({create:{width:2048,height:4096,channels:3,background:'#06141b'}})
  .composite(tiles).webp({quality:88}).toFile('minjerribah.webp')

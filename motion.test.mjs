import {tracker} from './motion.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const points=[[50,30],[90,30],[70,48],[70,68],[70,100]].map(([x,y])=>({x,y}))
function frame(head=0,closed=false,body=0,mouth=false){
 const img=new Uint8Array(160*120).fill(140)
 points.forEach(({x,y},i)=>{
   for(let j=-8;j<=8;j++)for(let k=-8;k<=8;k++){
     const normal=((j+7)*(k+4)+i*3)%7<3
     const changed=(closed && i<2)||(mouth && i===3)
     img[(y+j)*160+x+k+(i===4?body:head)]=normal!==changed?42:230
   }
 })
 return img
}
test('Translation, mouth motion and synchronous eye transients',()=>{
 const tr=tracker(160,120,points,frame())
 for(let i=0;i<30;i++)tr.sample(frame(Math.min(i,6),i===8||i===9,Math.min(i,4),i===12),i/20)
 assert.deepEqual(tr.stats.events,[.4])
 assert.equal(tr.stats.head,3.75)
 assert.equal(tr.stats.body,2.5)
 assert.equal(tr.stats.mouth,1)
})
test('Occlusion and slow closure are excluded',()=>{
 const tr=tracker(160,120,points,frame())
 for(let i=0;i<30;i++)tr.sample(frame(0,i<20),i/20)
 assert.equal(tr.sample(new Uint8Array(160*120),2),null)
 assert.equal(tr.stats.events.length,0)
 assert.throws(()=>tracker(160,120,points,new Uint8Array(160*120)),/contrast/)
})
test('Optional brow regions report texture change and reject blank reference areas',()=>{
 const still=frame()
 const test=tracker(160,120,points,still)
 const changed=still.slice()
 for(let y=16;y<23;y++)for(let x=44;x<56;x++)changed[y*160+x]=255-still[y*160+x]
 test.sample(changed,1)
 assert.ok(test.stats.brow>.1)
 const low=frame()
 for(let y=0;y<=22;y++)low.fill(140,y*160,(y+1)*160)
 const upper=tracker(160,120,points,low)
 upper.sample(low,1)
 assert.equal(upper.stats.brow,null)
})

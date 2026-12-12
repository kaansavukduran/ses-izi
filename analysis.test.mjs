import test from 'node:test'
import assert from 'node:assert/strict'
import {frameReader,analyze} from './analysis.js'
const sr=16000
const tone=(hz,n=sr)=>Float32Array.from({length:n},(_,i)=>.25*Math.sin(2*Math.PI*hz*i/sr))
function measure(...channels){
  const reader=frameReader()
  reader.push(channels,sr,0)
  reader.flush()
  return analyze(reader.frames)
}
for(const hz of [100,180,300])test(hz+' Hz tone',()=>{
  const row=measure(tone(hz)).rows[0]
  assert(Math.abs(row.hz-hz)<1)
  assert.equal(row.score,null)
})
test('Opposite polarity stereo retains energy and pitch',()=>{
  const left=tone(180),right=left.map(v=>-v)
  const row=measure(left,right).rows[0]
  assert(Math.abs(row.hz-180)<1)
  assert(Math.abs(row.db-measure(left).rows[0].db)<.01)
})
test('350 ms silence threshold across the segment boundary',()=>{
  for(const duration of [.30,.35]){
    const signal=tone(180,10*sr)
    signal.fill(0,4.8*sr,(4.8+duration)*sr)
    const result=measure(signal)
    assert.equal(result.pauses,duration>=.35?1:0)
    if(duration>=.35){
      assert(Math.abs(result.rows[0].sil-4)<.01)
      assert(Math.abs(result.rows[1].sil-3)<.01)
    }
  }
})
test('Aperiodic noise has no pitch and silence cannot receive a score',()=>{
  let state=13
  const noise=Float32Array.from({length:sr},()=>((state=state*16807%2147483647)/2147483647-.5))
  assert.equal(measure(noise).rows[0].hz,null)
  assert.throws(()=>measure(new Float32Array(sr)),/empty/)
})
test('Full blocks alone contribute to the baseline',()=>{
  const signal=tone(180,16*sr)
  const report=measure(signal)
  assert.deepEqual(report.rows.map(r=>r.score),[0,0,0,null])
})

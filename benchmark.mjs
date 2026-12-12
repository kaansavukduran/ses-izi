// Run each duration in a fresh process to separate peak RSS measurements.
import {frameReader, analyze} from './analysis.js'
import assert from 'node:assert/strict'
const seconds=Number(process.argv[2])*60
assert(Number.isInteger(seconds) && seconds>0)
const sr=16000
const signal=Float32Array.from({length:sr},(_,i)=>.25*Math.sin(2*Math.PI*180*i/sr))
const reader=frameReader(),start=performance.now()
for(let t=0;t<seconds;t++)reader.push([signal],sr,t)
reader.flush()
const report=analyze(reader.frames)
assert.equal(report.rows.length,seconds/5)
assert(report.rows.every(r=>r.score===0))
console.log({minutes:seconds/60,seconds:(performance.now()-start)/1000,peakMiB:process.resourceUsage().maxRSS/1024})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pulses,transcript} from './speech.js'
test('Turkish case, punctuation and phrases',()=>{
 const r=transcript('İşte işte işte. Ben de ben de ben de',30)
 assert.equal(r.wpm,18)
 assert.deepEqual(r.hits.map(h=>[h.phrase,h.times]),[['işte',3],['ben de',3]])
})
test('Subtitle timestamps, tags and invalid times',()=>{
 const s='00:00:03.000 --> 00:00:05.000\n<b>So</b>, so'
 for(const input of ['WEBVTT\n\n'+s,'1\r\n'+s.replaceAll('.',',')]){
   assert.equal(transcript(input,6,'en').hits[0].start,3)
 }
 assert.throws(()=>transcript(s,2))
 assert.throws(()=>transcript('1\n1 --> 3\nfoo',5))
 assert.throws(()=>transcript('!!',6))
})
test('Rhythm is independent from text and ignores constant levels',()=>{
 const data=levels=>({length:levels.length, values:levels.flatMap((d,i)=>[i*.05,.05,d,0])})
 assert.deepEqual(pulses(data([-10,-10,-10]),-40),[])
 assert.equal(pulses(data([-60,-15,-25,-50,-20,-30]),-40).length,2)
})

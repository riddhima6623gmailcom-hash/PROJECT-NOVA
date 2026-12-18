import test from 'node:test';
import assert from 'node:assert/strict';
import { monoPCM } from '../app/founder/fast-render.ts';
import { muxWebM } from '../app/founder/webm.ts';

test('Resampling stereo and concatenating scenes preserves audio duration',()=>{
 const channel = [[0,1,0,-1],[0,1,0,-1]].map(a=>Float32Array.from(a));
 const audio={sampleRate:4,length:4,duration:1,numberOfChannels:2,getChannelData:i=>channel[i]};
 const {data,counts}=monoPCM([audio,audio],8);
 assert.deepEqual(counts,[8,8]);assert.equal(data.length,16);
 assert.deepEqual([...data.slice(0,4)],[0,.5,1,.5]);
 assert.deepEqual([...data.slice(0,8)],[...data.slice(8)]);
});
test('WebM builder rejects missing tracks and emits both codecs when present',async()=>{
 const frame={track:1,timestamp:0,key:true,data:Uint8Array.of(1,2,3)};
 const voice={track:2,timestamp:0,key:true,data:Uint8Array.of(4,5,6)};
 assert.throws(()=>muxWebM([frame],1280,720,6,1000));
 const blob=muxWebM([voice,frame],1280,720,6,1000);
 const raw=Buffer.from(await blob.arrayBuffer());
 assert.equal(blob.type,'video/webm');
 assert.equal(raw.subarray(0,4).toString('hex'),'1a45dfa3');
 assert.ok(raw.includes('V_VP8'));assert.ok(raw.includes('A_OPUS'));
});

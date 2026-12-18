/** Small, dependency-free WebM container writer for VP8 + mono Opus.
 * Timestamps in microseconds from WebCodecs, WebM timebase 1 ms.
 * Clusters start at video keyframes and include cues for seeking.
 */
export type Packet={track:1|2;timestamp:number;key:boolean;data:Uint8Array<ArrayBuffer>};
type Bytes=Uint8Array<ArrayBuffer>;
const encoder=new TextEncoder();
const bytes=(...s:number[]):Bytes=>new Uint8Array(s);
function cat(parts:Bytes[]):Bytes{const out=new Uint8Array(parts.reduce((n,p)=>n+p.byteLength,0));let offset=0;for(const p of parts){out.set(p,offset);offset+=p.byteLength;}return out;}
function hex(id:number):Bytes{let s=id.toString(16);if(s.length%2)s='0'+s;return new Uint8Array(s.match(/../g)!.map(x=>parseInt(x,16)));}
function uint(value:number,min=1):Bytes{if(!Number.isSafeInteger(value)||value<0)throw Error('Invalid WebM integer');let n=Math.max(min,Math.ceil(Math.log2(value+1)/8));n=Math.max(1,n);const b=new Uint8Array(n);for(let i=n-1;i>=0;i--){b[i]=value%256;value=Math.floor(value/256);}return b;}
function size(value:number):Bytes{for(let n=1;n<=8;n++){if(value<2**(7*n)-1){const b=uint(value,n);b[0]|=1<<(8-n);return b;}}throw Error('WebM element too large');}
function el(id:number,...children:Bytes[]):Bytes{const body=cat(children);return cat([hex(id),size(body.length),body]);}
function n(id:number,val:number,min=1){return el(id,uint(val,min));}
function str(id:number,val:string){return el(id,encoder.encode(val));}
function f(id:number,val:number){const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,val);return el(id,b);}
function block(p:Packet,base:number){const ts=Math.round(p.timestamp/1000)-base;if(ts<-32768||ts>32767)throw Error('Invalid WebM block time');const h=bytes(0x80|p.track,0,0,p.key?0x80:0);new DataView(h.buffer).setInt16(1,ts);return el(0xa3,h,p.data);}
function opusHead(description?:Bytes):Bytes {
  if(description&&description.length>=19&&new TextDecoder().decode(description.subarray(0,8))==='OpusHead'&&description[9]===1)return description;
  const header=new Uint8Array(19);header.set(encoder.encode('OpusHead'));header[8]=1;header[9]=1;
  const d=new DataView(header.buffer);d.setUint16(10,312,true);d.setUint32(12,48000,true);return header;
}
export function muxWebM(packets:Packet[],width:number,height:number,fps:number,durationMs:number,description?:Bytes):Blob{
  if(!packets.some(p=>p.track===1&&p.key)||!packets.some(p=>p.track===2)||!Number.isFinite(durationMs)||durationMs<=0)throw Error('Empty video or audio track');
  const header=el(0x1a45dfa3,n(0x4286,1),n(0x42f7,1),n(0x42f2,4),n(0x42f3,8),str(0x4282,'webm'),n(0x4287,4),n(0x4285,2));
  const info=el(0x1549a966,n(0x2ad7b1,1_000_000),str(0x4d80,'NOVA'),str(0x5741,'NOVA Video Factory'),f(0x4489,durationMs));
  const head=opusHead(description);const preSkip=new DataView(head.buffer,head.byteOffset,head.byteLength).getUint16(10,true);
  const video=el(0xae,n(0xd7,1),n(0x73c5,1),n(0x83,1),n(0x9c,0),str(0x86,'V_VP8'),n(0x23e383,Math.round(1e9/fps)),el(0xe0,n(0xb0,width),n(0xba,height)));
  const audio=el(0xae,n(0xd7,2),n(0x73c5,2),n(0x83,2),n(0x9c,0),str(0x86,'A_OPUS'),el(0x63a2,head),n(0x56aa,Math.round(preSkip*1e9/48000)),n(0x56bb,80_000_000),el(0xe1,f(0xb5,48000),n(0x9f,1)));
  const tracks=el(0x1654ae6b,video,audio);
  // Sort chronologically; video keyframes precede audio at identical timestamps.
  const ordered=[...packets].sort((a,b)=>a.timestamp-b.timestamp||a.track-b.track);
  const clusters:Bytes[]=[],cueData:{time:number;offset:number}[]=[];
  let cluster:Packet[]=[],base=0,offset=info.length+tracks.length;
  function flush(){
    if(!cluster.length)return;
    const firstKey=cluster.find(p=>p.track===1&&p.key);
    if(firstKey)cueData.push({time:Math.round(firstKey.timestamp/1000),offset});
    const b=el(0x1f43b675,n(0xe7,base),...cluster.map(p=>block(p,base)));
    clusters.push(b);offset+=b.length;cluster=[];
  }
  for(const p of ordered){
    const ms=Math.max(0,Math.round(p.timestamp/1000));
    if(cluster.length&&((p.track===1&&p.key&&ms-base>=1000)||ms-base>30000))flush();
    if(!cluster.length)base=ms;
    cluster.push(p);
  }
  flush();
  // Cues positions relative to Segment payload (not file offset).
  const cues=el(0x1c53bb6b,...cueData.map(c=>el(0xbb,n(0xb3,c.time),el(0xb7,n(0xf7,1),n(0xf1,c.offset)))));
  const length=info.length+tracks.length+clusters.reduce((s,p)=>s+p.length,0)+cues.length;
  return new Blob([header,hex(0x18538067),size(length),info,tracks,...clusters,cues],{type:'video/webm'});
}

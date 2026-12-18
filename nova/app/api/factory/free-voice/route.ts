import { NextResponse } from 'next/server';
import ESpeak from 'espeak-ng';
export const maxDuration=30;
export async function POST(req:Request){
 try{
  const auth=req.headers.get('authorization'),url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!auth?.startsWith('Bearer ')||!url||!key)return NextResponse.json({error:'Founder login required'},{status:401});
  const check=await fetch(url+'/rest/v1/rpc/nova_founder_stats',{method:'POST',headers:{apikey:key,Authorization:auth,'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!check.ok)return NextResponse.json({error:'Founder access denied'},{status:403});
  const {text,phonemes}=await req.json();
  if(typeof text!=='string'||!text.trim()||text.length>2500)return NextResponse.json({error:'Invalid narration'},{status:400});
  if(phonemes===true){
    const engine=await ESpeak({arguments:['-q','-v','hi','--ipa=3','--phonout','/nova-phonemes','--',text]});
    const ipa=new TextDecoder().decode(engine.FS.readFile('/nova-phonemes')).trim();
    if(!ipa)return NextResponse.json({error:'Pronunciation preparation failed'},{status:422});
    return NextResponse.json({phonemes:ipa});
  }
  const espeak=await ESpeak({arguments:['-v','hi','-s','165','-w','/nova.wav','--',text]});
  const wav=espeak.FS.readFile('/nova.wav');
  if(wav.length<44||wav.length>4300000)return NextResponse.json({error:'Narration too long or invalid; split scene'},{status:422});
  return new Response(new Uint8Array(wav),{headers:{'Content-Type':'audio/wav','Cache-Control':'no-store'}});
 }catch{ return NextResponse.json({error:'Free Hindi voice synthesis failed'},{status:500});}
}


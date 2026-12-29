"""Local demo for Indic Tiny TTS: Hindi (Sulabh Katiyar), Rasa (AI4Bharat).
Model CC BY 4.0, Vocos MIT, runtime math adapted from author's MIT onnx_infer.py.
No network service or credentials. Input restricted to supported Devanagari.
"""
import pathlib, json, unicodedata, re, wave, time, sys
import numpy as np
import onnxruntime as ort
# The renderer is local; disable optional platform telemetry before loading any model.
ort.disable_telemetry_events()
if len(sys.argv)<3: raise SystemExit('Usage: MODEL_DIR OUTPUT_DIR')
root=pathlib.Path(sys.argv[1]); output=pathlib.Path(sys.argv[2]);output.mkdir(parents=True,exist_ok=True)
import hashlib
manifest=json.loads((root/"onnx/onnx_manifest.json").read_text())
for item in manifest["graphs"].values():
    data=(root/item["file"]).read_bytes()
    if hashlib.sha256(data).hexdigest()!=item["sha256"]: raise ValueError("Model checksum mismatch: "+item["file"])
cfg=json.loads((root/'config.json').read_text())
vocab={s[2:]:i for i,s in enumerate(cfg['vocab']['symbols']) if s.startswith('c:')}
so=ort.SessionOptions();so.intra_op_num_threads=2;so.inter_op_num_threads=1
models={x:ort.InferenceSession(str(root/'onnx'/f'{x}.onnx'),sess_options=so,providers=['CPUExecutionProvider']) for x in ['text_encoder','flow_decoder','vocoder']}
def natural_chunks(text, science=False):
    """Keep complete sentences, splitting only unusually long comma clauses."""
    sentences=[s.strip() for s in re.findall(r'[^।!?\.]+[।!?\.]?',text) if s.strip()]
    chunks=[]
    for sentence in sentences:
        if len(sentence)>(145 if science else 180) and ',' in sentence:
            part=''
            for clause in re.findall(r'[^,]+,?',sentence):
                clause=clause.strip()
                if part and len(part+' '+clause)>(115 if science else 140):
                    chunks.append(part)
                    part=clause
                else:
                    part=(part+' '+clause).strip()
            if part:chunks.append(part)
        else:chunks.append(sentence)
    return chunks

def generate(text,voice,profile='standard'):
    text=unicodedata.normalize('NFC',text)
    pieces=[]
    chunks=[s.strip() for s in re.findall(r'[^।!?\.]+[।!?\.]?',text) if s.strip()]
    science=profile=='science-hinglish'
    natural=profile=='natural-hinglish' or science
    if natural:chunks=natural_chunks(text, science=science)
    for index,chunk in enumerate(chunks):
        chunk=chunk.strip()
        if not chunk:continue
        ids=[0]
        for char in chunk:
            if char not in vocab:raise ValueError('Unsupported character '+repr(char))
            ids.extend([vocab[char],0])
        def i(a):return np.asarray(a,dtype=np.int64)
        mu,logw,cond=models['text_encoder'].run(None,{'tokens':i([ids]),'token_lengths':i([len(ids)]),'language':i([1]),'speaker':i([2 if voice=='female' else 3]),'style':i([0])})
        durations=np.ceil(np.exp(logw[0,0])).astype(np.int32)
        n=int(durations.sum());pad=(n+1)//2*2
        if n<2 or n>5000:raise ValueError(f'Unexpected mel length {n}')
        m=np.zeros((1,100,pad),dtype=np.float32);m[0,:,:n]=np.repeat(mu[0],durations,axis=1)
        mask=np.zeros((1,1,pad),dtype=np.float32);mask[:,:,:n]=1
        rng=np.random.default_rng(int.from_bytes(hashlib.sha256(chunk.encode()).digest()[:4],'little'))
        x=rng.standard_normal(m.shape,dtype=np.float32)*np.float32(.667)
        steps=11 if science else 10 if natural else 6
        for step in range(steps):
            v=models['flow_decoder'].run(None,{'x':x,'mask':mask,'mu':m,'t':np.asarray([step/steps],dtype=np.float32),'cond':cond})[0]
            x=x+np.float32(1/steps)*v
        mel=x[:,:,:n]*np.float32(cfg['mel_stats'][1])+np.float32(cfg['mel_stats'][0])
        real,imag=models['vocoder'].run(None,{'mel':mel})
        spec=real[0].astype(np.float64)+1j*imag[0].astype(np.float64)
        window=0.5-.5*np.cos(2*np.pi*np.arange(1024)/1024)
        frames=np.fft.irfft(spec,n=1024,axis=0).T*window
        y=np.zeros(1024+256*(len(frames)-1));env=np.zeros_like(y)
        for j,frame in enumerate(frames):
            y[j*256:j*256+1024]+=frame;env[j*256:j*256+1024]+=window**2
        y=(y[512:-512]/np.maximum(env[512:-512],1e-11)).astype(np.float32)
        fade=min(240 if natural else 120,len(y)//2)
        if fade:
            ramp=np.linspace(0,1,fade,dtype=np.float32);y[:fade]*=ramp;y[-fade:]*=ramp[::-1]
        gap=2400 if index==len(chunks)-1 else 6720 if chunk.endswith('?') else 4800 if chunk.endswith('!') else 4080
        if natural:
            # Gently balance sentence levels without aggressive automatic gain.
            active=y[np.abs(y)>.008]
            rms=float(np.sqrt(np.mean(active**2))) if active.size else 0.
            if rms>1e-6:
                gain=float(np.clip(.12/rms,.85,1.18))
                y=y*min(gain,.90/max(float(np.max(np.abs(y))),1e-8))
            # A brief clause pause and a more intentional question pause.
            gap=2640 if index==len(chunks)-1 else 7920 if chunk.endswith('?') else 3360 if chunk.endswith(',') else 5280
            if science:
                # Let each scientific definition or question finish naturally.
                gap=2880 if index==len(chunks)-1 else 9120 if chunk.endswith('?') else 3600 if chunk.endswith(',') else 5760
        pieces.extend([y,np.zeros(gap,dtype=np.float32)])
    if not pieces:raise ValueError('No narration')
    y=np.concatenate(pieces);active=y[np.abs(y)>.008]
    rms=float(np.sqrt(np.mean(active**2))) if active.size else 0.
    peak=float(np.max(np.abs(y)))
    return y*min(2.,.84/max(peak,1e-8),.12/max(rms,1e-8))
def save(text,voice,out):
    t=time.monotonic();audio=generate(text,voice)
    # Leave headroom, avoid aggressive limiter or forced pitch shifts.
    peak=np.max(np.abs(audio));audio=audio*min(1.,.82/max(float(peak),1e-8))
    with wave.open(str(output/out),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes((audio*32767).astype('<i2').tobytes())
    print(out,'seconds',round(len(audio)/24000,2),'generation',round(time.monotonic()-t,2),flush=True)


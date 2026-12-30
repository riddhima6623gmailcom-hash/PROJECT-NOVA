"""Native Hindi/Gujarati narration with Mithi v2 Flash, Apache-2.0.
Model authors Oomni; Maya2-native, Kokoro-82M, indic-bert and misaki credits:
https://huggingface.co/Oomni/mithi-v2-flash. Local CPU inference, no paid API.
"""
import sys, os, re, unicodedata, pathlib, subprocess
import numpy as np
import torch
torch.set_num_threads(2)
torch.set_num_interop_threads(1)
root=pathlib.Path(sys.argv[1]).resolve()
sys.path.insert(0,str(root))
from run import Mithi
tts=Mithi(device="cpu")
def generate(text,lang):
    lang={"Mathematics":"hi","Social Science":"hi","English":"hi","Science":"hi","Hindi":"hi","Sanskrit":"hi","Gujarati":"gu"}.get(lang,lang)
    assert lang in ("hi","gu")
    voice="ahana" if lang=="hi" else "vasant"
    text=unicodedata.normalize("NFC",text)
    text=re.sub(r"\s+"," ",text).strip()
    # Preserve natural punctuation and native script. No Hindi transliteration.
    with torch.inference_mode():
        y=tts.synthesize(text,lang=lang,voice=voice)
    if hasattr(y,"detach"):y=y.detach().cpu().numpy()
    y=np.asarray(y,dtype=np.float32).reshape(-1)
    if len(y)<2400 or not np.isfinite(y).all():raise ValueError("Invalid native speech")
    active=y[np.abs(y)>.008]
    rms=float(np.sqrt(np.mean(active**2))) if active.size else 0.
    peak=float(np.max(np.abs(y)))
    if rms<.003 or peak<.015:raise ValueError("Silent native speech")
    # Gentle gain only; no pitch shift, no harsh amplification.
    y=y*min(1.4,.14/max(rms,1e-8),.82/max(peak,1e-8))
    fade=min(180,len(y)//2)
    ramp=np.linspace(0,1,fade,dtype=np.float32)
    y[:fade]*=ramp;y[-fade:]*=ramp[::-1]
    # Slower, pitch-preserving delivery and a gentle tail pause.
    raw=subprocess.check_output(["ffmpeg","-hide_banner","-loglevel","error","-f","f32le","-ar","24000","-ac","1","-i","pipe:0","-af","atempo=0.94","-f","f32le","pipe:1"],input=y.astype("<f4").tobytes())
    adjusted=np.frombuffer(raw,dtype="<f4").copy()
    if adjusted.size<2400 or not np.isfinite(adjusted).all():raise ValueError("Invalid paced speech")
    return np.concatenate([adjusted,np.zeros(6000,dtype=np.float32)])

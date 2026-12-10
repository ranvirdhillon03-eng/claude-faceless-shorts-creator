#!/usr/bin/env python3
"""
tts_piper.py — FREE local TTS backend for gen_voice.py in languages Kokoro lacks (e.g. German).

Piper (rhasspy/piper-voices, offline ONNX voices) speaks each line; faster-whisper then
force-times the words, and the script's OWN words are mapped onto those times (difflib), so
captions show exactly the scripted text, synced to the real audio.

Runs inside the repo's .venv (piper-tts + faster-whisper + soundfile); gen_voice.py calls it.

Input  (stdin, JSON): {"voice": "de_DE-thorsten-high", "speed": 1.0, "lang": "de",
                       "jobs": [{"text": "...", "out": "/abs/line-00.wav"}, ...]}
Output per job: <out> WAV + <out>.words.json  [{w, start, end}, ...]

Voices are downloaded on first use into .models/piper/ from huggingface.co/rhasspy/piper-voices
(e.g. de_DE-thorsten-high, de_DE-thorsten-medium, de_DE-kerstin-low, en_US-ryan-high).
"""
import difflib
import json
import os
import re
import subprocess
import sys
import urllib.request
import wave
import warnings

warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.path.join(ROOT, ".models", "piper")


def ensure_voice(voice):
    os.makedirs(MODELS, exist_ok=True)
    onnx = os.path.join(MODELS, voice + ".onnx")
    lang_region, name, quality = voice.split("-", 2)
    lang = lang_region.split("_")[0]
    base = f"https://huggingface.co/rhasspy/piper-voices/resolve/main/{lang}/{lang_region}/{name}/{quality}/"
    for f in (voice + ".onnx", voice + ".onnx.json"):
        p = os.path.join(MODELS, f)
        if not os.path.exists(p):
            print(f"    downloading {f} ...", file=sys.stderr)
            urllib.request.urlretrieve(base + f, p)
    return onnx


def norm(w):
    return re.sub(r"[^\wäöüß]", "", w.lower())


def map_words(script_text, heard, total):
    """Assign heard (whisper) times to the script's own words; interpolate the gaps."""
    sw = script_text.split()
    a = [norm(w) for w in sw]
    b = [norm(h["w"]) for h in heard]
    times = [None] * len(sw)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                times[i1 + k] = (heard[j1 + k]["start"], heard[j1 + k]["end"])
        elif tag == "replace" and j2 > j1:
            # spread the heard span over the script words (e.g. "achtmal" vs "acht mal")
            s, e = heard[j1]["start"], heard[j2 - 1]["end"]
            n = i2 - i1
            for k in range(n):
                times[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
    # interpolate unmatched words between known neighbours
    for i in range(len(sw)):
        if times[i] is None:
            prev_end = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
            nxt = next(((j, times[j][0]) for j in range(i + 1, len(sw)) if times[j]), (len(sw), total))
            gap_words = nxt[0] - i
            span = max(0.05, nxt[1] - prev_end)
            d = span / (gap_words + 0)
            times[i] = (prev_end, prev_end + d)
    return [{"w": w, "start": round(s, 3), "end": round(max(e, s + 0.05), 3)} for w, (s, e) in zip(sw, times)]


def main():
    req = json.load(sys.stdin)
    voice = req.get("voice", "de_DE-thorsten-high")
    speed = float(req.get("speed", 1.0))
    lang = req.get("lang") or voice.split("_")[0]

    import numpy as np
    import soundfile as sf
    from piper import PiperVoice, SynthesisConfig
    from faster_whisper import WhisperModel

    pv = PiperVoice.load(ensure_voice(voice))
    cfg = SynthesisConfig(length_scale=1.0 / speed)
    asr = WhisperModel(req.get("whisper", "small"), device="cpu", compute_type="int8")

    for job in req["jobs"]:
        out = job["out"]
        tts_text = job["text"]
        caption_text = job.get("caption", tts_text)
        with wave.open(out, "wb") as w:
            pv.synthesize_wav(tts_text, w, syn_config=cfg)
        a16 = out + ".16k.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-ar", "16000", "-ac", "1", a16], check=True)
        audio, _ = sf.read(a16, dtype="float32")
        os.remove(a16)
        total = len(audio) / 16000
        segs, _ = asr.transcribe(audio, language=lang, word_timestamps=True, initial_prompt=caption_text)
        heard = [{"w": x.word.strip(), "start": x.start, "end": x.end} for s in segs for x in (s.words or [])]
        words = map_words(caption_text, heard, total)
        with open(out + ".words.json", "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False)
        print(f"    piper[{voice}] -> {os.path.basename(out)}  ({len(heard)} heard / {len(words)} words)", file=sys.stderr)


if __name__ == "__main__":
    main()

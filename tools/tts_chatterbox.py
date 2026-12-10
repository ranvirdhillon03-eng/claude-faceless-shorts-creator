#!/usr/bin/env python3
"""
tts_chatterbox.py — FREE local EMOTIONAL TTS backend for gen_voice.py (English).

Chatterbox (Resemble AI, MIT licence) has an `exaggeration` knob for emotional intensity.
Each line is synthesized, faster-whisper times the words, and the script's own words are
mapped onto those times (same aligner as tts_piper). Lines whose transcript drifts from the
script (dropped / hallucinated words) are re-generated with a new seed, up to 4 tries; the
best attempt wins.

Runs inside .venv-cb (Python 3.11: chatterbox-tts, faster-whisper, soundfile, setuptools<81).
Setup: uv venv -p 3.11 .venv-cb && uv pip install -p .venv-cb chatterbox-tts faster-whisper
       soundfile "setuptools<81"

Input (stdin JSON): {"voice": "default" | "/abs/ref.wav", "speed": 1.0,
                     "jobs": [{"text": "...", "out": "/abs/line.wav", "caption": "..."}]}
Emotion via env: CB_EXAG (default 0.7), CB_CFG (default 0.35), CB_SEED (default 7).
"""
import difflib
import json
import os
import subprocess
import sys
import warnings

warnings.filterwarnings("ignore")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts_piper import map_words, norm  # noqa: E402


def main():
    req = json.load(sys.stdin)
    voice = req.get("voice", "default")
    speed = float(req.get("speed", 1.0))
    exag = float(os.environ.get("CB_EXAG", 0.7))
    cfg = float(os.environ.get("CB_CFG", 0.35))
    seed0 = int(os.environ.get("CB_SEED", 7))

    import numpy as np
    import soundfile as sf
    import torch
    import torchaudio as ta
    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel

    model = ChatterboxTTS.from_pretrained(device="cpu")
    ref = None if voice in ("default", "", None) else voice
    asr = WhisperModel(req.get("whisper", "small"), device="cpu", compute_type="int8")

    def hear(path):
        a16 = path + ".16k.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ar", "16000", "-ac", "1", a16], check=True)
        audio, _ = sf.read(a16, dtype="float32")
        os.remove(a16)
        segs, _ = asr.transcribe(audio, language="en", word_timestamps=True)
        return [{"w": x.word.strip(), "start": x.start, "end": x.end} for s in segs for x in (s.words or [])], len(audio) / 16000

    for job in req["jobs"]:
        out, text = job["out"], job["text"]
        caption = job.get("caption", text)
        best = None
        for attempt in range(4):
            torch.manual_seed(seed0 + attempt * 101)
            wav = model.generate(text, audio_prompt_path=ref, exaggeration=exag, cfg_weight=cfg)
            tmp = out + f".try{attempt}.wav"
            ta.save(tmp, wav, model.sr)
            # trim silence at both ends, optional tempo change
            filt = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
            if abs(speed - 1.0) > 1e-3:
                filt += f",atempo={speed}"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", filt, "-ar", "24000", tmp + ".t.wav"], check=True)
            os.replace(tmp + ".t.wav", tmp)
            heard, total = hear(tmp)
            score = difflib.SequenceMatcher(a=[norm(w) for w in text.split()], b=[norm(h["w"]) for h in heard]).ratio()
            if best is None or score > best[0]:
                if best:
                    os.remove(best[1])
                best = (score, tmp, heard, total)
            else:
                os.remove(tmp)
            if score >= 0.9:
                break
        score, tmp, heard, total = best
        os.replace(tmp, out)
        words = map_words(caption, heard, total)
        with open(out + ".words.json", "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False)
        print(f"    chatterbox -> {os.path.basename(out)}  match={score:.2f} tries={attempt+1}", file=sys.stderr)


if __name__ == "__main__":
    main()

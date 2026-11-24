#!/usr/bin/env python3
"""
tts_kokoro.py — FREE local TTS backend for gen_voice.py (Kokoro-82M, Apache-2.0).

Runs inside the repo's .venv (it needs torch + kokoro); gen_voice.py calls it as a
subprocess so the rest of the pipeline stays stdlib-only.

Input  (stdin, JSON): {"voice": "am_michael", "speed": 1.0,
                       "jobs": [{"text": "...", "out": "/abs/line-00.wav"}, ...]}
Output per job: <out> (24 kHz mono WAV) + <out>.words.json  [{w, start, end}, ...]
(word times are seconds in the raw clip, punctuation attached to its word).

Voice ids: the first letter picks the language/accent —
  a = American English (af_heart, af_bella, am_michael, am_fenrir, am_puck, ...)
  b = British English  (bf_emma, bm_george, bm_fable, ...)
  e = Spanish, f = French, i = Italian, p = Portuguese, h = Hindi, j = Japanese, z = Chinese
Full list: https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md
"""
import json
import sys
import warnings

warnings.filterwarnings("ignore")


def tokens_to_words(tokens, offset):
    """Kokoro tokens -> [{w,start,end}]; punctuation tokens merge into the previous word."""
    words = []
    glue = False  # previous token had no trailing whitespace -> attach next token
    for t in tokens:
        txt = (t.text or "").strip()
        if not txt:
            continue
        s = t.start_ts if t.start_ts is not None else None
        e = t.end_ts if t.end_ts is not None else None
        is_punct = all(not c.isalnum() for c in txt)
        if words and (glue or is_punct):
            words[-1]["w"] += txt
            if e is not None:
                words[-1]["end"] = round(offset + e, 3)
        else:
            words.append({"w": txt,
                          "start": round(offset + (s if s is not None else 0.0), 3),
                          "end": round(offset + (e if e is not None else (s or 0.0)), 3)})
        glue = (t.whitespace or "") == ""
    return words


def main():
    req = json.load(sys.stdin)
    voice = req.get("voice", "am_michael")
    speed = float(req.get("speed", 1.0))

    import numpy as np
    import soundfile as sf
    from kokoro import KPipeline

    pipe = KPipeline(lang_code=voice[0], repo_id="hexgrad/Kokoro-82M")
    sr = 24000
    for job in req["jobs"]:
        chunks, words, offset = [], [], 0.0
        for r in pipe(job["text"], voice=voice, speed=speed):
            audio = r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio)
            words += tokens_to_words(r.tokens or [], offset)
            chunks.append(audio)
            offset += len(audio) / sr
        sf.write(job["out"], np.concatenate(chunks) if chunks else np.zeros(sr // 10), sr)
        with open(job["out"] + ".words.json", "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False)
        print(f"    kokoro[{voice}] -> {job['out'].rsplit('/', 1)[-1]}", file=sys.stderr)


if __name__ == "__main__":
    main()

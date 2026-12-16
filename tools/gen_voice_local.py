#!/usr/bin/env python3
"""
gen_voice_local.py — OFFLINE fallback for gen_voice.py (no API key needed).

Uses the open-weights Kokoro-82M TTS (kokoro-onnx) to voice a short's beats.json. Each VO line
is split into phrases (at . ? !); every phrase is synthesized separately, so phrase times are
EXACT and dramatic pauses are controllable. Word times inside a phrase are distributed by
letter count (close enough for 2-4 word caption chunks). Lines are laid end-to-end with a gap
(`--gap`), so the beats.json `start`s are rewritten to the real timeline — the composition
derives its beats from them.

Writes the same artifacts as gen_voice.py: <short>/voice/voice.wav, beats.json (start/end/words)
and, with --emit-ts, the vo.gen.ts module.

Setup (once):
  pip install kokoro-onnx soundfile
  download kokoro-v1.0.onnx + voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0) and pass --models DIR

Usage:
  python tools/gen_voice_local.py --beats shorts/short-13-stranded/beats.json --models ~/kokoro \
      --voice am_michael --emit-ts remotion/src/shots/short-13/vo.gen.ts
"""
import argparse
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_voice import emit_ts  # noqa: E402  (same TS module format)

SR = 24000


def phrases(text):
    """Split at sentence ends AND ellipses; '…' marks a dramatic pause, '?' a thinking pause."""
    parts = re.findall(r"[^.?!…]+(?:\.\.\.|…|[.?!])*", text)
    return [p.strip() for p in parts if p.strip()]


def pause_after(phrase, base):
    if phrase.endswith(("…", "...")):
        return base * 3.0   # dramatic beat
    if phrase.endswith("?"):
        return base * 2.4   # let the viewer think
    return base


def speakable(phrase):
    return phrase.replace("…", ".").replace("...", ".").strip()


def word_times(phrase, t0, dur):
    words = phrase.split()
    weights = [max(2, len(re.sub(r"[^A-Za-z0-9]", "", w))) + 1.5 for w in words]
    total = sum(weights)
    out, t = [], t0
    for w, k in zip(words, weights):
        d = dur * k / total
        out.append({"w": w, "start": round(t, 3), "end": round(t + d * 0.92, 3)})
        t += d
    return out


def trim(audio, thresh=0.01):
    idx = np.where(np.abs(audio) > thresh)[0]
    if len(idx) == 0:
        return audio
    a, b = max(0, idx[0] - int(0.03 * SR)), min(len(audio), idx[-1] + int(0.06 * SR))
    return audio[a:b]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--beats", required=True)
    ap.add_argument("--models", required=True, help="dir with kokoro-v1.0.onnx + voices-v1.0.bin")
    ap.add_argument("--voice", default="am_michael")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--gap", type=float, default=0.45, help="silence between VO lines (s)")
    ap.add_argument("--phrase-gap", type=float, default=0.28, help="silence between phrases (s)")
    ap.add_argument("--tail", type=float, default=2.8, help="seconds after the last word")
    ap.add_argument("--emit-ts")
    args = ap.parse_args()

    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(args.models, "kokoro-v1.0.onnx"), os.path.join(args.models, "voices-v1.0.bin"))

    beats_path = os.path.abspath(args.beats)
    beats = json.load(open(beats_path, encoding="utf-8"))
    vdir = os.path.join(os.path.dirname(beats_path), "voice")
    os.makedirs(vdir, exist_ok=True)

    track, t = [], 0.15
    track.append(np.zeros(int(t * SR), dtype=np.float32))
    for i, line in enumerate(beats["vo"]):
        line_start, words = t, []
        # optional per-line speed: "speed": 0.9 in the vo entry (slower = more tension)
        speed = float(line.get("speed", args.speed))
        ps = phrases(line["text"])
        for j, p in enumerate(ps):
            audio, sr = k.create(speakable(p), voice=args.voice, speed=speed, lang="en-us")
            assert sr == SR, sr
            audio = trim(audio.astype(np.float32))
            d = len(audio) / SR
            words += word_times(p, t, d)
            track.append(audio)
            t += d
            if j < len(ps) - 1:
                pg = pause_after(p, args.phrase_gap)
                track.append(np.zeros(int(pg * SR), dtype=np.float32))
                t += pg
        line["start"], line["end"], line["words"] = round(line_start, 2), round(t, 2), words
        print(f"{i:3d} {line_start:6.2f}-{t:6.2f}  {line['text']}")
        gap = float(line.get("gap_after", args.gap))
        track.append(np.zeros(int(gap * SR), dtype=np.float32))
        t += gap

    t += max(0.0, args.tail - args.gap)
    total = round(t * 2) / 2 + 0.5
    audio = np.concatenate(track)
    audio = np.pad(audio, (0, max(0, int(total * SR) - len(audio))))
    raw = os.path.join(vdir, "voice-raw.wav")
    sf.write(raw, audio, SR)
    out = os.path.join(vdir, "voice.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "44100", "-ac", "2", out], check=True)
    beats["format"]["durationSec"] = total
    beats["voiceStatus"] = f"kokoro:{args.voice}"
    json.dump(beats, open(beats_path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    print(f"voice -> {os.path.relpath(out)}  ({total}s)")
    if args.emit_ts:
        emit_ts(beats["vo"], os.path.abspath(args.emit_ts))
        print(f"VO TS -> {args.emit_ts}")


if __name__ == "__main__":
    main()

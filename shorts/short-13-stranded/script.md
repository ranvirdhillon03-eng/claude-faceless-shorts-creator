# Short 13 — "72 Hours" (What to do when you're stranded)

**Format:** faceless AI-image story (same sub-type as short-7), 1080×1920 @30, ~60s, English.
**Style:** cinematic survival-thriller stills (teal/orange grade, film grain), slow ken-burns,
bold word-synced captions, second-person POV ("you"). This is the format that performs best in
the "survival scenario / what would you do" niche on TikTok: POV narration + escalating stakes +
practical tips + an A/B choice the viewer has to answer in the comments.
**Voice:** ElevenLabs `eleven_v3` with emotion tags, voice **"Brian"** (`nPczCjzI2devNBz1zQrb`,
deep, resonant narrator — one of ElevenLabs' most used voices for TikTok/Shorts storytelling).
Fallback: "Adam" (`pNInz6obpgDQGcFmaJgB`), the classic TikTok narrator voice.

**Ending (user request, overrides the repo's no-CTA rule):** a plot twist + cliffhanger with an
on-screen **A / B** choice. No loop.

## Facts used (educational layer)
- **S.T.O.P.** = Stop, Think, Observe, Plan — standard wilderness-survival protocol.
- **Rule of threes:** ~3 hours without shelter (exposure), ~3 days without water, ~3 weeks without food.
- **Never drink seawater:** its salt concentration is higher than your kidneys can excrete, so
  you lose more water than you drink → faster dehydration.
- **Rain catching / green coconuts** as water; coconut water in large amounts upsets the stomach.
- **Three fires in a triangle** (three of anything) = internationally recognised distress signal.

## Beat sheet

| # | Beat | Image | VO (caption text) | v3 tags |
|---|------|-------|-------------------|---------|
| 1 | HOOK | survivor washed up on beach, wreckage | You have seventy-two hours to live. And the ocean just took everything. | [intense] |
| 2 | STOP | survivor from behind, endless ocean | Your first instinct is to panic. Don't. Remember one word. STOP. Stop. Think. Observe. Plan. | [urgently] [firmly] |
| 3 | RULE OF 3 | aerial: tiny island, endless ocean (+ on-screen 3 / 3 / 3 chips) | Survival runs on the rule of threes. Three hours without shelter. Three days without water. Three weeks without food. | [seriously] |
| 4 | SHELTER | palm-frond lean-to | So forget food. Shelter comes first. Get out of the sun before it cooks you alive. | |
| 5 | SEAWATER | hands scooping seawater | Then water. And whatever you do, never drink the ocean. The salt makes your body lose more water than you drink. | [warning] |
| 6 | RAIN | rain into coconut shell | Catch rain in big leaves. Crack green coconuts. But only a few a day. | [calmer] |
| 7 | SIGNAL | three fires in a triangle, night | Day two. Build three fires in a triangle. It's the international signal for help. | [hopeful] |
| 8 | CALM | survivor by fire at dusk | Day three. Your fire is burning. For the first time, you feel safe. | [relieved] |
| 9 | TWIST | footprints into jungle | Then you see them. Footprints. In the sand. And they're not yours. | [whispers] [tense] |
| 10 | TWIST 2 | smoke rising from jungle | They lead into the jungle. Toward smoke you never lit. | [ominous] |
| 11 | CHOICE | survivor between jungle path and fire (+ A / B cards) | Option A: follow the footprints. Option B: stay by your fire. One choice. Choose wisely. | [intense] [whispers] |

## Production notes (as built)
- **Visuals:** no API key was available for image generation, so every scene is drawn in code
  (`remotion/src/lib/survival.tsx` kit + `remotion/src/shots/short-13/scenes.tsx`): cinematic
  silhouette style with animated waves, palms, fire, rain, smoke, footprints, grain + vignette.
  Beats are derived from the VO line starts, so a new voice pass retimes the whole edit.
- **Voice (current):** offline Kokoro TTS, voice `am_michael`, per-line pacing (`speed`,
  `gap_after` in beats.json) via `tools/gen_voice_local.py`. Once an ElevenLabs key works, swap in
  the emotional v3 voice (Brian) with:
  `python tools/gen_voice.py --beats shorts/short-13-stranded/beats.json --voice nPczCjzI2devNBz1zQrb --model eleven_v3 --emit-ts remotion/src/shots/short-13/vo.gen.ts`
  (gen_voice.py keeps the beats.json starts — re-check spacing before rendering).
- **Render in this cloud container:** Remotion forces `--no-proxy-server`; set
  `REMOTION_BROWSER` to a wrapper that strips that flag and passes `--proxy-server=$HTTPS_PROXY`
  (frames.mjs / render-all.mjs read `REMOTION_BROWSER`).
- **Mix:** `sfx-plan.json` (31 word-synced cues, library-only) → `mix_music.py --bed cinematic-min
  --bed-gain -9` → `output/short-13-final.mp4` (74.5s, −16.6 LUFS).

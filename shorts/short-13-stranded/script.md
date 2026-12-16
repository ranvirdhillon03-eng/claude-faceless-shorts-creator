# Short 13 — "Stranded: what would you do?" (survival-game edition)

**Format:** POV survival story, 1080×1920 @30, ~139.5s, English.
**Intro:** storm at sea → a rogue wave hits the boat → blackout → you wake up on an island, "completely alone".
**Game layer:** live HUD (`remotion/src/lib/gamehud.tsx`): health / hunger / thirst / energy bars that react to the story (panic drains energy + water, shelter restores energy, rain + coconut refill thirst), day clock, objectives with check-offs, item toasts, and a CHOOSE YOUR PATH prompt.
**Art:** outlined, cel-shaded game art (`remotion/src/lib/gameart.tsx`) in medium shots: the hero is full-body with a large readable face, the environment always in frame.
**Style (face rig):** an illustrated survivor whose FACE is "you" (eyelids, brows, gaze, mouth keyed to the
words: wakes up → panic → calm breath → thirst → determination → relief → shock → deciding A/B),
code-drawn scenes (`remotion/src/lib/character.tsx` + `lib/survival.tsx`, scenes in
`remotion/src/shots/short-13/scenes.tsx`), numbered how-to steps drawn in sync with the VO.
**Voice:** dramatic pauses after "…" (3× gap) and after questions (2.4× gap) so the viewer has
time to think; per-line speed + gap in beats.json. Current engine: offline Kokoro `am_michael`
(`tools/gen_voice_local.py`). ElevenLabs v3 "Brian" is the upgrade once a key works.
**Ending (user request, overrides the no-CTA rule):** twist + A/B cliffhanger, the face looks at
A, then B, then straight at the viewer: "What would you do?"

## Facts / how-tos taught
- Don't panic-run: panic wastes water and energy → stop, sit, breathe.
- Rule of threes: ~3 h without shelter, ~3 days without water, ~3 weeks without food.
- Lean-to: long branch against a tree → sticks along one side → thick palm leaves → leaf bed
  (sand pulls body heat).
- Never drink seawater: salt makes the body lose more water than you drink.
- Rain via a leaf funnel into a shell; green coconut: strike along the seam on a rock; only a few/day.
- Signal: three fires in a triangle (international distress signal); green leaves → white smoke by day.

## VO (as built)

| # | Beat | Line |
|---|------|------|
| 1 | STORM | It was supposed to be a normal trip… Then the storm hit. |
| 2 | WAVE | Out of the dark… a wave. Taller than your boat. |
| 3 | BLACK | And then… everything goes black. |
| 4 | WAKE | You open your eyes. Salt in your mouth. Sand on your face… You made it to an island… And as far as you can tell… you're completely alone. |
| 5 | PANIC | Your first thought? Run into the jungle and scream for help… But wait. Does that really make sense?… Panic burns water and energy. So you sit down… and you breathe. |
| 6 | THREES | Here's what keeps you alive. The rule of threes. Three hours without shelter. Three days without water. Three weeks without food… So what comes first?… Not food. |
| 7 | SHELTER | Shelter. Lean a long branch against a tree. Stack sticks along one side. Cover it with palm leaves. Thick. Then lay leaves on the ground, so the sand can't steal your body heat. |
| 8 | SEA | Now you're thirsty. The ocean is right there… Would you drink it?… Think about it… Don't. The salt pulls water out of your body. You'd only get thirstier. |
| 9 | WATER | Instead, fold a big leaf into a funnel, and let the rain run into a shell. Found a green coconut? Hit it on a rock, along the seam, until it cracks… But only a few a day. |
| 10 | SIGNAL | Day two. You need to be seen. Build three fires in a triangle. It's an international signal for help. In daylight, throw green leaves on top… The white smoke can be seen from far away. |
| 11 | CALM | Day three. Your fire is burning. You have water… And for the first time, you think… maybe I'll make it. |
| 12 | TWIST | Then you see it… Footprints. In the sand… Bare feet… You thought you were alone… They're not yours. |
| 13 | SMOKE | They lead into the jungle… toward a thin line of smoke… Smoke you never lit. |
| 14 | CHOICE | So think carefully… Option A. You follow the footprints. Maybe it's help… maybe it's not… Option B. You stay by your fire and keep signaling… What would you do? |

## Build / render notes
- `python tools/gen_voice_local.py --beats shorts/short-13-stranded/beats.json --models <kokoro dir> --voice am_michael --phrase-gap 0.3 --gap 0.55 --tail 3.5 --emit-ts remotion/src/shots/short-13/vo.gen.ts`
- Cloud container render: Remotion forces `--no-proxy-server`; set `REMOTION_BROWSER` to a wrapper
  that strips it and passes `--proxy-server=$HTTPS_PROXY` (frames.mjs / render-all.mjs read it).
- Mix: `sfx-plan.json` (word-synced library cues (storm/wave/blackout intro + game UI sounds)) → `mix_music.py --bed cinematic-min --bed-gain -9`.

## v4 — "What if" simulation look (reference: @simulator_universe, "What If You Fell Of A Cruise Ship")

What the reference does, and how it maps here:

| Reference | Here |
|---|---|
| Dark, cold, rainy night grade; no cartoon outlines | `CineGrade` (teal multiply + vignette + top/bottom fades), scene stack `saturate(.78) contrast(1.1) brightness(.84)`; game-art outlines softened to 42% alpha, half width |
| Book-serif sentence captions, white, ONE word in red | `CineCaptions` (Libre Caslon Text, phrase chunks ≤7 words, keyword list → red italic), y=1610 |
| Diegetic vitals: `HEART RATE / 113 BPM / MAN OVERBOARD` | `Vitals`: pulsing BPM keyed to the story (88 → 152 wave → 41 blackout → 171 "not yours"), status line, thin Hunger/Thirst/Energy bars |
| Title format "What If You …" | `WhatIfTitle`: "WHAT IF — You Were Stranded On An Island?" over the storm intro |
| Dark-ambient drone music (Lustmord) | library bed `dark-drone` (ffmpeg-synthesized, catalogued) |

Kit: `remotion/src/lib/cinehud.tsx`.

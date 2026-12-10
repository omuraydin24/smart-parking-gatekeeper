# Brag Plan: Gatekeeper

## What is this app?
Gatekeeper is the apartment parking gate: a camera reads a plate, Nest decides whether that flat already has a car inside, and the admin panel shows the call live — ALLOWED, DENIED_QUOTA, or EXIT_VIOLATION when a tailgater still gets the exit.

## The angle
Night-shift security console. The joke is the rule, played straight: two cars, one spot. The second plate is refused. If that car slips in behind another, the exit barrier still lifts so the lane does not lock — and the violation is already on the board.

Placeholder plates only, taken from the curriculum examples (`34 ABC 123`, `34 XYZ 789`). No seed residents, phone numbers, emails, or passwords on screen.

## Hook (first 2-3 seconds)
An amber plate lamp locks onto `34 ABC 123`. The word GATEKEEPER is already there. Then the only rule that matters: one car inside.

## Key moments (the middle)
- The live gate feed, the real admin table (When, Plate, Dir, Decision, Detail), filling one row at a time. First row: `34 ABC 123` ENTRY ALLOWED, detail "Entry allowed for 34 ABC 123".
- Second row, held with the first: `34 XYZ 789` ENTRY DENIED_QUOTA, detail "blocked by 34 ABC 123" — the dashboard's own detail line when a blocking plate exists. The decision enum is `DENIED_QUOTA`, which is what the table renders.
- The exit still lifts. Same second plate, EXIT, decision `EXIT_VIOLATION` (danger tone, because the string contains VIOLATION), with the service line "Exit opened for 34 XYZ 789; tailgating violation recorded" and an unresolved TAILGATING mark.

## Outro / punchline
GATEKEEPER. Nav label underneath: Live gate.

## User flow worth showing
Camera reads a registered plate → entry allowed while the flat is empty → the second plate is denied because one car is already inside → a tailgate still gets the exit barrier, and the violation lands on the board.

## Tone
- Preset: polished
- Creative direction: night-shift security console — amber plate lamp, green open, red quota
- Interpretation: few scenes, long holds, mixed case, generous tracking on the kicker. The product speaks. No hype words, no joke faces. Motion is a scan, a row landing, a stamp. Soft crossfades.

## Format: landscape — 1920x1080
## Duration: 20.5

## Visual identity (from the project)
- Background: #0f1419
- Panel: #171d25
- Panel border: #2a3441
- Text: #e7ecf1
- Muted: #8b98a8
- Accent: #e8a54b
- Allowed / inside: #3ecf8e
- Denied / violation: #e85d5d
- Display font: Geist Sans (fallback: a clean geometric sans)
- Body / plates: Geist Mono (fallback: a plain monospace)
- Strongest visual element: the live gate feed table inside the admin chrome — amber "Gatekeeper" kicker, "Live gate feed" title, "WebSocket connected" pill, mono plates, green ALLOWED, red DENIED_QUOTA and EXIT_VIOLATION

## Share copy (draft)
One car inside per flat. Gatekeeper reads the plate, refuses the second car, and still opens the exit when someone tailgates — with the violation already on the board.

## Audio direction
- Role: warm bed with sparse professional accents
- Music: `happy-beats-business-moves-vol-9-by-ende-dot-app.mp3` (Sascha Ende, ende.app, CC BY 4.0). ~115 BPM, early hits inside a 20s film. Kept under the picture; this is a night desk, not a launch stinger.
- Music treatment: present from the first frame at a low bed (about 0.18–0.22), no hard intro hit. Fade out across the last 1.5s under the wordmark. Do not duck for voice — there is no narration.
- Music cue guidance: preset `assets/music/cues/happy-beats-business-moves-vol-9-by-ende-dot-app.music-cues.md`. Tempo 114.84 BPM. Strong cues to consider: plate lock at 3.70s, first feed row at 6.34s, tailgating line at 12.65s. Beat-grid window for the two feed rows: 6.34s then 8.44s (every fourth beat, not every beat — the rows are text). Logo has no strong cue inside the cut; leave it on natural timing.
- Audio-reactive treatment: subtle. Amber scan glow and the panel edge may breathe with RMS. No waveform, no equalizer, no strobe.
- SFX posture: sparse, low high-frequency risk, motion-matched. A soft scan or switch as the plate locks, a quiet UI place for each feed row, a short deny tick on QUOTA_EXCEEDED, a heavier soft impact when the exit decision lands, nothing on the logo except the music fade.
- Audio-coupled moments: plate characters if they type; feed rows landing one by one; the tailgating stamp.
- Restraint rule: no casino stacks, no glitch, no comedy bonk. The barrier is a decision, not a cartoon.

## Storyboard

### Scene 1 — Plate lock — 5.0s
Night background `#0f1419`. Small tracked kicker: GATEKEEPER. A plate card in the admin panel style — mono `34 ABC 123`, amber scan settling across it, then a green INSIDE state. Headline, mixed case, light weight: "One car inside." That line is the quota rule (one vehicle marked inside per apartment), not a marketing slogan. Fully settled by ~2.2s and held through the scene.
Sequential/interaction: the plate reads in, then the INSIDE state appears. Not a list.
Audio intent: quiet bed, one soft lock as the scan finishes.
Audio-coupled idea: scan completion on the 3.70s strong cue; key ticks only if the plate types.
Music: low warm bed.
Transition mood: soft → Scene 2

### Scene 2 — Live gate feed — 6.0s
Recreate the dashboard table, not a feature diagram. Title "Live gate feed". Pill "WebSocket connected" in the ok green. Columns: When, Plate, Dir, Decision, Detail. Row 1 arrives and stays: a time, `34 ABC 123`, ENTRY, ALLOWED in green, "Entry allowed for 34 ABC 123". Row 2 arrives later and both rows hold: `34 XYZ 789`, ENTRY, DENIED_QUOTA in danger red, "blocked by 34 ABC 123". Each row is readable text, so they do not chase every beat. Row 2 must sit fully settled for at least ~2s before the cut. The long service sentence stays off this table so the row can be read; the compact detail is the dashboard's own fallback.
Sequential/interaction: yes — two feed rows, one then the other, then the full table holds.
Audio intent: two quiet placements, the second slightly drier because it is a refusal.
Audio-coupled idea: row lands with the picture; first row near 6.34s, second near 8.44s.
Music: same bed, no swell.
Transition mood: soft → Scene 3

### Scene 3 — Exit still opens — 5.5s
Same night console. The second plate again, direction EXIT. Decision EXIT_VIOLATION in danger red — the gate still opens (`openGate: true`) and the decision is not ALLOWED. The line on screen is the service message: "Exit opened for 34 XYZ 789; tailgating violation recorded". Beside or under it, the violations treatment: type TAILGATING and an unresolved mark in danger red (the open-violation state). The sentence holds, settled, for the rest of the scene.
Sequential/interaction: yes — exit decision, then the violation mark.
Audio intent: one weightier soft impact as the violation is recorded. Not an alarm.
Audio-coupled idea: the message lands near the 12.65s strong cue.
Music: bed holds, no drop.
Transition mood: soft → Scene 4

### Scene 4 — Wordmark — 4.0s
Nearly empty night field. GATEKEEPER in the accent amber, tracked like the admin kicker but large. Under it, the nav label: Live gate. Hold. Music fades.
Sequential/interaction: none.
Audio intent: bed fades. No extra sting.
Audio-coupled idea: none — natural timing. The next strong cue is past the end of the film.
Music: fade out across the last 1.5s.
Transition mood: soft, then black.

**Music mood for this video:** upbeat-but-held-back corporate bed, played quiet so the console stays serious.
**Audio summary:** A low 115 BPM bed under three decisions — plate lock, quota refusal, tailgating exit — with four sparse UI sounds and a fade on the wordmark.

## Music cue guidance
- Track: `happy-beats-business-moves-vol-9-by-ende-dot-app.mp3`
- Preset: skill `assets/music/cues/happy-beats-business-moves-vol-9-by-ende-dot-app.music-cues.md` (and the matching JSON)
- Tempo: 114.84 BPM
- Strong cues for major moments: 3.70s plate lock, 6.34s first feed row, 12.65s tailgating line. Do not also lock 4.23, 10.54, or 23.17 — 10.54 is too late to read a new row, 23.17 is after the film.
- Beat-grid window for the feed rows: 6.34s, then 8.44s (skip the beats between; they are ~0.52s apart).
- Restraint: polished. Cues are hints. If a snap shortens a read, keep the natural hold.

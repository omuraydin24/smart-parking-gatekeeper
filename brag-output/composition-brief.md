# Hyperframes Composition Brief: Gatekeeper

## Objective
Create a short launch-style brag video for Gatekeeper, the apartment parking ALPR gate.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080
- Duration: 20.5 seconds

## Source Material
- Project root: `/Users/omuraydin/projects/Personal/smart-parking-gatekeeper`
- Primary files read: `CURRICULUM.md`, `web/src/app/globals.css`, `web/src/app/layout.tsx`, `web/src/app/dashboard/page.tsx`, `web/src/app/violations/page.tsx`, `web/src/components/AdminShell.tsx`, `mobile/src/screens/ResidentHome.tsx`, `mobile/src/theme.ts`, `backend/src/gate/gate.service.ts`
- Product name: Gatekeeper
- Tagline / strongest claim: One car inside per apartment. The second plate is DENIED_QUOTA. A tailgate still gets the exit, recorded as EXIT_VIOLATION.
- Key UI or visual moment to recreate: the admin live gate feed — amber "Gatekeeper" kicker, title "Live gate feed", pill "WebSocket connected", table columns When / Plate / Dir / Decision / Detail, mono plates, green ALLOWED, red DENIED_QUOTA. Then EXIT_VIOLATION with the exit-opened message and an unresolved TAILGATING mark.
- Copy that must appear verbatim:
  - GATEKEEPER
  - One car inside.
  - 34 ABC 123
  - INSIDE
  - Live gate feed
  - WebSocket connected
  - ALLOWED
  - Entry allowed for 34 ABC 123
  - 34 XYZ 789
  - DENIED_QUOTA
  - blocked by 34 ABC 123
  - EXIT_VIOLATION
  - Exit opened for 34 XYZ 789; tailgating violation recorded
  - TAILGATING
  - Live gate
- Do not show seed resident names, phone numbers, emails, or the admin password. Plates are the curriculum examples, not database rows.

## Creative Direction
- Tone preset: polished
- Creative direction: night-shift security console — amber plate lamp, green open, red quota
- Interpretation: four scenes, long holds, mixed case, soft crossfades. The product speaks. No hype, no joke graphics.
- Angle: Two cars, one spot. The second plate is refused. If it slips in behind another, the exit barrier still lifts and the violation is already on the board.
- Hook: Amber plate lamp locks onto 34 ABC 123. GATEKEEPER is already on screen. Then the rule: one car inside.
- Outro / punchline: GATEKEEPER, with the nav label Live gate underneath.
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals
  - Unrelated visual redesign
  - Credentials, real people, or seed contact data

## Visual Identity
- Background: #0f1419
- Panel: #171d25
- Panel border: #2a3441
- Text: #e7ecf1
- Muted: #8b98a8
- Accent: #e8a54b
- Allowed: #3ecf8e
- Danger: #e85d5d
- Display font: Geist Sans, or a clean geometric sans if Geist cannot be loaded locally
- Body font: Geist Mono for plates and table data, or a plain monospace
- Visual references from the project: dark admin shell, tracked amber kicker, rounded panel cards, pill status, decision colors from `globals.css` and `mobile/src/theme.ts`

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary:
1. Plate lock — 5.0s — GATEKEEPER, plate 34 ABC 123, green INSIDE, headline "One car inside."
2. Live gate feed — 6.0s — real table chrome; row ALLOWED, then row DENIED_QUOTA "blocked by 34 ABC 123"; both rows hold.
3. Exit still opens — 5.5s — EXIT_VIOLATION plus "Exit opened for 34 XYZ 789; tailgating violation recorded" and unresolved TAILGATING.
4. Wordmark — 4.0s — GATEKEEPER / Live gate. Music fades.

## Audio
- Audio role: warm bed with sparse professional accents
- Audio arc: low bed from frame 0, four quiet motion-matched sounds (plate lock, two row lands, tailgating weight), fade across the last 1.5s. No narration.
- Music: `happy-beats-business-moves-vol-9-by-ende-dot-app.mp3`
- Music treatment: volume about 0.18–0.22, no hard intro, fade out over the final 1.5s. Credit in the composition comments: Music: Sascha Ende, ende.app (CC BY 4.0).
- Music cue guidance: bundled preset at `/Users/omuraydin/.agents/skills/brag/assets/music/cues/happy-beats-business-moves-vol-9-by-ende-dot-app.music-cues.json`. Optional locks: 3.70s plate, 6.34s first row, 12.65s tailgating line. Feed row 2 on the beat grid at 8.44s, not on every beat. Ignore 10.54s and 23.17s.
- Audio-reactive treatment: subtle; amber scan glow and panel presence may breathe with RMS. No waveform or equalizer.
- Audio-coupled moments:
  - Scene 1 plate lock — scan completion, optional typing
  - Scene 2 — two table rows, sequential
  - Scene 3 — tailgating line / violation mark
  - Scene 4 — music fade only
- SFX selection guidance: low high-frequency risk, polished. Soft switch or scan for the plate, quiet UI place for rows, short negative tick for the quota row, one soft impact for the violation. No glitch, casino, or comedy hits.
- SFX analysis guidance: `/Users/omuraydin/.agents/skills/brag/assets/sfx/sfx-analysis.md` and `sfx-analysis.json`
- Exact SFX choice: Hyperframes should choose filenames, timestamps, density, and volume based on the implemented animation.
- Audio files: copy the chosen music and any Hyperframes-selected SFX into `brag-output/composition/assets/`

## Hyperframes Instructions
Load the composition-building Hyperframes skills — `hyperframes` (composition contract + `data-*` timing, `references/format.md`; motion, eases and seek-safe keyframes in `references/motion.md`; look in `references/look.md`), `hyperframes-registry` (ready-made effects, transitions, titles), `media-use` (music, SFX, audio-reactive data), and `hyperframes-cli` (lint/check/render). /brag is its own workflow: skip the `hyperframes` storyline step: don't read `references/types/*` or `references/story.md`, don't propose storylines, and don't write a `SPEC.md`. The brag plan and composition brief replace them, including the LOOK line `references/look.md` asks for. Also skip its `usage`, `history`, `feedback` and REVIEW.md steps; `check` is brag's gate. Do not route into its generic launch-video workflow. Prefer native Hyperframes conventions over anything in `/brag`.

Requirements:
- Show at least one real UI, copy, or visual element from the source project.
- Keep all text readable in the final render.
- Keep the video within 15-25 seconds. Target 20.5s.
- Include the planned music/SFX layer unless audio was explicitly disabled or documented as intentionally silent.
- Treat `/brag` audio notes as guidance, not a fixed cue sheet. Choose SFX after the visual animation exists.
- Treat music cue metadata as optional timing hints. Hyperframes decides exact animation timing and should ignore cues that hurt readability, scene pacing, or the product story.
- Major reveals may move toward nearby strong cues within about 0.15s. Smaller entrances may align to nearby beat points within about 0.10s. Use only 1-3 strong cue locks in a 15-25s video unless the edit clearly benefits from more.
- Use SFX to support motion and interaction: card sounds for card-like reveals, short announcement cues for major payoffs, key/click sounds for text or user actions, and restraint when the edit is already busy.
- Honor planned music treatment such as fade-outs, ducking, beat-aligned reveals, or letting a final SFX ring over the music, using the best Hyperframes-supported implementation.
- When music is present and the treatment is not `none`, consider Hyperframes audio-reactive workflow: extract audio data and use RMS/frequency bands for subtle, brand-specific motion. Good targets are glow, depth, background warmth, card presence, title emphasis, or other existing visual elements. Avoid waveform/equalizer visuals, musical-note graphics, generic particle systems, strobing, or heavy pulsing.
- Use local assets for audio and any required runtime/media dependencies when possible.
- Run `hyperframes check` before render — it is brag's single gate.
- Keep creation and rendering local. Remote or publishing workflows require a separate explicit user request.

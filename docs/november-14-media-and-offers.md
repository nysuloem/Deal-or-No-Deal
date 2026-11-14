# Previous offers and white-dress reveals

Banker scenes now display the prior announced offers in chronological order in gold rows under PREVIOUS OFFERS, following the supplied reference. The first call has no recap. Repeated amounts in different rounds remain separate. Incoming offers are recorded only when announced, so the next amount is not displayed during the ringing scene. Counteroffers do not create duplicate original offers. The room’s SQLite-backed JSON preserves the history; older rooms can reconstruct it from the existing banker log entries. Calls without eligible players do not add phantom offers.

The recap is shown during the ringing, live offer, counteroffer and offer-outcome scenes. Its desktop panel sits to the left of the central offer; phone layout uses a smaller scrollable panel.

## Supplied videos

| Original recording | Packaged asset | Retained segment | Original prize |
| --- | --- | --- | --- |
| `112050` | `reveal-white-300000.mp4` | 4.00–7.95 seconds, excluding the earlier contestant cutaway | $300,000 |
| `112159` | `reveal-white-75.mp4` | 0–2.45 seconds, ending before the cut to Howie and a contestant at 2.50 seconds | $75 |
| `112307` | `reveal-white-10.mp4` | 0–2.60 seconds | $10 |

The clips are encoded at 960 pixels wide with their own aspect ratios, stripped of the original soundtrack because gameplay supplies narration and sound effects. Each has measured case-number and prize overlays; the new number masks track the falling front of the case while the prize mask can appear behind it. New footage uses opaque masks without the old money-label fade, and keeps its native aspect ratio rather than using the older clips’ fixed crop.

Cases 6, 9 and 23 on the main stage now have white/ivory dresses. The built-in image editor recoloured those three models while retaining the rest of the stage, models and signs. The result is packaged as `stage-white.webp`, resized to the existing 1761 × 891 coordinate plane. Case hotspots remain unchanged. Other models retain their red and blue dresses. Reveal selection uses the matching dress-colour pool for all prize amounts, including final case reveals. All three new videos remain in the pool alongside the earlier footage.

## Checks

All 35 gameplay tests pass. New coverage checks announced-only offer history, repeated amounts, persistence/legacy recovery, skipped ineligible offers, white-dress continuity and interpolated mask bounds. The production build succeeds. A server-rendered panel check verifies the exact reference amounts ($26,000 then $17,000), order, accessible list and empty first call. Source video frames and cut boundaries were inspected. The standalone TypeScript check reports an existing React `key`-prop typing issue on RevealPlayer; the Vite build and runtime tests pass.

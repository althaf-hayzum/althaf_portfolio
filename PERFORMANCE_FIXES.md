# House of Hayzum Performance Fixes

## Implemented: Stages 1–3

### Stage 1: leaf transition

- Kept the full-screen leaf-cover animation, palette, direction, and GSAP timing.
- Added a bounded particle budget based on viewport area, available device memory, and core count. The budget is capped at 420 on ordinary phone-sized screens and 1,320 on larger capable devices, with conservative caps for devices reporting 4 GB or less or 4 cores or less.
- Reused leaf objects between transitions instead of rebuilding the particle objects each time.
- Kept one RAF loop per transition; `finish()` cancels it and clears the canvas.

### Stage 2: ambient leaves

- Pauses when the full-screen canvas is outside the viewport, the tab is hidden, or a leaf transition starts.
- Resumes with a reset frame timestamp so the leaves do not jump after a pause.
- Prevents duplicate RAF scheduling and disconnects the observer and event listeners at cleanup.
- The canvas is fixed to the viewport, so it normally remains visible across every page section. The visibility observer handles cases where the browser reports it outside the viewport; no sections were redesigned or effects removed.

### Stage 3: canvas resolution

- Caps ambient canvas DPR at 1.5 for compact viewports and 1.8 for larger ones; transition DPR is capped at 1.6.
- Applies pixel budgets based on viewport area plus reported memory/core hints, with browser-safe defaults when device hints are unavailable.
- Checks frame intervals in batches. After three slow batches (average above 22 ms), quality scale drops once by 15%, down to a floor, rather than repeatedly resizing every frame.
- Recreates canvas backing dimensions only when the effective width, height, or ratio changes. CSS coordinate transforms are reset to match the actual ratio.

## Files changed

- `src/components/LeafWhirlwindTransition.tsx`
- `src/components/AutumnOverlay.tsx`
- `PERFORMANCE_AUDIT.md` (status update)
- `PERFORMANCE_FIXES.md` (this report)

## Before and after measurements

| Measurement | Before | After | Notes |
| --- | ---: | ---: | --- |
| Main JS raw | 497.82 KB | 499.16 KB | Build output |
| Main JS gzip | 166.56 KB | 167.20 KB | Build output; small increase from adaptive logic |
| Main CSS raw / gzip | 70.78 / 13.09 KB | 70.81 / 13.11 KB | No CSS source edits; build output differs slightly |
| Case study chunks raw | 8.39 / 11.58 KB | 8.39 / 11.58 KB | Still split |
| LCP, INP, CLS, TBT | Not measured | Not measured | Browser profiling unavailable in this turn |
| Frame intervals / long tasks | Not measured | Not measured | No browser Performance trace available |
| Heap / GPU memory | Not measured | Not measured | No browser Memory trace or physical device available |
| Mobile / desktop live viewport visual check | Not performed | Not performed | Browser access unavailable in this turn |

The build-size comparison is measured. No runtime improvement is claimed without traces.

## Validation

- `npm run build`: passed after the changes.
- `npm run lint`: passed with four existing `react(only-export-components)` warnings in `AutumnOverlay.tsx` (shared helper exports in a component module).
- `git diff --check`: passed.
- `package.json` has no test script, so there are no configured automated tests to run.
- Browser console, visual comparison, repeated-transition memory growth, and physical-device heat were not testable here. The environment reported that local browser access is unavailable.

## Known limitations and remaining risks

- Particle and pixel budgets use viewport dimensions and browser-reported device hints; they are safeguards, not a substitute for performance profiling on actual low-end phones and laptops.
- Runtime frame adaptation uses average RAF interval as a proxy. It does not isolate CPU from GPU cost or collect long-task entries.
- The visual result has not been compared side by side in a browser after the change. The original leaf design and duration values remain unchanged, but lower particle counts and backing resolution can make the effect subtly less dense or sharp on constrained devices.
- Test repeated transitions on desktop and Android hardware and compare Chrome Performance/Memory recordings before claiming reduced heat, crashes, or frame drops.

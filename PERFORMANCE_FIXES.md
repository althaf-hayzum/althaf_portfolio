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
| LCP | Not measured | 1.81 s | Chrome DevTools local metrics on this laptop and current connection; hero portrait image was the LCP element |
| INP | Not measured | 64 ms | Chrome DevTools local metrics after mobile-menu interactions; local interaction sample, not field data |
| CLS | Not measured | 0.01 | Chrome DevTools local metrics after mobile-menu interactions |
| Frame intervals / long tasks | Not measured | Not measured | Browser was accessible, but no controlled Performance trace was captured for the leaf transition |
| Heap / GPU memory | Not measured | Not measured | No browser Memory trace or physical device available |
| Mobile visual check | Not performed | 390 px wide responsive emulation reviewed | Contact flow and navigation were visible; no obvious collision in the captured viewport. This is browser emulation, not a physical phone |
| Tablet / desktop comparison | Not performed | Not fully measured | Desktop page rendered earlier; this session did not complete a controlled width-by-width comparison |

The build-size comparison is measured. No runtime improvement is claimed without traces.

## Validation

- `npm run build`: passed after the changes.
- `npm run lint`: completed with four `react(only-export-components)` warnings in `AutumnOverlay.tsx` (shared helper exports in a component module).
- `git diff --check`: passed.
- `package.json` has no test script, so there are no configured automated tests to run.
- Chrome DevTools local metrics were available on the live Vercel page. No console errors were observed in the inspected state; one Canvas2D `getImageData` performance warning was present.
- The 390 px mobile emulation was visually inspected. Tablet and desktop width-by-width checks, a controlled transition trace, and repeated-transition heap-growth checks were not completed.
- Physical-device temperature and battery use were not measured. Browser emulation cannot establish those outcomes.

## Known limitations and remaining risks

- Particle and pixel budgets use viewport dimensions and browser-reported device hints; they are safeguards, not a substitute for performance profiling on actual low-end phones and laptops.
- Runtime frame adaptation uses average RAF interval as a proxy. It does not isolate CPU from GPU cost or collect long-task entries.
- The transition was not captured in a controlled before-and-after browser comparison. The original leaf design and duration values remain unchanged, but lower particle counts and backing resolution can make the effect subtly less dense or sharp on constrained devices.
- Test repeated transitions on desktop and Android hardware and compare Chrome Performance/Memory recordings before claiming reduced heat, crashes, or frame drops.
- The local LCP, INP, and CLS readings are single-session browser measurements on the current laptop and connection. They do not represent real-user field data or a before/after runtime comparison.

# House of Hayzum Performance Audit

**Scope:** Read-only review of the current React/Vite portfolio, source asset sizes, animation lifecycles, and production build before optimization. The staged changes and current build measurements are in `PERFORMANCE_FIXES.md`.

## 1. Architecture overview

- React 19 with Vite 8 and TypeScript. The main page is assembled in `src/App.tsx`; sections cover the hero, capabilities, about, skills, projects, and contact.
- GSAP and ScrollTrigger drive the hero, portrait story, project showcase, scroll reveals, and contact interactions. Lenis is connected to GSAP's ticker for smooth scrolling.
- Three.js is dynamically imported by `HeroOrbit.tsx`. It creates one decorative WebGL scene and uses ScrollTrigger updates rather than a separate perpetual render loop.
- Two project case studies are React lazy-loaded. Project showcase images are WebP and marked lazy with low fetch priority.
- `AutumnOverlay.tsx` draws ambient leaves to a full-screen canvas. `LeafWhirlwindTransition.tsx` draws a full-screen leaf transition canvas. They share cached leaf sprites.
- `AriaCompanion.tsx` displays a PNG starting pose and fetches WebP poses as pointer movement selects them. Seven poses are available; the other frame assets are not initially loaded.
- `VapourText.tsx` rasterizes text to a canvas and animates particles after a delay.

## 2. Ranked findings

| Severity | Finding | Evidence and likely impact | Status |
| --- | --- | --- | --- |
| **High** | Two full-screen canvas effects can draw many large leaves every frame during a route transition. | `LeafWhirlwindTransition.tsx` runs its render loop for the full transition and draws a screen-covering field of leaves. The current grid spacing is 34–38 CSS px, so a 390×844 phone can draw roughly 260–350 leaves per frame before edge rows/columns; a 1920×1080 screen can draw roughly 1,500–1,800. Each leaf uses canvas save/transform/scale/draw/restore. Ambient leaves now pause during this transition, but transition drawing remains expensive. | Confirmed workload; actual frame drops not measured. |
| **High** | Ambient leaves animate continuously even when their canvas is not visible to the user. | `AutumnOverlay.tsx` schedules another `requestAnimationFrame` after every draw. It stops for hidden tabs, reduced motion, and the leaf transition, but does not pause when the user is looking at a different area or when the canvas is covered by another UI. This can spend CPU and battery while the effect is offscreen or obscured. | Confirmed lifecycle behavior. |
| **Medium** | Canvas backing buffers can be much larger than the visible screen. | Ambient canvas scales to device pixel ratio up to 2 on compact screens and 2.5 elsewhere. A 1920×1080 screen at DPR 2.5 means a 4800×2700 buffer (about 52 MB for one 4-byte RGBA buffer, excluding browser/compositor copies). High-DPR tablets and phones can also allocate large buffers. Resize recreates the backing canvas. | Confirmed sizing rule; actual device memory cost varies. |
| **Medium** | The startup JavaScript bundle is sizeable for phones and slower networks. | Latest successful build output: `index-*.js` 497.82 KB raw / 166.56 KB gzip; CSS 70.78 KB raw / 13.09 KB gzip. Case studies are separate chunks (8.39 KB and 11.58 KB raw). Three.js is dynamically imported, which keeps it out of the initial static import path, but the main bundle still includes React, GSAP, Lenis, icons, and the portfolio UI. | Confirmed from build output; this alone does not prove slow LCP. |
| **Medium** | Hero companion uses a PNG even though compressed WebP poses exist. | `AriaCompanion.tsx` initially requests `/aria/aria_08.png` (about 160 KB). Seven selected WebP poses are around 0.52–0.64 MB each in the source tree and are fetched on demand. PNG source frames for 19 poses are about 138–172 KB each but are not all requested by the current component. | Confirmed source sizes and code paths. |
| **Low** | Original PNG versions remain beside WebP showcase assets. | The source PNGs for the two project showcases are about 2.35 MB and 1.74 MB; the used WebP versions are about 218 KB and 108 KB. Current project components import WebP, so these PNGs do not appear in the current build output and are not a runtime transfer cost. | Confirmed; avoid deleting source files without review. |
| **Low** | Scroll and pointer effects need device profiling to establish their combined cost. | Lenis is driven by the GSAP ticker; ScrollTrigger listeners and resize/visibility cleanups exist. The hero WebGL scene renders at resize and ScrollTrigger updates, not on an independent continuous loop. Aria schedules frames only while the pointer-follow value is settling. These are reasonable patterns, but interaction between pinned sections, canvas work, and low-end GPUs needs profiling. | Code review only; no device trace. |

## 3. Root causes versus hypotheses

### Confirmed from source/build

- The leaf transition's canvas redraws a dense field on every frame while active.
- The ambient canvas has a continuous animation loop during normal page use.
- High device-pixel-ratio caps permit large canvas buffers.
- The main JS build chunk is 497.82 KB raw / 166.56 KB gzip.
- Project showcase WebP images are much smaller than their adjacent source PNGs and are the imported versions.
- Case study chunks are lazy-loaded; Three.js uses a dynamic import; the Aria pose frames are fetched on demand.
- WebGL renderer, geometry, material, observer, and ScrollTrigger cleanup are present in `HeroOrbit.tsx`.
- GSAP contexts/timelines and event listeners have cleanup paths in reviewed components.

### Hypotheses requiring runtime traces

- Dense transition drawing is likely a major source of first-transition jank, especially on mobile and entry-level devices, but no frame trace was collected to confirm severity.
- Continuous ambient drawing likely contributes to heat and battery drain during long visits, but CPU/GPU usage was not measured.
- Canvas backing buffers may increase memory pressure, particularly on high-DPR devices. Browser allocation can differ from the simple RGBA estimate.
- Bundle size may delay initial interaction on slower networks/CPUs. It does not explain image decode, LCP, or server response without a network and performance trace.
- Reports of tab crashes and phone heat may involve these effects, but cannot be attributed to a specific source without device profiling and memory timelines.

## 4. Metrics and evidence available

| Metric | Result |
| --- | --- |
| Production JS, main chunk | 497.82 KB raw; 166.56 KB gzip |
| Production CSS | 70.78 KB raw; 13.09 KB gzip |
| Lazy case-study chunks | 8.39 KB and 11.58 KB raw |
| Project image WebP files | 218.46 KB and 108.13 KB |
| LCP | Not measured |
| INP | Not measured |
| CLS | Not measured |
| TBT / long tasks | Not measured |
| Heap usage / memory timeline | Not measured |
| Frame time / dropped frames | Not measured |
| GPU / CPU activity | Not measured |

These build sizes are measured. No Lighthouse report, Chrome Performance trace, Memory profile, or physical-device run was available during this read-only audit. I will not infer web vitals from bundle size or claim a measured speedup.

## 5. Recommended staged implementation

### Critical fixes to consider first

1. **Reduce transition work per frame while preserving the leaf-cover look.** Start with a lower per-device leaf budget and bounded canvas resolution; tune density by viewport/device class. Keep the animation, palette, and full-screen handoff. Use measured frame timings to tune rather than removing the transition.
2. **Pause ambient leaves when not useful.** Use visibility/viewport observation and transition state to stop the RAF when the effect is offscreen or covered, then resume with a reset timestamp. Preserve normal ambient motion when visible.
3. **Bound canvas pixel allocation.** Use an adaptive DPR cap informed by device class and measured frame time, and resize only when the effective dimensions change.

### Optional improvements after profiling

4. Serve the hero companion's existing WebP center pose if visual comparison confirms acceptable fidelity, retaining its transparent cutout and cursor behavior.
5. Inspect the initial JS chunk with a bundle visualizer before moving dependencies; split only modules that measurements show are costly and safe to defer.
6. Compare mobile glass/backdrop-filter paint cost in a trace before adjusting it; broad visual changes are not justified by source inspection alone.

## 6. Trade-offs

- Fewer transition leaves or a lower canvas resolution can reduce depth and detail. Tune at common phone/tablet/desktop sizes against screenshots and frame traces.
- Pausing offscreen leaves changes when background motion is visible, but keeps the same effect while users can see it.
- Loading a WebP hero pose can reduce bytes, but check transparency, sharpness, and color against the current PNG first.
- More code splitting can make the initial download smaller while adding requests and delaying a feature until it is needed.

## 7. Testing strategy

1. Capture a Lighthouse run on the production build for mobile and desktop; report LCP, INP where available, CLS, and TBT.
2. Record Chrome Performance traces for cold load, idle hero, scroll through Skills/Projects, and the first and repeated leaf transitions.
3. Record frame intervals and long tasks around the transition; compare desktop, an 8 GB-class laptop, and ordinary Android hardware if available.
4. Use Chrome Memory snapshots/timeline during repeated navigation and repeated transitions; check heap and GPU/process memory trends.
5. Verify no console errors, navigation or reduced-motion regressions, and that all requested viewport sizes render correctly.
6. Run production build and lint after each staged change, then compare traces against this baseline. Preserve the existing visual design unless a trade-off is agreed.

## Audit status

The user approved Stages 1–3. The implementation and build-size comparison are documented in `PERFORMANCE_FIXES.md`. The audit conclusions remain code-based; browser traces and real-device measurements remain outstanding.

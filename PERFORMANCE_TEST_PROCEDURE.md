# Leaf Transition Performance Test

This procedure compares the current leaf optimization (`c24852c`) with its parent (`4fdc151`) without changing animation code.

## Prepare both versions

1. Use the same computer, Chrome version, display scaling, power mode, viewport, theme, network, and DevTools settings for both runs.
2. Run the current deployment and a separate preview of commit `4fdc151`. Keep the same URL path and wait for the page and ambient leaves to settle before each capture.
3. Close unrelated heavy tabs and extensions where practical. Do not compare a warm-cache run with a cold-cache run.
4. In DevTools **Performance**, keep the same CPU and network throttling settings for both versions. Use **No throttling** for a machine-to-machine comparison, then optionally repeat both versions under the same mobile throttling preset.
5. Use one viewport for the primary comparison, such as 1366 × 768. Repeat separately at 390 × 844 if checking responsive behavior.

## Record each version

1. Open the portfolio and DevTools. Select **Performance** and enable **Screenshots**. Enable **Memory** only if comparing heap behavior, since it adds overhead.
2. Start recording. Wait two seconds without interacting to capture the ambient baseline.
3. Trigger the same transition sequence five times, allowing each transition to finish before the next. Use the same section links in the same order for both commits (for example: Home → Skills → Projects → About → Home).
4. Wait two seconds after the last transition, then stop recording.
5. Save the trace with a version label and note the commit, viewport, theme, throttling, cache condition, and run number. Repeat three times per commit and compare medians, not a single best run.

## Read the trace

- **Frames:** inspect the Frames track. Note frame-time distribution, frames over the target interval (about 16.7 ms at 60 Hz), and visibly long gaps during the transition. DevTools may label dropped or partially presented frames differently by Chrome version.
- **Long tasks:** inspect Main-thread tasks over 50 ms and note their duration and call stack.
- **Animation callbacks:** inspect Main for `Animation Frame Fired` / `requestAnimationFrame` callbacks and the JavaScript work they trigger. Count overlapping or unexpectedly repeated callbacks.
- **Memory:** if enabled, compare the heap trend before and after the five transitions and after garbage collection. A short-lived rise alone does not prove a leak.
- **Console:** check for errors and warnings during the same actions. The previously observed `getImageData` warning points to `VapourText.tsx`; check whether it occurs during transitions or unrelated text rendering.

## Mobile run

Chrome device emulation checks responsive rendering but does not reproduce a phone’s GPU, thermal limits, or battery behavior. For device performance, connect an Android phone with USB debugging, open the deployed site in Chrome, and use desktop Chrome’s remote-device inspection. Repeat the same five-transition sequence and record the phone model, Chrome version, viewport, and whether the device was charging. Do not compare a physical-phone run directly with a desktop-emulation run.

## Result table

| Version / commit | Device and viewport | Run | Median frame time | Frames over 16.7 ms | Long tasks >50 ms | Transition duration | Heap before / after | Console |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Previous / `4fdc151` |  | 1 |  |  |  |  |  |  |
| Current / `c24852c` |  | 1 |  |  |  |  |  |  |

Fill the table from saved traces only. If the DevTools version does not expose a reliable dropped-frame count, report frame intervals and visible gaps instead of estimating a count.

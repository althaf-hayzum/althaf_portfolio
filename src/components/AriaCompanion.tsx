import { useEffect, useRef } from 'react';

const poseFrames = [
  '/hayzum-avatar/aria_06.webp',
  '/hayzum-avatar/aria_05.webp',
  '/hayzum-avatar/aria_04.webp',
  '/hayzum-avatar/aria_08.webp',
  '/hayzum-avatar/aria_11.webp',
  '/hayzum-avatar/aria_12.webp',
  '/hayzum-avatar/aria_13.webp',
];

type AriaPose = { position: number; frame: number };

// Keep the existing seven-pose cursor mapping; frames load only when selected.
const poses: AriaPose[] = [
  { position: -1, frame: 0 },
  { position: -0.66, frame: 1 },
  { position: -0.33, frame: 2 },
  { position: 0, frame: 3 },
  { position: 0.33, frame: 4 },
  { position: 0.66, frame: 5 },
  { position: 1, frame: 6 },
];

const poseBoundaries = poses
  .slice(0, -1)
  .map((pose, index) => (pose.position + poses[index + 1].position) / 2);
const centerPose = Math.floor(poses.length / 2);
const hysteresis = 0.045;
const smoothingTimeMs = 60;

/** Pose tracking stays inside ARIA's portrait-relative attachment; its box never moves. */
export function AriaCompanion() {
  const imageRef = useRef<HTMLImageElement>(null);
  const framesRef = useRef(new Map<number, HTMLImageElement>());

  useEffect(() => {
    const displayedImage = imageRef.current;
    if (!displayedImage) return;

    const supportsMouse = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const frames = framesRef.current;

    let disposed = false;
    let ready = false;
    let animationFrame = 0;
    let lastFrameTime = 0;
    let pointerX = window.innerWidth / 2;
    let targetX = 0;
    let currentX = 0;
    let selectedPose = centerPose;
    let currentSrc = displayedImage.currentSrc;

    const renderPose = (poseIndex: number) => {
      const src = poseFrames[poses[poseIndex].frame];
      const absoluteSrc = new URL(src, window.location.href).href;
      if (currentSrc === absoluteSrc) return;

      const cachedFrame = frames.get(poseIndex);
      if (cachedFrame?.complete && cachedFrame.naturalWidth) {
        displayedImage.src = cachedFrame.src;
        currentSrc = cachedFrame.src;
        return;
      }
      if (cachedFrame) return;

      const frame = new Image();
      frame.decoding = 'async';
      frame.fetchPriority = 'low';
      frame.onload = () => {
        if (disposed || selectedPose !== poseIndex) return;
        displayedImage.src = frame.src;
        currentSrc = frame.src;
      };
      frame.onerror = () => frames.delete(poseIndex);
      frames.set(poseIndex, frame);
      frame.src = src;
    };

    const selectPoseWithHysteresis = (directionX: number) => {
      const previousPose = selectedPose;
      while (
        selectedPose < poses.length - 1 &&
        directionX > poseBoundaries[selectedPose] + hysteresis
      ) {
        selectedPose += 1;
      }
      while (
        selectedPose > 0 &&
        directionX < poseBoundaries[selectedPose - 1] - hysteresis
      ) {
        selectedPose -= 1;
      }
      if (selectedPose !== previousPose) renderPose(selectedPose);
    };

    const tick = (now: number) => {
      animationFrame = 0;
      if (disposed || !ready) return;

      const elapsed = lastFrameTime ? now - lastFrameTime : 16.67;
      lastFrameTime = now;
      const smoothing = 1 - Math.exp(-elapsed / smoothingTimeMs);
      const viewport = window.visualViewport;
      const viewportLeft = viewport?.offsetLeft ?? 0;
      const viewportWidth =
        viewport?.width ?? document.documentElement.clientWidth;
      targetX = Math.max(
        -1,
        Math.min(
          1,
          ((pointerX - viewportLeft) / Math.max(viewportWidth, 1)) * 2 - 1,
        ),
      );
      currentX += (targetX - currentX) * smoothing;

      if (Math.abs(targetX - currentX) < 0.002) {
        currentX = targetX;
        lastFrameTime = 0;
      }

      selectPoseWithHysteresis(currentX);
      if (Math.abs(targetX - currentX) > 0) {
        animationFrame = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTracking = () => {
      if (ready && !animationFrame) {
        animationFrame = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerX = event.clientX;
      scheduleTracking();
    };

    ready = true;
    scheduleTracking();

    if (supportsMouse) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerenter', onPointerMove, { passive: true });
    }

    return () => {
      disposed = true;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerenter', onPointerMove);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-aria-companion=""
      className="pointer-events-none absolute left-[76%] top-[5%] z-10 aspect-[2/3] w-[24%] max-w-[72px]"
    >
      <img
        ref={imageRef}
        src="/hayzum-avatar/aria_08.webp"
        alt=""
        draggable={false}
        fetchPriority="low"
        className="block h-full w-full select-none object-contain"
      />
    </div>
  );
}

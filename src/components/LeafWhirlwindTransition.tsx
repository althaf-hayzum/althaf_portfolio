import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLeafSprites } from './AutumnOverlay';

type WhirlLeaf = {
  x: number;
  y: number;
  size: number;
  angle: number;
  phase: number;
  delay: number;
  color: number;
  depth: number;
};

type CanvasQuality = { width: number; height: number; ratio: number };

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const getDeviceMemory = () => (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;

export function LeafWhirlwindTransition() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let active = false;
    let frame = 0;
    let timeline: gsap.core.Timeline | undefined;
    let width = 0;
    let height = 0;
    let leaves: WhirlLeaf[] = [];
    let sprites: HTMLCanvasElement[][] = [];
    let spriteTheme = '';
    let lastUrl = '';
    let isDay = false;
    let qualityScale = 1;
    let slowFrameBatches = 0;
    let frameTotal = 0;
    let frameCount = 0;
    let previousFrame = 0;
    let lastQuality: CanvasQuality = { width: 0, height: 0, ratio: 0 };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const area = width * height;
      const memory = getDeviceMemory();
      const cores = navigator.hardwareConcurrency || 8;
      const pixelBudget = Math.min(3_200_000, memory <= 4 ? 1_500_000 : cores <= 4 ? 2_200_000 : 3_200_000);
      const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(pixelBudget / Math.max(area, 1))) * qualityScale);
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (lastQuality.width !== pixelWidth || lastQuality.height !== pixelHeight || lastQuality.ratio !== ratio) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        lastQuality = { width: pixelWidth, height: pixelHeight, ratio };
      }
    };
    const prepare = () => {
      resize();
      isDay = document.documentElement.dataset.theme === 'day';
      const theme = isDay ? 'day' : 'night';
      if (theme !== spriteTheme) {
        sprites = getLeafSprites(isDay);
        spriteTheme = theme;
      }
      const memory = getDeviceMemory();
      const cores = navigator.hardwareConcurrency || 8;
      const maxLeaves = memory <= 4 || cores <= 4 ? 620 : width < 768 ? 420 : 1320;
      const targetLeaves = Math.max(180, Math.min(maxLeaves, Math.ceil(width * height / 1200)));
      // A jittered grid supplies the dense middle of the gust. Larger leaves
      // overlap the grid while a few foreground leaves pass close to the lens.
      const cols = Math.ceil(Math.sqrt(targetLeaves * width / Math.max(height, 1)));
      const rows = Math.ceil(targetLeaves / cols);
      let index = 0;
      for (let row = 0; row < rows && index < targetLeaves; row++) {
        for (let col = 0; col < cols && index < targetLeaves; col++) {
          const depth = Math.random() < 0.28 ? 2 : Math.random() < 0.55 ? 1 : 0;
          const leaf = leaves[index] || (leaves[index] = { x: 0, y: 0, size: 0, angle: 0, phase: 0, delay: 0, color: 0, depth: 0 });
          leaf.x = (col + 0.5 + (Math.random() - 0.5) * 0.45) * width / cols;
          leaf.y = (row + 0.5 + (Math.random() - 0.5) * 0.45) * height / rows;
          leaf.size = (depth === 2 ? 75 : depth === 1 ? 60 : 45) * (0.82 + Math.random() * 0.36);
          leaf.angle = Math.random() * Math.PI * 2;
          leaf.phase = Math.random() * Math.PI * 2;
          leaf.delay = Math.random() * 0.28;
          leaf.color = Math.floor(Math.random() * 4);
          leaf.depth = depth;
          index += 1;
        }
      }
      leaves.length = index;
      leaves.sort((a, b) => a.depth - b.depth);
    };
    const paint = (progress: number) => {
      ctx.clearRect(0, 0, width, height);
      // The backing becomes opaque at the handoff and fades only while
      // overlapping leaves are still covering the destination.
      const backing = progress < 0.5
        ? smooth(clamp((progress - 0.34) / 0.16))
        : 1 - smooth(clamp((progress - 0.5) / 0.18));
      if (backing > 0) {
        ctx.globalAlpha = backing;
        ctx.fillStyle = isDay ? '#8b4326' : '#51260f';
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }
      const cx = width * 0.48;
      const cy = height * 0.53;
      const radius = Math.hypot(width, height) * 0.92;
      for (const leaf of leaves) {
        const entering = progress <= 0.5;
        const phase = entering ? progress * 2 : (progress - 0.5) * 2;
        const local = smooth(clamp((phase - leaf.delay) / (1 - leaf.delay)));
        const amount = entering ? 1 - local : local;
        const dx = leaf.x - cx;
        const dy = leaf.y - cy;
        const distance = Math.hypot(dx, dy);
        const theta = Math.atan2(dy, dx) + amount * (2.8 + leaf.depth * 0.42);
        const r = distance + amount * radius * (0.55 + leaf.depth * 0.12);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r * (1 - amount * 0.18);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(leaf.angle + amount * (3 + leaf.depth) + Math.sin(leaf.phase + progress * 9) * 0.25);
        ctx.scale(0.72 + 0.28 * Math.abs(Math.cos(leaf.phase + progress * 8)), 1);
        ctx.globalAlpha = leaf.depth === 0 ? 0.48 : leaf.depth === 1 ? 0.78 : 0.84;
        ctx.drawImage(sprites[leaf.depth][leaf.color], -leaf.size / 2, -leaf.size / 2, leaf.size, leaf.size);
        ctx.restore();
      }
    };
    const navigate = (url: string, pop: boolean) => {
      const destination = new URL(url, location.href);
      if (!pop) history.pushState(null, '', destination.href);
      flushSync(() => window.dispatchEvent(new Event('portfolio:navigate')));
      ScrollTrigger.refresh();
      const id = decodeURIComponent(destination.hash.slice(1));
      window.dispatchEvent(new CustomEvent('portfolio:scroll', {
        detail: (id && document.getElementById(id)) || 0,
      }));
    };
    const finish = () => {
      cancelAnimationFrame(frame);
      canvas.style.visibility = 'hidden';
      canvas.style.pointerEvents = 'none';
      ctx.clearRect(0, 0, width, height);
      active = false;
      previousFrame = 0;
      timeline = undefined;
      window.dispatchEvent(new Event('portfolio:transitionend'));
    };
    const transition = (url: string, pop: boolean) => {
      if (active) return;
      lastUrl = url;
      if (reduced.matches) {
        navigate(url, pop);
        return;
      }
      active = true;
      frameTotal = 0;
      frameCount = 0;
      previousFrame = 0;
      slowFrameBatches = 0;
      window.dispatchEvent(new Event('portfolio:transitionstart'));
      try {
        prepare();
        canvas.style.visibility = 'visible';
        canvas.style.pointerEvents = 'auto';
        const clock = { progress: 0 };
        const render = () => {
          const now = performance.now();
          if (previousFrame) frameTotal += now - previousFrame;
          previousFrame = now;
          frameCount += 1;
          if (frameCount >= 30) {
            const average = frameTotal / frameCount;
            slowFrameBatches = average > 22 ? slowFrameBatches + 1 : Math.max(0, slowFrameBatches - 1);
            frameTotal = 0;
            frameCount = 0;
            if (slowFrameBatches >= 3 && qualityScale > 0.72) {
              qualityScale *= 0.85;
              slowFrameBatches = 0;
              resize();
            }
          }
          paint(clock.progress);
          if (active) frame = requestAnimationFrame(render);
        };
        render();
        timeline = gsap.timeline({ onComplete: finish, onInterrupt: finish })
          .to(clock, { progress: 0.5, duration: 0.82, ease: 'sine.inOut' })
          .call(() => {
            paint(0.5);
            navigate(lastUrl, pop);
          })
          .to(clock, { progress: 1, duration: 0.82, ease: 'sine.inOut' });
      } catch {
        finish();
        navigate(url, pop);
      }
    };
    const click = (event: MouseEvent) => {
      if (active) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || !['http:', 'https:'].includes(url.protocol)) return;
      if (url.pathname === location.pathname && !url.hash) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (url.href === location.href) {
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) window.dispatchEvent(new CustomEvent('portfolio:scroll', { detail: target }));
      } else transition(url.href, false);
    };
    const pop = (event: PopStateEvent) => {
      event.stopImmediatePropagation();
      if (active) {
        timeline?.kill();
        navigate(location.href, true);
      } else transition(location.href, true);
    };
    const block = (event: Event) => { if (active) event.preventDefault(); };
    const keys = (event: KeyboardEvent) => {
      if (active && ['Tab', ' ', 'Enter', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) event.preventDefault();
    };
    window.addEventListener('click', click, true);
    window.addEventListener('popstate', pop, true);
    window.addEventListener('wheel', block, { passive: false, capture: true });
    window.addEventListener('touchmove', block, { passive: false, capture: true });
    window.addEventListener('keydown', keys, true);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('click', click, true);
      window.removeEventListener('popstate', pop, true);
      window.removeEventListener('wheel', block, true);
      window.removeEventListener('touchmove', block, true);
      window.removeEventListener('keydown', keys, true);
      window.removeEventListener('resize', resize);
      timeline?.kill();
      finish();
      history.scrollRestoration = previousRestoration;
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{
    position: 'fixed', inset: 0, width: '100%', height: '100%',
    zIndex: 2147483647, visibility: 'hidden', pointerEvents: 'none',
  }} />;
}

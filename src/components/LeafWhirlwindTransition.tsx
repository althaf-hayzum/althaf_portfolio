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

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const prepare = () => {
      resize();
      isDay = document.documentElement.dataset.theme === 'day';
      const theme = isDay ? 'day' : 'night';
      if (theme !== spriteTheme) {
        sprites = getLeafSprites(isDay);
        spriteTheme = theme;
      }
      const mobile = width < 768;
      const lowPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
      // A jittered grid supplies the dense middle of the gust. Larger leaves
      // overlap the grid while a few foreground leaves pass close to the lens.
      const cell = mobile || lowPower ? 34 : 38;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      leaves = [];
      for (let row = -1; row <= rows; row++) {
        for (let col = -1; col <= cols; col++) {
          const depth = Math.random() < 0.28 ? 2 : Math.random() < 0.55 ? 1 : 0;
          leaves.push({
            x: (col + 0.5 + (Math.random() - 0.5) * 0.45) * cell,
            y: (row + 0.5 + (Math.random() - 0.5) * 0.45) * cell,
            size: (depth === 2 ? 75 : depth === 1 ? 60 : 45) * (0.82 + Math.random() * 0.36),
            angle: Math.random() * Math.PI * 2,
            phase: Math.random() * Math.PI * 2,
            delay: Math.random() * 0.28,
            color: Math.floor(Math.random() * 4),
            depth,
          });
        }
      }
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
      window.dispatchEvent(new Event('portfolio:transitionstart'));
      try {
        prepare();
        canvas.style.visibility = 'visible';
        canvas.style.pointerEvents = 'auto';
        const clock = { progress: 0 };
        const render = () => {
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

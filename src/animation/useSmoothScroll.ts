import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | undefined;
    const tick = (seconds: number) => lenis?.raf(seconds * 1000);
    const update = () => ScrollTrigger.update();
    const jump = (event: Event) => {
      const target = (event as CustomEvent<number | HTMLElement>).detail;
      if (target instanceof HTMLElement) {
        // Pinned sections reveal their composition as the viewport travels
        // through the section. Land inside that travel area so anchors show
        // the section's content rather than its initial blank/transition pose.
        const hasPinnedScene = Boolean(target.querySelector(':scope > .sticky, :scope > div > .sticky, :scope > div > div.sticky'));
        const travel = hasPinnedScene ? Math.max(0, target.offsetHeight - window.innerHeight) : 0;
        const offset = target.offsetTop + travel * 0.58;
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(offset, { immediate: true, force: true });
        } else window.scrollTo({ top: offset, behavior: 'instant' });
        ScrollTrigger.update();
      } else if (lenis) {
        lenis.resize();
        lenis.scrollTo(target, { immediate: true, force: true });
        ScrollTrigger.update();
      }
      else window.scrollTo({ top: target, behavior: 'instant' });
    };
    window.addEventListener('portfolio:scroll', jump);
    const configure = () => {
      if (lenis) {
        gsap.ticker.remove(tick);
        lenis.off('scroll', update);
        lenis.destroy();
        lenis = undefined;
      }
      if (!preference.matches) {
        lenis = new Lenis({ autoRaf: false, anchors: true, smoothWheel: true });
        lenis.on('scroll', update);
        gsap.ticker.add(tick);
      }
      ScrollTrigger.refresh();
    };
    configure();
    preference.addEventListener('change', configure);
    return () => {
      preference.removeEventListener('change', configure);
      window.removeEventListener('portfolio:scroll', jump);
      gsap.ticker.remove(tick);
      lenis?.off('scroll', update);
      lenis?.destroy();
    };
  }, []);
}

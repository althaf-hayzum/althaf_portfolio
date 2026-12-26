import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Decorative WebGL orbit behind the portrait. Content remains usable without WebGL. */
export function HeroOrbit() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void import('three').then((THREE) => {
      if (cancelled) return;
      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      element.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
      camera.position.z = 5;
      const geometry = new THREE.TorusGeometry(1.45, 0.008, 8, 160);
      const material = new THREE.MeshBasicMaterial({ color: 0x859cc4, transparent: true, opacity: 0.38 });
      const orbit = new THREE.Group();
      const ring = new THREE.Mesh(geometry, material);
      ring.scale.set(1, 0.72, 1);
      orbit.add(ring);
      orbit.rotation.set(0.35, -0.45, -0.45);
      scene.add(orbit);
      const resize = () => {
        const { clientWidth: width, clientHeight: height } = element;
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        renderer.render(scene, camera);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      const trigger = ScrollTrigger.create({
        trigger: '#hero', start: 'top top', end: 'bottom top',
        onUpdate: (self) => {
          orbit.rotation.y = -0.45 + self.progress * 1.3;
          material.opacity = 0.38 * (1 - self.progress);
          renderer.render(scene, camera);
        },
      });
      resize();
      cleanup = () => {
        trigger.kill();
        observer.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => { /* The hero remains available if the scene cannot load. */ });

    return () => { cancelled = true; cleanup?.(); };
  }, []);

  return <div ref={host} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[min(74vh,580px)] w-[min(64vw,620px)] -translate-x-1/2 -translate-y-1/2 opacity-60 md:opacity-100" />;
}

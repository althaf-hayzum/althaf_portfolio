import { useEffect, useRef } from 'react';

type Leaf = {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  phase: number;
  angle: number;
  spin: number;
  tumble: number;
  depth: number;
  color: number;
  velocityX: number;
  velocityY: number;
  spinVelocity: number;
};

const getDeviceMemory = () => (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;

export const palettes = [
  ['#eea343', '#873e17', '#ffe0a0'],
  ['#db6139', '#752819', '#ffb778'],
  ['#d9ad49', '#775821', '#ffe3a0'],
  ['#c74a32', '#69231c', '#ff9963'],
];
export const dayPalettes = [
  ['#c45a12', '#4a1d08', '#ffb347'],
  ['#b83b20', '#42120d', '#ff8050'],
  ['#a87908', '#3f2d06', '#f5c044'],
  ['#a51f26', '#3b1015', '#f16a56'],
];

const spriteSets = new Map<boolean, HTMLCanvasElement[][]>();
let grainTile: HTMLCanvasElement | undefined;

function getGrainTile() {
  if (grainTile) return grainTile;
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const ctx = tile.getContext('2d');
  if (!ctx) return tile;

  const noise = ctx.createImageData(tile.width, tile.height);
  let seed = 1357;
  for (let i = 0; i < noise.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const light = seed % 2 === 0;
    const value = light ? 255 : 0;
    noise.data[i] = value;
    noise.data[i + 1] = value;
    noise.data[i + 2] = value;
    noise.data[i + 3] = light ? 36 : 32;
  }
  ctx.putImageData(noise, 0, 0);
  grainTile = tile;
  return tile;
}

export function getLeafSprites(isDay: boolean) {
  const cached = spriteSets.get(isDay);
  if (cached) return cached;
  const colors = isDay ? dayPalettes : palettes;
  const sprites = [0, 1, 2].map((depth) =>
    colors.map((palette) => makeLeafSprite(palette, depth)),
  );
  spriteSets.set(isDay, sprites);
  return sprites;
}

// A folded, lobed leaf with a lit ridge, branching veins and surface grain.
// Cache the artwork so the animation never redraws its details.
export function makeLeafSprite(palette: string[], depth: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.translate(160, 153);
  if (depth === 2) ctx.filter = 'blur(1.1px)';
  const outline = new Path2D();
  outline.moveTo(4, -143);
  outline.bezierCurveTo(12, -121, 35, -115, 42, -94);
  outline.quadraticCurveTo(53, -92, 58, -102);
  outline.bezierCurveTo(62, -83, 72, -70, 68, -53);
  outline.quadraticCurveTo(83, -51, 88, -63);
  outline.bezierCurveTo(96, -39, 93, -24, 84, -10);
  outline.quadraticCurveTo(99, -9, 104, -20);
  outline.bezierCurveTo(105, 11, 91, 29, 74, 43);
  outline.quadraticCurveTo(84, 45, 90, 40);
  outline.bezierCurveTo(76, 67, 45, 92, -1, 110);
  outline.bezierCurveTo(-39, 100, -66, 79, -82, 53);
  outline.quadraticCurveTo(-72, 55, -69, 49);
  outline.bezierCurveTo(-94, 31, -105, 11, -102, -12);
  outline.quadraticCurveTo(-92, -4, -84, -9);
  outline.bezierCurveTo(-96, -28, -94, -46, -86, -61);
  outline.quadraticCurveTo(-79, -49, -68, -51);
  outline.bezierCurveTo(-73, -73, -65, -88, -58, -99);
  outline.quadraticCurveTo(-52, -90, -43, -93);
  outline.bezierCurveTo(-30, -118, -10, -122, 4, -143);
  outline.closePath();
  const surface = ctx.createLinearGradient(-100, -80, 100, 65);
  surface.addColorStop(0, palette[1]);
  surface.addColorStop(0.28, palette[0]);
  surface.addColorStop(0.49, palette[2]);
  surface.addColorStop(0.53, palette[0]);
  surface.addColorStop(0.8, palette[1]);
  surface.addColorStop(1, palette[0]);
  ctx.fillStyle = surface;
  ctx.fill(outline);
  ctx.save();
  ctx.clip(outline);
  const sheen = ctx.createRadialGradient(-28, -72, 2, -15, -55, 150);
  sheen.addColorStop(0, 'rgba(255,235,180,0.26)');
  sheen.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-110, -150, 220, 270);
  // Reuse one fine noise tile instead of issuing thousands of tiny draw calls.
  const grain = ctx.createPattern(getGrainTile(), 'repeat');
  if (grain) {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = grain;
    ctx.fillRect(-110, -150, 220, 270);
    ctx.globalAlpha = 1;
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const y = 87 - i * 25;
    const reach = 88 * Math.sin(((y + 145) / 255) * Math.PI);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(side * reach * 0.45, y - 12, side * reach, y - 42);
      ctx.strokeStyle = palette[2];
      ctx.globalAlpha = 0.53;
      ctx.lineWidth = 1.8 - i * 0.1;
      ctx.stroke();
      for (let j = 1; j <= 3; j++) {
        const vx = side * reach * j / 4;
        const vy = y - 30 * j / 4;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.quadraticCurveTo(vx + side * 9, vy - 8, vx + side * 13, vy - 18);
        ctx.lineWidth = 0.75;
        ctx.globalAlpha = 0.32;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = palette[2];
  ctx.lineWidth = 2;
  ctx.stroke(outline);
  ctx.beginPath();
  ctx.moveTo(-9, 137);
  ctx.quadraticCurveTo(5, 109, 0, 76);
  ctx.quadraticCurveTo(-5, -5, 4, -139);
  ctx.strokeStyle = palette[2];
  ctx.lineWidth = 3;
  ctx.stroke();
  return canvas;
}

export function AutumnOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compact = window.matchMedia('(max-width: 767px)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const lowPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
    let intersectsViewport = false;
    let isDay = document.documentElement.dataset.theme === 'day';
    let sprites = getLeafSprites(isDay);
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let cursorActive = false;
    const onPointer = (event: PointerEvent) => {
      if (!finePointer.matches || motion.matches || event.pointerType === 'touch') return;
      cursorX = event.clientX;
      cursorY = event.clientY;
      cursorActive = true;
      targetX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    const resetPointer = () => { targetX = 0; targetY = 0; cursorActive = false; };
    const themeObserver = new MutationObserver(() => {
      const nextDay = document.documentElement.dataset.theme === 'day';
      if (nextDay === isDay) return;
      isDay = nextDay;
      sprites = getLeafSprites(isDay);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    let width = 0;
    let height = 0;
    let leaves: Leaf[] = [];
    let frame = 0;
    let transitionActive = false;
    let lastTime = 0;
    let qualityScale = 1;
    let slowFrameBatches = 0;
    let frameTotal = 0;
    let frameCount = 0;
    let previousFrame = 0;
    let lastCanvasWidth = 0;
    let lastCanvasHeight = 0;
    let lastRatio = 0;
    const random = (min: number, max: number) => min + Math.random() * (max - min);
    const createLeaf = (initial: boolean): Leaf => {
      const roll = Math.random();
      const depth = roll < 0.55 ? 0 : roll < 0.88 ? 1 : 2;
      return {
        x: random(0, width),
        y: initial ? random(0, height) : random(-90, -20),
        size: depth === 0 ? random(28, 48) : depth === 1 ? random(62, 96) : random(112, 158),
        speed: depth === 0 ? random(5, 10) : depth === 1 ? random(9, 16) : random(14, 23),
        sway: random(8, 20),
        phase: random(0, Math.PI * 2),
        angle: random(0, Math.PI * 2),
        spin: random(-0.18, 0.18),
        tumble: random(0.3, 0.65),
        depth,
        color: Math.floor(random(0, palettes.length)),
        velocityX: 0,
        velocityY: 0,
        spinVelocity: 0,
      };
    };
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const area = width * height;
      const memory = getDeviceMemory();
      const cores = navigator.hardwareConcurrency || 8;
      const pixelBudget = Math.min(3_000_000, memory <= 4 ? 1_400_000 : cores <= 4 ? 2_100_000 : 3_000_000);
      const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, compact.matches ? 1.5 : 1.8, Math.sqrt(pixelBudget / Math.max(area, 1))) * qualityScale);
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (pixelWidth !== lastCanvasWidth || pixelHeight !== lastCanvasHeight || ratio !== lastRatio) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        lastCanvasWidth = pixelWidth;
        lastCanvasHeight = pixelHeight;
        lastRatio = ratio;
      }
      const budget = compact.matches ? 5 : lowPower ? 8 : 13;
      const count = Math.max(5, Math.round(budget * random(0.8, 1.1)));
      leaves = Array.from({ length: count }, () => createLeaf(true));
      leaves.sort((a, b) => a.depth - b.depth);
    };
    const draw = (time: number) => {
      if (!intersectsViewport || document.hidden) { frame = 0; return; }
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      if (previousFrame) frameTotal += time - previousFrame;
      previousFrame = time;
      frameCount += 1;
      if (frameCount >= 45) {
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
      const ease = 1 - Math.exp(-dt * 3);
      pointerX += (targetX - pointerX) * ease;
      pointerY += (targetY - pointerY) * ease;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < leaves.length; i++) {
        let leaf = leaves[i];
        leaf.phase += dt * leaf.tumble;
        const parallax = finePointer.matches ? [2, 6, 12][leaf.depth] : 0;
        const drawX = leaf.x + Math.sin(leaf.phase) * leaf.sway * 0.45 - pointerX * parallax;
        const drawY = leaf.y - pointerY * parallax;
        if (cursorActive && finePointer.matches) {
          const dx = drawX - cursorX;
          const dy = drawY - cursorY;
          const distance = Math.hypot(dx, dy);
          const radius = 24 + leaf.size * 0.42;
          if (distance < radius) {
            // A soft force gives the leaf momentum, including when the cursor is still.
            const strength = (1 - distance / radius) ** 2 * 650;
            const nx = distance > 0.5 ? dx / distance : Math.cos(leaf.angle);
            const ny = distance > 0.5 ? dy / distance : Math.sin(leaf.angle);
            leaf.velocityX += nx * strength * dt;
            leaf.velocityY += ny * strength * dt;
            leaf.spinVelocity += nx * strength * 0.012 * dt;
          }
        }
        const drag = Math.exp(-2.8 * dt);
        leaf.velocityX *= drag;
        leaf.velocityY *= drag;
        const speed = Math.hypot(leaf.velocityX, leaf.velocityY);
        if (speed > 150) {
          leaf.velocityX *= 150 / speed;
          leaf.velocityY *= 150 / speed;
        }
        leaf.spinVelocity *= Math.exp(-2 * dt);
        leaf.x += leaf.velocityX * dt;
        leaf.y += leaf.velocityY * dt;
        leaf.x += (Math.sin(leaf.phase * 1.4) * leaf.sway + 3) * dt;
        leaf.y += leaf.speed * dt;
        leaf.angle += (leaf.spin + leaf.spinVelocity) * dt;
        if (leaf.y > height + 60 || leaf.x < -80 || leaf.x > width + 80) {
          leaf = leaves[i] = createLeaf(false);
        }
        ctx.save();
        ctx.translate(
          leaf.x + Math.sin(leaf.phase) * leaf.sway * 0.45 - pointerX * parallax,
          leaf.y - pointerY * parallax,
        );
        ctx.rotate(leaf.angle + Math.sin(leaf.phase) * 0.24);
        // Foreshortening gives a flat sprite the appearance of turning in space.
        ctx.scale(0.72 + Math.abs(Math.cos(leaf.phase)) * 0.28, 1);
        ctx.globalAlpha = (leaf.depth === 0 ? 0.66 : leaf.depth === 1 ? 0.9 : 0.98)
          * (0.94 + Math.sin(leaf.phase) * 0.06) * (isDay ? 1 : 0.84 / 0.98);
        ctx.drawImage(sprites[leaf.depth][leaf.color], -leaf.size / 2, -leaf.size / 2, leaf.size, leaf.size);
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      previousFrame = 0;
      frameTotal = 0;
      frameCount = 0;
      pointerX = pointerY = targetX = targetY = 0;
      cursorActive = false;
      ctx.clearRect(0, 0, width, height);
      if (!motion.matches && !document.hidden && !transitionActive && intersectsViewport && !frame) frame = requestAnimationFrame(draw);
    };
    const pauseForTransition = () => {
      transitionActive = true;
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      ctx.clearRect(0, 0, width, height);
    };
    const resumeAfterTransition = () => {
      transitionActive = false;
      if (!motion.matches && !document.hidden && intersectsViewport && !frame) {
        lastTime = 0;
        frame = requestAnimationFrame(draw);
      }
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      intersectsViewport = entry.isIntersecting && entry.intersectionRatio > 0;
      if (!intersectsViewport) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        previousFrame = 0;
        ctx.clearRect(0, 0, width, height);
      } else if (!motion.matches && !document.hidden && !transitionActive && !frame) {
        lastTime = 0;
        previousFrame = 0;
        frame = requestAnimationFrame(draw);
      }
    }, { threshold: 0 });
    visibilityObserver.observe(canvas);
    resize();
    sync();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', resetPointer);
    window.addEventListener('blur', resetPointer);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    window.addEventListener('portfolio:transitionstart', pauseForTransition);
    window.addEventListener('portfolio:transitionend', resumeAfterTransition);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', resetPointer);
      window.removeEventListener('blur', resetPointer);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      window.removeEventListener('portfolio:transitionstart', pauseForTransition);
      window.removeEventListener('portfolio:transitionend', resumeAfterTransition);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] h-full w-full"
    />
  );
}

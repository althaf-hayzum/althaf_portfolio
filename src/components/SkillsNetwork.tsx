import {
  siClaude,
  siCursor,
  siFigma,
  siFramer,
  siGooglegemini,
  siGsap,
  siJavascript,
  siReact,
  siThreedotjs,
  siTypescript,
} from 'simple-icons';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { skillGroups } from '../data/content';
import codexLogo from '@lobehub/icons-static-svg/icons/codex.svg';
import openaiLogo from '@lobehub/icons-static-svg/icons/openai.svg';

type BrandMark = { path: string; title: string; hex: string };

const groupNumbers: Record<string, string> = {
  design: '01',
  development: '02',
  ai: '03',
  motion: '04',
};

const brandMarks: Record<string, BrandMark> = {
  Figma: siFigma,
  Framer: siFramer,
  'UI/UX': siFigma,
  JavaScript: siJavascript,
  React: siReact,
  TypeScript: siTypescript,
  'AI / AI Tools': { path: '', title: 'OpenAI', hex: 'FFFFFF' },
  ChatGPT: { path: '', title: 'OpenAI', hex: 'FFFFFF' },
  Claude: siClaude,
  Gemini: siGooglegemini,
  Cursor: siCursor,
  Codex: { path: '', title: 'Codex', hex: 'FFFFFF' },
  GSAP: siGsap,
  'Three.js': siThreedotjs,
  'React Three Fiber': siReact,
};

const skillConnections = skillGroups.flatMap((group) => [
  ...(group.featured ? [{ groupId: group.id, name: group.featured }] : []),
  ...group.items.map((name) => ({ groupId: group.id, name })),
]);

function connectionGradientId(layout: string, name: string) {
  const token = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `skill-gradient-${layout}-${token}`;
}

const energyStops = [
  { offset: '0%', color: '#84F8FF' },
  { offset: '25%', color: '#48A8FF' },
  { offset: '50%', color: '#818DFF' },
  { offset: '75%', color: '#C38BEE' },
  { offset: '100%', color: '#84F8FF' },
];

function SkillIcon({ name, className }: { name: string; className: string }) {
  const mark = brandMarks[name];
  if (!mark) return null;

  const imageSource = name === 'Codex' ? codexLogo : name === 'ChatGPT' || name === 'AI / AI Tools' ? openaiLogo : undefined;
  if (imageSource) {
    return (
      <img
        src={imageSource}
        alt=""
        aria-hidden="true"
        className={`${className} theme-monochrome-logo`}
      />
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      role="img"
      style={{ color: mark.hex === '000000' ? 'var(--color-text)' : `#${mark.hex}` }}
    >
      <title>{mark.title}</title>
      <path d={mark.path} />
    </svg>
  );
}

function desktopNodeClass(item: string, featured = false) {
  const base =
    'skill-glass-chip relative z-20 flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-sm font-semibold text-[var(--color-text)]';
  if (featured) {
    return `${base} skill-glass-chip--featured col-span-full min-h-[58px] justify-center gap-2.5 px-4 text-base font-bold tracking-[-0.03em]`;
  }
  if (item === 'GSAP') {
    return `${base} skill-glass-chip--accent text-[var(--color-accent)]`;
  }
  return base;
}

function updateSkillPointer(event: ReactPointerEvent<HTMLSpanElement>) {
  if (event.pointerType === 'touch') return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
  event.currentTarget.style.setProperty('--skill-tilt-x', `${((0.5 - y) * 9).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--skill-tilt-y', `${((x - 0.5) * 12).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--skill-shine-x', `${(x * 100).toFixed(1)}%`);
  event.currentTarget.style.setProperty('--skill-shine-y', `${(y * 100).toFixed(1)}%`);
}

function resetSkillPointer(event: ReactPointerEvent<HTMLSpanElement>) {
  event.currentTarget.style.setProperty('--skill-tilt-x', '0deg');
  event.currentTarget.style.setProperty('--skill-tilt-y', '0deg');
  event.currentTarget.style.setProperty('--skill-shine-x', '22%');
  event.currentTarget.style.setProperty('--skill-shine-y', '0%');
}

function NodeContents({ name, featured = false }: { name: string; featured?: boolean }) {
  return (
    <>
      <SkillIcon
        name={name}
        className={featured ? 'h-8 w-8 shrink-0' : 'h-6 w-6 shrink-0'}
      />
      <span data-skill-item="" className={featured ? 'text-base font-bold leading-tight' : 'text-sm font-semibold leading-tight'}>
        {name}
      </span>
    </>
  );
}

/**
 * Desktop skill groups occupy four grid zones around the persistent portrait.
 * The empty center column protects the portrait and the card grid prevents
 * collisions. Mobile keeps its compact grouped-card layout.
 */
export function SkillsNetwork() {
  return (
    <>
      <svg
        data-skill-connections=""
        className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="skill-line-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="skill-core-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.7" result="coreBlur" />
            <feMerge>
              <feMergeNode in="coreBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {[...skillConnections.map(({ name }) => ({ layout: 'desktop', name })),
            ...skillGroups.map(({ id }) => ({ layout: 'mobile', name: id }))].map(
            ({ layout, name }) => (
              <linearGradient
                key={connectionGradientId(layout, name)}
                id={connectionGradientId(layout, name)}
                data-skill-gradient=""
                data-skill-gradient-layout={layout}
                data-skill-gradient-link={name}
                gradientUnits="userSpaceOnUse"
                spreadMethod="repeat"
                x1="0"
                y1="0"
                x2="1"
                y2="0"
              >
                {energyStops.map((stop) => (
                  <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
                ))}
              </linearGradient>
            ),
          )}
        </defs>
        {skillConnections.map(({ groupId, name }, index) => (
          <g key={`desktop-${name}`} className="hidden md:block">
            <path
              data-skill-branch=""
              data-skill-connection-group={groupId}
              data-skill-link={name}
              data-skill-layout="desktop"
              fill="none"
              stroke={`url(#${connectionGradientId('desktop', name)})`}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="miter"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
            <path
              data-skill-connection=""
              data-skill-connection-group={groupId}
              data-skill-link={name}
              data-skill-layout="desktop"
              fill="none"
              stroke={`url(#${connectionGradientId('desktop', name)})`}
              strokeWidth={4.6 + (index % 4) * 0.3}
              strokeOpacity="0.58"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
            <path
              data-skill-core=""
              data-skill-connection-group={groupId}
              data-skill-link={name}
              data-skill-layout="desktop"
              fill="none"
              stroke="#E9FCFF"
              strokeWidth="1.35"
              strokeOpacity="0.72"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-core-glow)"
            />
            <path
              data-skill-trail=""
              data-skill-connection-group={groupId}
              data-skill-link={name}
              data-skill-layout="desktop"
              fill="none"
              stroke="#F5FCFF"
              strokeWidth="5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
            <path
              data-skill-trail-secondary=""
              data-skill-connection-group={groupId}
              data-skill-link={name}
              data-skill-layout="desktop"
              fill="none"
              stroke="#A5F5FF"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
          </g>
        ))}
        {skillGroups.map((group) => (
          <g key={`mobile-${group.id}`} className="md:hidden">
            <path
              data-skill-branch=""
              data-skill-connection-group={group.id}
              data-skill-link={group.id}
              data-skill-layout="mobile"
              fill="none"
              stroke={`url(#${connectionGradientId('mobile', group.id)})`}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="miter"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
            <path
              data-skill-connection=""
              data-skill-connection-group={group.id}
              data-skill-link={group.id}
              data-skill-layout="mobile"
              fill="none"
              stroke={`url(#${connectionGradientId('mobile', group.id)})`}
              strokeWidth="4.8"
              strokeOpacity="0.58"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
            <path
              data-skill-core=""
              data-skill-connection-group={group.id}
              data-skill-link={group.id}
              data-skill-layout="mobile"
              fill="none"
              stroke="#E9FCFF"
              strokeWidth="1.35"
              strokeOpacity="0.72"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-core-glow)"
            />
            <path
              data-skill-trail=""
              data-skill-connection-group={group.id}
              data-skill-link={group.id}
              data-skill-layout="mobile"
              fill="none"
              stroke="#F5FCFF"
              strokeWidth="5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
            <path
              data-skill-trail-secondary=""
              data-skill-connection-group={group.id}
              data-skill-link={group.id}
              data-skill-layout="mobile"
              fill="none"
              stroke="#A5F5FF"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#skill-line-glow)"
            />
          </g>
        ))}
      </svg>

      <div className="absolute inset-0 z-20 hidden md:block" aria-label="Skills around the portrait" data-skills-layout="desktop">
        <div className="skill-orbit-grid">
          {skillGroups.map((group) => (
            <section key={group.id} className={`skill-cluster skill-cluster--${group.id}`} aria-label={`${group.label} skills`}>
              <h3
                data-skill-node=""
                className="skill-cluster-title text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-text)]"
              >
                {groupNumbers[group.id]} / {group.label}
              </h3>

              <div className="skill-cluster-grid">
                {group.featured && (
                  <span
                    data-skill-node=""
                    className={desktopNodeClass(group.featured, true)}
                    aria-label={group.featured}
                    data-skill-link={group.featured}
                    onPointerMove={updateSkillPointer}
                    onPointerLeave={resetSkillPointer}
                  >
                    <NodeContents name={group.featured} featured />
                  </span>
                )}

                {group.items.map((item) => (
                  <span
                    key={item}
                    data-skill-node=""
                    className={desktopNodeClass(item)}
                    aria-label={item}
                    data-skill-link={item}
                    onPointerMove={updateSkillPointer}
                    onPointerLeave={resetSkillPointer}
                  >
                    <NodeContents name={item} />
                  </span>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <div className="absolute inset-0 md:hidden" aria-label="Skills around the portrait" data-skills-layout="mobile">
        {skillGroups.map((group) => (
          <article
            key={group.id}
            data-skill-node=""
            data-skill-link={group.id}
            className={`absolute z-20 w-[120px] rounded-xl border border-[var(--color-border-soft)] bg-[var(--color-surface)]/95 p-3 shadow-[0_18px_54px_-28px_var(--color-shadow)] backdrop-blur-xl ${
              group.id === 'design'
                ? 'left-0 top-[calc(50%-223px)]'
                : group.id === 'development'
                  ? 'right-0 top-[calc(50%-223px)]'
                  : group.id === 'ai'
                    ? 'left-0 top-[calc(50%+92px)]'
                    : 'right-0 top-[calc(50%+92px)]'
            }`}
            aria-label={`${group.label}: ${group.featured ? `${group.featured}, ` : ''}${group.items.join(', ')}`}
          >
            <p className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2 text-[8px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
              {groupNumbers[group.id]} / {group.label}
              {group.id === 'ai' && (
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_12px_var(--color-accent)]" />
              )}
            </p>

            {group.featured && (
              <p
                data-skill-item=""
                data-skill-link={group.featured}
                className="mt-2 flex items-center gap-2 text-[11px] font-medium leading-tight tracking-[-0.04em] text-[var(--color-text)]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
              <SkillIcon name={group.featured} className="h-6 w-6 shrink-0" />
                {group.featured}
              </p>
            )}

            <ul className="mt-2 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  data-skill-item=""
                  data-skill-link={item}
                  className={`inline-flex max-w-full items-center gap-1 rounded-md border px-1.5 py-1 text-xs leading-tight ${
                    item === 'GSAP'
                      ? 'border-[var(--color-accent)]/35 bg-[var(--color-accent)]/[0.08] text-[var(--color-accent)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-glass)] text-[var(--color-text-soft)]'
                  }`}
                >
                  <SkillIcon name={item} className="h-4 w-4 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}

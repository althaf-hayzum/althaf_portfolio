import { useEffect, useLayoutEffect, useState } from 'react';
import { site } from '../data/content';
import SkyToggle from './ui/sky-toggle';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    window.addEventListener('portfolio:navigate', closeMenu);
    return () => window.removeEventListener('portfolio:navigate', closeMenu);
  }, []);
  const [theme, setTheme] = useState<'day' | 'night'>(() => {
    try {
      return window.localStorage.getItem('portfolio-theme') === 'day' ? 'day' : 'night';
    } catch {
      return 'night';
    }
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // The in-memory theme still works when storage is unavailable.
    }
  }, [theme]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4">
      {/*
        Legibility scrim: fades scrolling content out before it reaches the
        nav row, so the pill nav stays visually clear as the Hero heading
        scrolls past it. Invisible at rest — it only does anything once
        content scrolls underneath. Not a design element, purely functional.
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg)]/70 to-transparent"
      />
      <nav
        className="relative mx-auto mt-4 flex w-fit max-w-full items-center gap-3 rounded-full border border-[var(--color-border-soft)] bg-[var(--color-surface)] px-3 py-2 shadow-lg backdrop-blur-md md:gap-5 md:px-4"
        aria-label="Primary"
      >
        <a
          href="#hero"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-soft)] text-sm font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ fontFamily: 'var(--font-display)' }}
          aria-label="Home"
        >
          AH
        </a>

        <ul className="hidden items-center gap-4 text-base font-medium text-[var(--color-text)] lg:flex">
          {site.navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-full px-1 py-2 transition-colors hover:text-[var(--color-text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <SkyToggle checked={theme === 'night'} onChange={(isNight) => setTheme(isNight ? 'night' : 'day')} />

        <button
          type="button"
          className="rounded-full border border-[var(--color-border-soft)] px-3 py-2 text-sm font-semibold lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="compact-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <a
          href="#contact"
          className="inline-flex min-h-8 shrink-0 items-center rounded-full bg-[var(--color-nav-cta-bg)] px-3.5 text-xs font-semibold text-[var(--color-nav-cta-text)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => setMenuOpen(false)}
        >
          Let's Connect
        </a>
      </nav>
      {menuOpen && (
        <ul id="compact-navigation" className="relative mx-auto mt-2 grid max-w-xs gap-1 rounded-2xl border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-3 text-base font-medium shadow-lg lg:hidden">
          {site.navLinks.map((link) => (
            <li key={link.href}>
              <a className="block rounded-xl px-4 py-2 hover:bg-[var(--color-glass)] focus-visible:outline-2" href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

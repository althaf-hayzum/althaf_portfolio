# Althaf Hayzum Portfolio — Current Project Handoff

**Updated:** 2026-10-10
**Purpose:** Transferable technical and operational handoff for any AI coding agent or developer (not tied to Codex). This document records the current repository state and the latest Contact form production investigation. Verify the source and live deployment before acting; external dashboard state can change independently of this checkout.

## Current handoff status — 2026-10-10

This section updates the repository state after the case-study routing fix. It supplements the Contact investigation below; it does not replace that history.

### Verified in the current checkout and Git history

- The repository is on branch `main`, with `HEAD` and `origin/main` at `2d18ce3` (`Fix Vercel case-study route rewrites`). The configured `origin` is `https://github.com/althaf-hayzum/althaf_portfolio.git`.
- `vercel.json` is committed in `2d18ce3`. It rewrites `/projects/albeefy` and `/projects/hayzumi` to `/` so the Vite single-page app can handle each path.
- `src/App.tsx` dispatches those exact paths to `AlBeefyCaseStudy` and `HayzumiCaseStudy`. `src/sections/Projects.tsx` uses matching ordinary anchor links (`<a href>`); no React Router is installed or used.
- At the time of this handoff update, `HANDOFF.md` is the only modified tracked file. `.env.local` exists locally, is ignored by `.gitignore`, and is not tracked. Do not read or copy its values into documentation or source control.

### Previously reported live tests — not repeated during this handoff edit

- The immediately preceding route-fix task reported that, on `https://althaf-portfolio-five.vercel.app/`, both project Details links opened their matching case-study pages.
- That task also reported successful direct navigation and refresh of both `https://althaf-portfolio-five.vercel.app/projects/albeefy` and `https://althaf-portfolio-five.vercel.app/projects/hayzumi` after the rewrite deployment.
- Those are recorded as results from the prior task, not as fresh tests performed while editing this document. Re-test if deployment state or routing changes.

### Not verified in this handoff update

- No app build, lint, accessibility audit, responsive browser pass, GSAP boundary test, production URL check, or Supabase submission was run while updating this document.
- Historical Contact and deployment evidence is preserved in the detailed investigation below; because dashboard state can change, verify it again before relying on it for a new infrastructure change.

### Remaining work

- Use the continuation checklist near the end of this document to choose and verify future work. Do not mark an item complete without current evidence.

## Read this first — current production Contact investigation

This section records the most recent task and its final verified state. The production Vercel configuration and redeployment, live browser POST, Supabase RLS policy, and database row have all been checked. No portfolio source files were changed; only this handoff document was updated.

### User goal and constraints

The user reported that the Contact form on `https://althaf-portfolio-five.vercel.app/` displays “Message could not be sent. Please try again.” They asked for the real failure to be diagnosed using the production browser and network, then for the two confirmed blockers to be fixed: Vercel production environment configuration and the INSERT-only RLS policy on Supabase `public.contact_messages`. They authorized a new production deployment and a synthetic end-to-end test, including confirming the inserted row. The visual design must remain unchanged. Do not use a Supabase `service_role` or secret key in browser code, do not disable RLS, and do not open anonymous SELECT/UPDATE/DELETE access.

### Verified application/source behavior

- The Supabase client is created in `src/lib/supabase.ts` using `createClient` from `@supabase/supabase-js`.
- The client reads exactly `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `import.meta.env`. It exports `null` if either value is missing.
- `@supabase/supabase-js` is installed and declared in `package.json` (currently `^2.117.2`).
- `src/sections/Contact.tsx` submits the trimmed `name`, `email`, and `message` fields to `.from('contact_messages').insert(...)`.
- A missing client immediately produces the existing generic error state without making a network request. Supabase returned errors and caught exceptions also produce that generic UI state; the actual error is not logged to the console. Do not change the UI to debug this unless separately requested.
- The browser client is intended to use a publishable key. The key value is intentionally omitted from this handoff. Never print it in a terminal transcript, report, screenshot, commit, or documentation.
- `.env.local` contains local development configuration. Treat all env files and credentials as private. Do not copy their values into the repository or this file.

### Production browser and bundle evidence already gathered

- Before the fresh redeployment, the deployed page was opened at the production URL and submitted with synthetic diagnostic values; it displayed “Message could not be sent. Please try again.” and made no Supabase request. The then-current HTML referenced `/assets/index-D6TR1zKB.js`, whose public bundle lacked the expected project URL, publishable-key marker, and `contact_messages` string. This was the pre-redeploy state.
- After the fresh deployment, the custom production alias `https://althaf-portfolio-five.vercel.app` returned HTTP 200 and referenced `/assets/index-Cok1FFep.js`. Boolean-only checks of that bundle confirmed the expected project endpoint, a publishable-key marker, and `contact_messages` were present. The key value was never printed.
- The production Contact form was submitted with synthetic values. First, name `Production Test`, email `production-test@example.com`, and message `Production Supabase integration test`; the UI displayed **“Message sent. Thank you.”** The Supabase Table Editor confirmed this row as ID `9`.
- A second production browser submission was captured with Playwright against the live production alias. Its POST reached `https://xyhybxmveqgvugpnpevm.supabase.co/rest/v1/contact_messages` and returned **HTTP 201**. The form showed **“Message sent. Thank you.”**; no request failure, browser console error, or page error was observed.
- The Table Editor then confirmed the second synthetic row as ID `10`, with the generated diagnostic email `codex-contact-1791452156415@example.com`. The test row is present in `public.contact_messages`.
- An anonymous read-only REST GET for the first test email returned **HTTP 200 with zero visible rows**, confirming the anon role could not read that row through the Data API.
- A prior direct anonymous REST insert returned **HTTP 401**, Postgres code **42501**, `new row violates row-level security policy for table "contact_messages"`. This older failure predates the currently verified successful POST. The cause of the discrepancy is not established; the RLS policy was not changed by this agent.
- The production test produced no browser console errors or page errors. A separate local rejection-path automation attempt timed out and is not counted as a verified rejection-state test.
- A separate local browser automation attempt against `http://127.0.0.1:5174` to exercise the form rejection state timed out while waiting for the UI error text. It did not establish a local form-pass result. The direct REST 401 is the confirmed Supabase rejection evidence.

### Vercel dashboard work completed

- Vercel was opened in the authenticated account `althafishere22-1238`. The project is `althaf-portfolio`, serving `althaf-portfolio-five.vercel.app`.
- Its latest observed Ready production deployment at the start of this task was branch `main`, commit `f207827` (“Add SEO metadata and crawler configuration”).
- In Vercel Project Settings → Environment Variables, both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` were confirmed in the **Production** scope. The URL matched the user-provided Supabase project URL. Values remain omitted.
- The earlier Vercel settings state was missing the publishable-key variable; it was subsequently added as a Production Config variable. No environment variable value is included in this handoff.
- A fresh Production redeploy was triggered from deployment actions on 2026-10-08. Vercel created deployment `2bJxmcttF1o6Ch6v7MStXdYr7HbP` from `main` / `f207827 Add SEO metadata and crawler configuration`; its unique host is `althaf-portfolio-o51y4lmmp-althafishere22-1238.vercel.app`. Vercel showed status **Ready**, build duration 13 seconds, with the production domain assigned. The production alias now serves the new bundle described above.
- The Vercel environment variable list showed exactly two Project Config entries, each scoped to Production: `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_URL`. Their values remain omitted. The previously revealed URL was verified to match the user-designated Supabase project URL; do not reveal either variable's value in reports.

### Supabase dashboard/RLS work completed and outstanding

- The target Supabase project is `xyhybxmveqgvugpnpevm` (“Althaf Hayzum Portfolio”). The Table Editor identifies `contact_messages` as exposed through the Data API. The Policies page shows a **Disable RLS** action, confirming RLS is enabled.
- The user-provided table schema is `public.contact_messages`: `id` int8 primary key, `created_at` timestamptz default `now()`, `name` text, `email` text, `message` text.
- No Supabase policy, grant, table, or RLS setting was changed by this agent.
- The Policies page and a read-only `pg_policies` query show exactly one policy for the table: `Allow public contact submissions`, permissive, role `anon`, command `INSERT`, with `WITH CHECK (true)`. No SELECT, UPDATE, or DELETE RLS policies exist for this table. The RLS toggle is enabled.
- A read-only privilege query showed the `anon` role has table-level INSERT, SELECT, UPDATE, and DELETE grants. These grants pre-existed; none were added or altered during this task. With RLS enabled and no policies for SELECT/UPDATE/DELETE, those operations have no row-level authorization. The anon SELECT request returned HTTP 200 and zero rows. If least-privilege SQL grants are desired as an additional hardening change, treat that as a separate, explicitly scoped Supabase change.
- The user signed into Supabase manually. The Table Editor verified row ID `9` (`Production Test`) and row ID `10` (the captured Playwright diagnostic). No row was deleted.

### Final task result

- Vercel: both required variables are Production-scoped and the fresh deployment is **Ready** on the production alias.
- Supabase: RLS remains enabled; the existing anon-only INSERT policy is present and passes all rows; no RLS policies permit SELECT, UPDATE, or DELETE. The existing table-level grants remain unchanged.
- Production: live Contact POST returned **201 Created**; the UI reported success; the matching row was confirmed in Table Editor (ID `10`).
- Verification: production bundle includes the configured project endpoint, publishable-key marker, and target table name; anon GET returns zero rows; build and lint passed during this task.
- Repository files changed: `HANDOFF.md` only. No app source/config or Supabase policies/grants were changed in this final verification pass.

### Sensitive-data handling

The publishable key is not included in this document. Although publishable browser keys are designed for client use, preserve the user's explicit request not to expose the value in reports. Never ask for or use a secret/service-role key in the frontend. The earlier browser tool output incidentally included the entered publishable value in an accessibility snapshot; do not repeat, quote, or persist that value. If there is any concern it was exposed beyond this task, tell the user plainly and recommend rotating the publishable key only if their Supabase project supports/needs that operation; do not rotate it without authorization.

## Current repository snapshot

The rest of this handoff summarizes the portfolio source and historical Contact investigation. The current checkout is on `main` at `2d18ce3`; `HANDOFF.md` is locally modified, while `vercel.json` is committed. Vercel deployment state is external to Git. Verify `git status` before any commit. The project was not visually changed as part of the Contact production investigation.

## Project overview

A responsive personal portfolio for Althaf Hayzum. The primary page order is Hero → What I’m Great At → About → Skills / Tools → Projects → Contact. It uses React 19, TypeScript 6, Vite 8, Tailwind CSS 4, GSAP 3 / ScrollTrigger, `simple-icons`, and `@lobehub/icons-static-svg`. The AL BEEFY and HAYZUMI case studies are separate paths handled by pathname checks in `App.tsx`; there is no routing library or custom server. Contact writes directly to Supabase Data API from the browser when configured.

Design direction: dark, editorial, cinematic, premium, and restrained, with a lime accent. Do not copy reference branding/assets/text or invent personal claims, project details, achievements, statistics, credentials, skill ratings, or contact information.

### Run locally

From the project root:

```sh
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

Use the local URL Vite prints; ports can vary. `build` runs TypeScript project checks and Vite production bundling. `lint` runs Oxlint. There is no test script. Google Fonts (Space Grotesk and Inter) are imported remotely in `src/index.css`; system fallbacks are provided.

## Architecture

- `src/main.tsx` mounts React and global styles.
- `src/App.tsx` renders one `Navbar`, one `ScrollPortrait`, then all six sections in order; it dispatches `/projects/albeefy` and `/projects/hayzumi` to their case-study components through pathname checks.
- `src/data/content.ts` stores editable portfolio text, capability records, skill groups, and Contact details. The rich Project showcase content is currently authored in `src/sections/Projects.tsx` and each detail page component.
- `src/lib/supabase.ts` conditionally creates the browser Supabase client from Vite environment variables; never place secret/service-role credentials there.
- `src/animation/scrollPortrait.config.ts` is the source of truth for portrait waypoints and shared spacer sizing.
- `src/components/ScrollPortrait.tsx` owns the one persistent portrait and the shared GSAP/ScrollTrigger scroll timeline.
- `src/components/AriaCompanion.tsx` owns ARIA’s portrait-relative image element and pointer-to-pose behavior.
- `src/components/VapourText.tsx` renders the one-shot canvas text dissolve used by the FRIDAY caption.
- `src/sections/` contains Hero, Great At, About, Skills, Projects, and Contact.
- `src/sections/HayzumiCaseStudy.tsx` and `src/sections/AlBeefyCaseStudy.tsx` contain the two case-study pages.
- `src/components/SkillsNetwork.tsx` renders skill icons/cards and currently hidden SVG connection paths.

Do not add duplicate portraits, section-specific portrait images, active-section teleporting, or a competing portrait ScrollTrigger.

## Persistent portrait and scroll choreography

`ScrollPortrait` is mounted once, outside `<main>`. It renders one fixed portrait card and transforms its inner element through one GSAP timeline tied to ScrollTrigger. Sections reserve layout space; they do not render their own portrait. The timeline includes section compositions and reveal choreography as well as portrait transforms. It scrubs both forward and backward. The intended animation grammar is portrait arrival → stop → content reveal → complete composition hold → departure.

The card uses `src/assets/images/portrait.png` (the `portrait.jpg` file is present but is not the imported source), `aspect-[3/4]`, `object-cover`, rounded clipping, and a 450px maximum height. The portrait and ARIA share the same transformed parent. Preserve portrait geometry, source, and waypoints unless directly requested.

Waypoints in `scrollPortrait.config.ts`:

| Section | x / wide x | y / mobile y | scale / wide scale | rotate | opacity | section progress |
|---|---:|---:|---:|---:|---:|---:|
| Hero | 0 | 0 | 1 | 0° | 1 | initial |
| Great At | 28 / 39 vw | 0 | .9 / .98 | 0° | 1 | .5 |
| About | -28 / -38 vw | 0 | .85 | -3° | 1 | .5 |
| Skills | 0 | 0 / -10vh mobile | .62 | 0° | 1 | 2/3 |
| Projects | 0 | 0 / -10vh mobile | .62 | 0° | 0 | 0 |

At Skills the portrait reaches its final visible anchor. The Projects waypoint is intended to fade it out at the boundary. Verify the transition and reverse direction in a live browser before making claims about exact boundary frames. Width/scale overrides apply at 1280px and above; mobile y applies through 767px. `portraitWidthClasses` coordinates section spacers and the portrait layout.

Reduced-motion preference skips the portrait scroll timeline and leaves the portrait at its Hero position.

## ARIA companion

ARIA is rendered by `AriaCompanion` inside the same portrait-relative wrapper as the portrait. Current box position is `left-[53%] top-[22%]`, `w-[32%]`, max-width 96px, with `object-contain`. The most recent requested horizontal placement change is therefore present in the source; do not move it unless asked.

The mouse system preloads 19 image frames, then updates one persistent `<img>` element. On fine-pointer/hover devices it reads horizontal `pointermove`/`pointerenter`, normalizes x over the visual viewport, smooths with `requestAnimationFrame` (60ms time constant), and uses hysteresis to reduce jitter. The selected seven directional poses are discrete frames (far-left, left, slight-left, center, slight-right, right, far-right); smoothing is applied to position before thresholds, not image blending. Touch pointer movement is ignored; other devices use center pose. Event listeners and pending RAF are removed on unmount.

Scroll moves the shared portrait parent; pointer x changes only ARIA’s pose. Do not animate ARIA’s bounding box, add another ScrollTrigger, or make the portrait follow the cursor. A prior user screenshot reported gaze direction mismatch; no controlled mapping correction has been confirmed. Reproduce and test cursor x vs. actual pose before changing the map.

Pose files selected from `public/aria-3d/`: `aria_04.png`, `_05.png`, `_06.png`, `_08.png`, `_11.png`, `_12.png`, `_13.png`. The standard preload set is `public/aria/aria_01.png` through `_19.png`.

## Current state of each section

### Hero

- Editorial name: Althaf Hayzum; right-side title: “DIGITAL RESEARCH ALCHEMIST”; supporting copy is in `src/data/content.ts`.
- A timed GSAP name intro reveals the main Hero without scroll. Respect the current Hero composition and intro behavior unless a request specifically scopes it.
- FRIDAY is a temporary annotation near the portrait/ARIA: `FRIDAY ↗`, caption “My little annoying Jinnie” using `VapourText`, small sparkle accents, and a thin curved SVG annotation arrow. The arrow is positioned outside the portrait and aims toward ARIA. The small ↗ is text separate from the curved arrow.
- FRIDAY group enters together after the Hero settles, holds for about five seconds, then fades together. The caption’s particle dissolve has custom hold/dissolve durations aligned with that exit. This is time-based, not scroll-triggered. Reduced-motion mode hides the intro annotation.
- Latest FRIDAY polish touched only the caption, sparkles, and arrow stroke geometry/treatment. Do not change its position/timing or the rest of Hero unless requested.

### What I’m Great At

- `src/sections/WhatIGreatAt.tsx` is a 200svh sticky scene with an editorial heading/description and accordion capabilities; it reserves space for the persistent portrait.
- `src/data/content.ts` currently contains UI/UX Design, AI Exploration, Web Experience, 3D & Interaction, and Software Development entries.
- The accordion uses local state and a smooth grid-row reveal. Desktop keeps UI/UX open by default; mobile behavior should be checked against the current source when working in this section.
- User approved and locked this composition and choreography. Avoid unrelated changes.

### About / Who Am I?

- `src/sections/About.tsx` is a 200svh sticky composition. Portrait rests at the left waypoint; text is on the right.
- “WHO AM I?” title, two paragraph placeholders, and a link to Contact. No social links or biography facts are present.
- Content reveals through the shared portrait timeline after arrival; preserve current choreography unless asked.

### Skills / Tools

- `src/sections/Skills.tsx` provides a 300svh sticky scene. `SkillsNetwork.tsx` has icon-based cards for Design (Figma, Framer, UI/UX), Development (JavaScript, React, TypeScript), AI (AI / AI Tools, ChatGPT, Claude, Gemini, Cursor, Codex), and Motion & 3D (GSAP, Three.js, React Three Fiber).
- Desktop places nodes around the centered portrait; mobile uses a compact category layout. No percentages are provided or shown.
- Shared timeline reveals the label/nodes after portrait arrival and holds the composition.
- Connection SVG markup and autonomous flow code exist, but the visible connection SVG has a Tailwind `hidden` class from the user’s line-removal request. Do not show the lines again unless asked.

### Projects

- `src/sections/Projects.tsx` is a GSAP/ScrollTrigger scrubbed horizontal showcase with exactly two project positions (01 and 02). It has separate heading timing, a track entry, settled holds for both projects, and a gradual transition. Reduced-motion mode presents the slides without the scrubbed scene.
- Project 01 is **AL BEEFY** with its supplied showcase image, title, category, concise description, and `Details ↗` link. Its detail link opens `/projects/albeefy`.
- Project 02 is **HAYZUMI — AI COUNCIL**, with its supplied showcase image, project title/category/description, and `Details ↗` link. Its detail link opens `/projects/hayzumi`.
- The project image assets are `src/assets/images/al-beefy-showcase.png` and `src/assets/images/hayzumi-council.png`. They are imported directly into `Projects.tsx`; each detail page also uses the corresponding showcase art. Do not replace or reframe assets unless explicitly asked.
- `src/sections/AlBeefyCaseStudy.tsx` and `src/sections/HayzumiCaseStudy.tsx` are static case-study pages with content supplied by the user. The HAYZUMI page explains the Council concept and technology; it is not the live app. The AL BEEFY page uses only the supplied showcase description/content; do not inspect or source the separate AL BEEFY app.
- `src/data/content.ts` retains old placeholder project records, but the current visible Projects showcase is built directly in `Projects.tsx`. Do not interpret those unused records as Project 03; only two projects are currently shown.
- The heading is separately timed above the project track. Preserve this composition and current holds unless a request explicitly changes Projects choreography.
- Persistent portrait exits during the Skills-to-Projects boundary through `ScrollPortrait.tsx` and the Projects section timeline. This boundary has been a repeated visual issue and prior user testing reported portrait/art overlap. Re-test forward and reverse scroll in an actual browser before asserting that the boundary is flawless; do not add another portrait or ScrollTrigger.

### Contact / Let’s Connect

- `src/sections/Contact.tsx` preserves the approved editorial visual design and responsive layout. It contains exactly Name, Email, and Message fields; the Topic field is removed. The button reads `SEND MESSAGE ↗`.
- Contact details in `src/data/content.ts`: Althaf Hayzum, `althaf.is.here22@gmail.com`, and `+91 83105 67640`. Email uses `mailto:` and phone uses `tel:` links.
- Submission inserts `{ name, email, message }` into `public.contact_messages` using the browser Supabase client. The UI has sending/sent/error states. It does not claim a message was sent unless Supabase returns no insert error. The current error state intentionally remains generic and does not expose Supabase internals.
- Local setup requires `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; values are private and must never be copied into source control or this handoff. Production variables and the verified RLS state are documented in the first section above.
- The section ends with the large editorial `ALTHAF HAYZUM` signature. No “preview; no message is sent” notice is present in the current source.

### SEO and crawler metadata

- `index.html` has a truthful page title, description, Open Graph title/description/type, Twitter summary-card title/description, and JSON-LD `Person` data.
- The JSON-LD currently contains name, jobTitle, and description. It does not yet include a URL or `sameAs` profiles. The HTML has a TODO for canonical, `og:url`, `og:image`, and JSON-LD URL. The production domain is now known (`https://althaf-portfolio-five.vercel.app`), so these TODOs may be addressed in a separate SEO task; do not change them during unrelated work.
- `public/robots.txt` allows all crawlers, but its Sitemap directive remains a TODO. `public/sitemap.xml` does not currently exist. Public routes currently include `/`, `/projects/albeefy`, and `/projects/hayzumi`; only add valid canonical production URLs if implementing sitemap/canonical work.
- No `llms.txt` is present or needed based on the current requirements. Avoid adding SEO-only visible copy or fabricated profile links.

## Assets and important files

- Portrait: `src/assets/images/portrait.png` active; `src/assets/images/portrait.jpg` also present.
- AL BEEFY showcase: `src/assets/images/al-beefy-showcase.png`.
- HAYZUMI screenshot: `src/assets/images/hayzumi-council.png` (the user-supplied screenshot, unchanged).
- ARIA standard frames: `public/aria/`; high-resolution directional poses: `public/aria-3d/`.
- Favicon: `public/favicon.svg`.
- GSAP/ScrollTrigger: `src/components/ScrollPortrait.tsx`, `src/animation/scrollPortrait.config.ts`.
- Hero/FRIDAY: `src/sections/Hero.tsx`, `src/components/VapourText.tsx`.
- Projects and HAYZUMI case study: `src/sections/Projects.tsx`, `src/sections/HayzumiCaseStudy.tsx`, and the pathname dispatch in `src/App.tsx`.
- Content: `src/data/content.ts`.
- Supabase browser client and Contact submission: `src/lib/supabase.ts`, `src/sections/Contact.tsx`.
- SEO/head metadata and JSON-LD: `index.html`; crawler allow rules: `public/robots.txt`; sitemap is currently absent.
- Theme/fonts/reduced-motion styles: `src/index.css`.
- Dependencies/scripts: `package.json`, `package-lock.json`; Vite config: `vite.config.ts`; TypeScript configs: `tsconfig*.json`; lint config: `.oxlintrc.json`.

`README.md` still describes an early Sprint 1 stub state and is outdated; this handoff and current source reflect the later implementation.

## Current validation and known limitations

- Historical validation recorded on 2026-10-01: `npm run build` and `npm run lint` passed at that time. A live browser check verified `/projects/hayzumi`, its screenshot, project Details navigation, and no horizontal overflow at 390px. Desktop was visually inspected at 1440×900; supplied HAYZUMI screenshot asset SHA-256 was verified then.
- On 2026-10-08, the current `git status --short` shows only `HANDOFF.md` modified. Git emitted warnings that the user-level ignore file at `C:\Users\altha\.config\git\ignore` could not be accessed.
- The first pre-redeploy production submission made no Supabase request because the bundle lacked the configured client. The latest production POST returned 201 and its row was verified. A prior direct anonymous insert returned 401/42501; the cause of the discrepancy is not established. Current policy, grants, production response, and row evidence are recorded in the first section.
- `npm run build` and `npm run lint` passed during the 2026-10-08 production verification work.

Known unfinished items / limitations:

1. Add the canonical URL, `og:url`, `og:image`, JSON-LD URL, Sitemap directive, and `public/sitemap.xml` in a separate SEO task. The production domain is known, but these are not yet present.
2. Replace remaining placeholders only when Althaf supplies approved text. `src/data/content.ts` still contains old placeholder project records not used in the current showcase.
3. Recheck ARIA gaze mapping against pointer position at a normal desktop viewport.
4. Recheck portrait forward/reverse motion and the Skills-to-Projects boundary at wide desktop, tablet, and mobile sizes. This choreography has been adjusted repeatedly and requires browser evidence before asserting correctness.
5. HAYZUMI and AL BEEFY detail pages are descriptive static case studies; there is no embedded live demo or external app integration.
6. Google Fonts require network access; fallback fonts are configured.

There is no known need for a broad redesign or architecture rewrite. The next task should be chosen by the user; likely next work is supplying real content and completing the visual/browser verification items above.

## Project-continuation checklist

Treat these as verification tasks, not claims that the work is already complete. Check the relevant current source and rendered behavior before changing anything. Preserve approved visuals and choreography unless the user explicitly scopes a change.

- [ ] **Mobile responsiveness:** verify the full site and case-study pages at narrow mobile widths, then tablet and desktop; check for clipped content, overlap, unusable controls, and horizontal overflow.
- [ ] **Image loading performance:** inspect portrait, ARIA, and project image formats, dimensions, loading behavior, and network impact. Optimize only if there is a measured issue, and preserve supplied image appearance.
- [ ] **Natural scrolling and GSAP/ScrollTrigger:** verify normal forward and reverse page scrolling, scrub continuity, refresh/resizing behavior, reduced-motion behavior, and cleanup; avoid adding competing timelines or triggers.
- [ ] **Persistent portrait boundaries:** in a browser, verify portrait arrival → stop/hold → content reveal → hold → departure at Hero, Great At, About, and Skills, especially its complete exit before Projects artwork becomes dominant. Verify reverse scrolling restores the same states without jumps or overlap.
- [ ] **ARIA touch gaze interaction:** verify desktop pointer direction separately from portrait scroll movement, then verify touch/mobile fallback and that ARIA remains attached to the portrait. Do not claim touch gaze tracking if only a static fallback is provided.
- [ ] **Project presentation consistency:** verify AL BEEFY and HAYZUMI each retain their intended showcase image, title, category, short description, and `Details ↗` link, and that both case-study routes load directly and on refresh. Do not add projects or invent project claims.
- [ ] **Contact form behavior:** verify Name, Email, and Message only; confirm validation, sending/success/failure states, and live Supabase insert behavior when explicitly in scope. Keep RLS enabled, never use a service-role key in the browser, and do not expose credentials in logs or documentation.
- [ ] **SEO:** review title/description, semantic headings, structured data, canonical/social metadata, robots rules, and sitemap against the real public routes and known production domain. Avoid fabricated profiles, claims, or keyword-stuffed copy.
- [ ] **Accessibility:** check keyboard access, visible focus, labels, meaningful image alternatives, contrast, heading order, reduced motion, and screen-reader names for controls and links.
- [ ] **Final verification:** run the available `npm run build` and `npm run lint`, then test affected paths in a real browser at the relevant viewport sizes. Report what was actually tested and note any checks that remain unverified.

## Locked constraints for future work

- Keep the approved dark editorial design, typography, navbar, and section structure.
- Preserve one persistent portrait and its GSAP/ScrollTrigger system; keep it centered/right/left/center across Hero → Great At → About → Skills, then fade it out before Projects.
- Preserve the Great At composition. Preserve the Hero/ARIA/FRIDAY composition unless a task directly scopes a change.
- ARIA remains attached to the portrait; scroll and pointer pose remain independent.
- Do not invent personal facts, fake outcomes, skills percentages, certifications, or project content.
- Do not add projects or change the project content without user direction; exactly AL BEEFY and HAYZUMI are currently displayed.
- Preserve the Contact visual form and its existing Supabase submission behavior. Diagnose or change backend configuration only within explicit user scope; keep RLS enabled and anonymous access limited to INSERT.
- Skills connection paths remain hidden unless explicitly requested.

## Latest project handoff archive

The archive named `Althaf-Hayzum-Portfolio-Project-Handoff-2026-10-01.zip` is a historical backup, not guaranteed to match the current checkout. Verify its contents/date before using it. The current source of truth is this working directory and its Git history. Restore dependencies with `npm install` from `package-lock.json`; keep `.env*`, `node_modules`, and build output out of commits unless explicitly required.

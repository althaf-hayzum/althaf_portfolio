import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useSmoothScroll } from './animation/useSmoothScroll';
import { Navbar } from './components/Navbar';
import { ScrollPortrait } from './components/ScrollPortrait';
import { Hero } from './sections/Hero';
import { WhatIGreatAt } from './sections/WhatIGreatAt';
import { About } from './sections/About';
import { Skills } from './sections/Skills';
import { Projects } from './sections/Projects';
import { Contact } from './sections/Contact';
import alBeefyImage from './assets/images/al-beefy-showcase.webp';
import hayzumiImage from './assets/images/hayzumi-council.webp';

const AlBeefyCaseStudy = lazy(() =>
  import('./sections/AlBeefyCaseStudy').then(({ AlBeefyCaseStudy }) => ({ default: AlBeefyCaseStudy })),
);
const HayzumiCaseStudy = lazy(() =>
  import('./sections/HayzumiCaseStudy').then(({ HayzumiCaseStudy }) => ({ default: HayzumiCaseStudy })),
);

function CaseStudyLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--color-bg)] px-6 text-sm text-[var(--color-text-muted)]" aria-busy="true">
      Loading project…
    </main>
  );
}

function App() {
  useSmoothScroll();
  const [projectPath, setProjectPath] = useState(() => window.location.pathname.replace(/\/$/, ''));
  useEffect(() => {
    const syncPath = () => setProjectPath(window.location.pathname.replace(/\/$/, ''));
    window.addEventListener('portfolio:navigate', syncPath);
    return () => {
      window.removeEventListener('portfolio:navigate', syncPath);
    };
  }, []);
  const baseUrl = 'https://althaf-portfolio-five.vercel.app';
  const page = useMemo(() => {
    if (projectPath === '/projects/albeefy') {
      return {
        title: 'AL BEEFY Case Study — Althaf Hayzum',
        description: 'AL BEEFY is a mobile POS and business management project for fish and meat shops, designed for weight-based billing, product management, sales tracking, and offline operation.',
        image: alBeefyImage,
        type: 'article',
        projectName: 'AL BEEFY',
      };
    }
    if (projectPath === '/projects/hayzumi') {
      return {
        title: 'HAYZUMI — AI Council Case Study | Althaf Hayzum',
        description: 'HAYZUMI is a multi-model AI decision-support project that compares independent AI perspectives and synthesizes them into a transparent Council Decision.',
        image: hayzumiImage,
        type: 'article',
        projectName: 'HAYZUMI — AI Council',
      };
    }
    return {
      title: 'Althaf Hayzum — Software Developer, UI/UX Designer & AI Explorer',
      description: 'Althaf Hayzum is a software developer, UI/UX designer, and AI explorer creating interactive web experiences and useful digital products.',
      image: '/portrait.webp',
      type: 'website',
      projectName: null,
    };
  }, [projectPath]);

  useEffect(() => {
    const canonicalPath = page.projectName ? projectPath : '/';
    const canonicalUrl = `${baseUrl}${canonicalPath}`;
    const imageUrl = page.image.startsWith('http') ? page.image : `${baseUrl}${page.image}`;
    document.title = page.title;

    const setMeta = (selector: string, attribute: 'content', value: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      element?.setAttribute(attribute, value);
    };
    setMeta('meta[name="description"]', 'content', page.description);
    setMeta('meta[property="og:title"]', 'content', page.title);
    setMeta('meta[property="og:description"]', 'content', page.description);
    setMeta('meta[property="og:type"]', 'content', page.type);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:image"]', 'content', imageUrl);
    setMeta('meta[property="og:image:alt"]', 'content', page.projectName
      ? `${page.projectName} project showcase`
      : 'Portrait of Althaf Hayzum');
    setMeta('meta[name="twitter:title"]', 'content', page.title);
    setMeta('meta[name="twitter:description"]', 'content', page.description);
    setMeta('meta[name="twitter:image"]', 'content', imageUrl);
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    canonical?.setAttribute('href', canonicalUrl);

    const structuredData = document.getElementById('structured-data');
    if (structuredData) {
      const pageEntity = page.projectName
        ? {
            '@type': 'CreativeWork',
            '@id': `${canonicalUrl}#project`,
            name: page.projectName,
            description: page.description,
            url: canonicalUrl,
            image: imageUrl,
            creator: { '@id': `${baseUrl}/#person` },
          }
        : { '@id': `${baseUrl}/#person` };
      structuredData.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Person',
            '@id': `${baseUrl}/#person`,
            name: 'Althaf Hayzum',
            url: `${baseUrl}/`,
            jobTitle: 'Software Developer, UI/UX Designer, and AI Explorer',
            description: 'Software developer and UI/UX designer exploring AI and creating interactive digital experiences designed to be useful and human-centered.',
          },
          {
            '@type': 'WebSite',
            '@id': `${baseUrl}/#website`,
            url: `${baseUrl}/`,
            name: 'Althaf Hayzum Portfolio',
            publisher: { '@id': `${baseUrl}/#person` },
          },
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: page.title,
            description: page.description,
            isPartOf: { '@id': `${baseUrl}/#website` },
            mainEntity: pageEntity,
          },
          ...(page.projectName ? [pageEntity] : []),
        ],
      });
    }
  }, [page, projectPath]);

  if (projectPath === '/projects/albeefy') {
    return <Suspense fallback={<CaseStudyLoading />}><AlBeefyCaseStudy /></Suspense>;
  }
  if (projectPath === '/projects/hayzumi') {
    return <Suspense fallback={<CaseStudyLoading />}><HayzumiCaseStudy /></Suspense>;
  }

  return (
    <>
      <Navbar />
      <ScrollPortrait />
      <main>
        <Hero />
        <WhatIGreatAt />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
    </>
  );
}

export default App;

import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { contact } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

const services = [
  'UI/UX design',
  'Website design & development',
  'Android app development',
  'Other',
];
const sizes = ['Small', 'Medium', 'Large', 'Not sure yet'];
const whatsappNumber = '918310567640';
const choiceStyle = 'group flex min-h-32 flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-glass)] p-5 text-left transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-[var(--color-accent)] hover:bg-[var(--color-surface-raised)] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] motion-reduce:transform-none';
const serviceDescriptions: Record<string, string> = {
  'UI/UX design': 'Interfaces and user experiences',
  'Website design & development': 'Responsive and interactive websites',
  'Android app development': 'Native mobile applications',
  Other: 'AI integrations, interactive experiences, or another digital idea',
};

function ProjectWizard() {
  const [step, setStep] = useState(0);
  const [service, setService] = useState('');
  const [size, setSize] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [copied, setCopied] = useState(false);
  const fullPhone = `${countryCode.trim()} ${phone.trim()}`.trim();
  const message = `Hi Althaf, I’d like to discuss a project.\nService: ${service}\nProject size: ${size}\nMy WhatsApp: ${fullPhone}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  const instagramUrl = 'https://www.instagram.com/al_althaf_hayzum/';
  const phoneDigits = `${countryCode}${phone}`.replace(/\D/g, '').length;
  const validPhone = /^\+\d{1,4}$/.test(countryCode.trim()) && /^[\d\s().-]+$/.test(phone.trim()) && phoneDigits >= 7 && phoneDigits <= 15;

  const copyProjectDetails = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl rounded-3xl border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-xl md:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">Step {step + 1} of 3</p>
      <div className="my-4 flex gap-2" aria-hidden="true">
        {[0, 1, 2].map(i => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border)]'}`} />)}
      </div>
      <div aria-live="polite">
        <h3 className="mb-5 text-3xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
          {['Which service do you need?', 'How big is the project?', 'Where would you like to connect?'][step]}
        </h3>
      </div>
      {step < 2 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {(step === 0 ? services : sizes).map(option => (
            <button key={option} type="button" className={choiceStyle} onClick={() => {
              if (step === 0) setService(option); else setSize(option);
              setStep(step + 1);
            }}>
                <span className="flex w-full items-start justify-between text-[var(--color-accent)]">
                  <span className="text-xs font-semibold tracking-widest">0{(step === 0 ? services : sizes).indexOf(option) + 1}</span>
                  <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">↗</span>
                </span>
                <span className="grid gap-1">
                  <span className="text-xl font-semibold leading-tight text-[var(--color-text)]" style={{ fontFamily: 'var(--font-display)' }}>{option}</span>
                  {step === 0 && <span className="text-xs leading-relaxed text-[var(--color-text-muted)]">{serviceDescriptions[option]}</span>}
                </span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="contact-channel-enter">
            <label htmlFor="project-phone" className="mb-2 block text-sm font-semibold text-[var(--color-text)]">Your WhatsApp number</label>
            <div className="grid grid-cols-[minmax(5.5rem,0.32fr)_minmax(0,1fr)] gap-3">
              <label className="grid gap-1 text-xs font-medium text-[var(--color-text-muted)]">
                Country code
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-country-code"
                  value={countryCode}
                  onChange={event => {
                    setCountryCode(event.target.value);
                    setPhoneError('');
                    setCopied(false);
                  }}
                  aria-label="Country calling code"
                  aria-invalid={Boolean(phoneError)}
                  placeholder="+91"
                  className="w-full min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-glass)] px-3 py-3 text-base font-semibold text-[var(--color-text)] outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/25"
                />
              </label>
              <label htmlFor="project-phone" className="grid gap-1 text-xs font-medium text-[var(--color-text-muted)]">
                Phone number
                <input
                  id="project-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={event => {
                    setPhone(event.target.value);
                    setPhoneError('');
                    setCopied(false);
                  }}
                  onBlur={() => {
                    if ((phone.trim() || countryCode.trim() !== '+91') && !validPhone) setPhoneError('Enter a valid country code and phone number (7 to 15 digits total).');
                  }}
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby={phoneError ? 'project-phone-error' : 'project-phone-hint'}
                  placeholder="555 123 4567"
                  className="w-full min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-glass)] px-4 py-3 text-base text-[var(--color-text)] outline-none transition focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/25"
                />
              </label>
            </div>
            <p id={phoneError ? 'project-phone-error' : 'project-phone-hint'} className={`mt-2 text-xs ${phoneError ? 'text-rose-500' : 'text-[var(--color-text-muted)]'}`}>
              {phoneError || 'Include your country code so I can reach you.'}
            </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <a aria-disabled={!validPhone} href={validPhone ? whatsappUrl : undefined} onClick={event => {
              if (!validPhone) {
                event.preventDefault();
                setPhoneError('Enter a valid country code and phone number (7 to 15 digits total) before choosing a channel.');
              }
            }} target="_blank" rel="noreferrer" className={`${choiceStyle} border-[#25D366]/35 hover:border-[#25D366] hover:shadow-[0_12px_32px_rgba(37,211,102,0.2)] active:scale-[0.98]`}>
              <span className="flex w-full items-center justify-between text-[#25D366]">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest"><WhatsAppIcon /> WHATSAPP</span>
                <span aria-hidden="true" className="text-xl">↗</span>
              </span>
              <span className="grid gap-1">
                <span className="text-xl font-semibold leading-tight text-[var(--color-text)]" style={{ fontFamily: 'var(--font-display)' }}>WhatsApp</span>
                <span className="text-xs leading-relaxed text-[var(--color-text-muted)]">Open a prefilled project message</span>
              </span>
            </a>
            <a aria-disabled={!validPhone} href={validPhone ? instagramUrl : undefined} onClick={event => {
              if (!validPhone) {
                event.preventDefault();
                setPhoneError('Enter a valid country code and phone number (7 to 15 digits total) before choosing a channel.');
              }
            }} target="_blank" rel="noreferrer" className={`${choiceStyle} border-[#E1306C]/35 hover:border-[#E1306C] hover:shadow-[0_12px_32px_rgba(225,48,108,0.2)] active:scale-[0.98]`}>
              <span className="flex w-full items-center justify-between text-[#E1306C]">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest"><InstagramIcon /> INSTAGRAM</span>
                <span aria-hidden="true" className="text-xl">↗</span>
              </span>
              <span className="grid gap-1">
                <span className="text-xl font-semibold leading-tight text-[var(--color-text)]" style={{ fontFamily: 'var(--font-display)' }}>Instagram</span>
                <span className="text-xs leading-relaxed text-[var(--color-text-muted)]">Visit @al_althaf_hayzum</span>
              </span>
            </a>
          </div>
          <div className="mt-5 rounded-2xl border border-[var(--color-border-soft)] bg-[var(--color-glass)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Project details</p>
              <p className="mt-2 font-semibold text-[var(--color-text)]">{service} · {size}</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">WhatsApp: {phone ? fullPhone : 'Enter your number above'}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => { void copyProjectDetails(); }} className="rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-semibold transition-colors hover:border-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]">
                {copied ? 'Copied details ✓' : 'Copy details'}
              </button>
              <p className="text-xs text-[var(--color-text-muted)]">WhatsApp includes everything automatically. Copy these details before starting an Instagram DM.</p>
            </div>
          </div>
          </div>
        </>
      )}
      {step > 0 && <button type="button" className="mt-5 text-sm text-[var(--color-text-muted)] underline" onClick={() => setStep(step - 1)}>← Back</button>}
    </div>
  );
}

function WhatsAppIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 fill-current"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.1 0C5.53 0 .18 5.35.18 11.92c0 2.1.55 4.15 1.6 5.96L.08 24l6.27-1.65a11.9 11.9 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.51-8.42ZM12.1 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.24-.37a9.88 9.88 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.91-9.9a9.83 9.83 0 0 1 7 2.9 9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.3 1.27.49 1.7.63.71.22 1.36.19 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" /></svg>;
}

function InstagramIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current stroke-[1.8]"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.6" cy="6.6" r=".9" className="fill-current stroke-none" /></svg>;
}

export function Contact() {
  const footerNameRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const heading = footerNameRef.current;
    if (!heading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: heading,
          start: 'top 96%',
          end: 'bottom 45%',
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(heading,
          { y: 44, scaleX: 0.9, scaleY: 0.82, transformOrigin: '50% 100%' },
          { y: -12, scaleX: 1.08, scaleY: 1.1, ease: 'power2.out', duration: 0.68 },
        )
        .to(heading, { y: -36, scaleX: 0.98, scaleY: 0.94, ease: 'power2.inOut', duration: 0.32 });
    }, heading);
    return () => context.revert();
  }, []);

  return (
    <section id="contact" className="relative flex min-h-screen flex-col border-t border-[var(--color-border-subtle)] px-6 pb-8 pt-28 md:px-16 md:pb-10 md:pt-32">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center gap-6">
        <div className="contact-intro w-full text-left">
          <p className="contact-eyebrow text-xs uppercase tracking-[0.24em] text-[var(--color-text-muted)]">Let’s start a conversation</p>
          <h2 className="contact-heading font-bold uppercase leading-[0.9] tracking-[-0.075em]" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3.5rem, 10vw, 9rem)' }}>
            Let’s<br />Connect<span className="text-[var(--color-accent)]">.</span>
          </h2>
          <div className="contact-idea flex flex-col gap-3">
            <p className="text-2xl font-bold leading-tight text-[var(--color-text)] md:text-[clamp(1.75rem,3vw,3rem)]" style={{ fontFamily: 'var(--font-display)' }}>
              Have an idea?<br /><span className="text-[var(--color-accent)]">Let’s make it a reality.</span>
            </p>
            <a className="break-all text-lg font-semibold text-[var(--color-text)] underline underline-offset-4" href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
        </div>
        <ProjectWizard />
      </div>
      <p ref={footerNameRef} className="mx-auto mt-20 w-full max-w-6xl will-change-transform text-[clamp(2.5rem,13vw,12rem)] font-semibold uppercase leading-[0.82] tracking-[-0.075em]" style={{ fontFamily: 'var(--font-display)' }}>ALTHAF HAYZUM</p>
    </section>
  );
}

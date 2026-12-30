import { ArrowUpRight } from 'lucide-react';
import { useState, useRef, useEffect } from "react";

const LINKEDIN_NEWSLETTER_URL =
  'https://www.linkedin.com/newsletters/7389341151398453248/?displayConfirmation=true';

const GREETINGS = [
  'Hello',
  'Bonjour',
  'Hola',
  'Ciao',
  'Hallo',
  'Olá',
  'Merhaba',
  'Habari',
  'Jambo',
  'Salaam',
];

export default function OurNewslettersPage() {
  return (
    <main
      className="relative overflow-hidden"
      style={{ background: 'var(--color-teal-800)' }}
    >
      {/* Faint wireframe globe, echoing the mark the brand teal is pulled from —
          quiet enough to read as texture, not decoration competing for attention. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] opacity-[0.08] sm:-right-20"
      >
        <circle cx="300" cy="300" r="260" stroke="white" strokeWidth="1.5" fill="none" />
        <ellipse cx="300" cy="300" rx="260" ry="90" stroke="white" strokeWidth="1.5" fill="none" />
        <ellipse cx="300" cy="300" rx="130" ry="260" stroke="white" strokeWidth="1.5" fill="none" />
        <line x1="40" y1="300" x2="560" y2="300" stroke="white" strokeWidth="1.5" />
      </svg>

      <section className="ets-section ets-section-lg relative">
        <div className="ets-container">
          <div className="mx-auto max-w-[960px] text-center">
            <p
              className="mb-4 font-display text-xs font-bold uppercase text-teal-300"
              style={{ letterSpacing: 'var(--letter-spacing-widest)' }}
            >
              Our Newsletter
            </p>

            <h1
              className="mb-6 font-extrabold leading-tight text-white md:whitespace-nowrap"
              style={{ fontSize: 'clamp(1.75rem, 4.2vw, 3.25rem)' }}
            >
              One newsletter, every language we work in
            </h1>

            <div className="mx-auto max-w-[720px]">
              <p className="mb-10 text-base leading-relaxed text-slate-300 sm:text-md">
                We publish translation tips, localization case studies, and
                updates from the Earthwide team on LinkedIn. Follow along to
                get each new issue as soon as it's out.
              </p>

              <a
                href={LINKEDIN_NEWSLETTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 font-display text-sm font-bold text-teal-700 shadow-lg transition-colors hover:bg-teal-50"
                style={{ height: 'var(--btn-height-md)', letterSpacing: 'var(--btn-letter-spacing)' }}
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={16} strokeWidth={2} />
              </a>
            </div>
          </div>

          {/* Signature element: the word "hello" rendered across the languages
              Earthwide translates, loosely arranged like a set of subtitle
              cards — small, quiet, and tied directly to what the company does. */}
          <div
            className="mx-auto mt-16 flex max-w-[820px] flex-wrap justify-center gap-3"
            aria-hidden="true"
          >
            {GREETINGS.map((word, i) => (
              <span
                key={word}
                className="rounded-md border px-4 py-2 font-display text-sm font-semibold text-slate-200"
                style={{
                  borderColor: 'rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.04)',
                  opacity: 0.65 + (i % 4) * 0.1,
                  transform: `rotate(${((i % 3) - 1) * 1.5}deg)`,
                }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
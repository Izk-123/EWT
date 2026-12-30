// src/pages/public_pages/NotFoundPage.jsx
import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';

// ─── Floating letters (decorative) ────────────────────────────────────
const FLOATING_LETTERS = [
  { char: 'A', x: '6%', y: '14%', size: '2.8rem', delay: 0.2, rot: '-6deg' },
  { char: 'B', x: '88%', y: '10%', size: '2.2rem', delay: 0.9, rot: '9deg' },
  { char: 'C', x: '14%', y: '72%', size: '3.2rem', delay: 1.6, rot: '-12deg' },
  { char: 'D', x: '79%', y: '80%', size: '2.6rem', delay: 0.5, rot: '4deg' },
  { char: 'E', x: '48%', y: '5%', size: '1.8rem', delay: 2.1, rot: '-3deg' },
  { char: 'F', x: '40%', y: '88%', size: '2.0rem', delay: 1.2, rot: '10deg' },
  { char: 'G', x: '94%', y: '46%', size: '2.4rem', delay: 0.8, rot: '-8deg' },
  { char: 'H', x: '2%', y: '42%', size: '3.0rem', delay: 1.8, rot: '6deg' },
  { char: 'I', x: '68%', y: '22%', size: '2.2rem', delay: 0.3, rot: '-5deg' },
  { char: 'J', x: '32%', y: '62%', size: '2.8rem', delay: 2.4, rot: '11deg' },
];

function FloatingLetters() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      {FLOATING_LETTERS.map((l, i) => (
        <span
          key={i}
          className="absolute font-display font-extrabold text-teal-300/30 dark:text-teal-400/20 animate-float"
          style={{
            left: l.x,
            top: l.y,
            fontSize: l.size,
            transform: `rotate(${l.rot})`,
            animationDelay: `${l.delay}s`,
          }}
        >
          {l.char}
        </span>
      ))}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────
export default function NotFoundPage() {
  const headingRef = useRef(null);

  useEffect(() => {
    // Gentle entrance animation via ref (optional)
    if (headingRef.current) {
      headingRef.current.style.opacity = '0';
      headingRef.current.style.transform = 'translateY(20px)';
      requestAnimationFrame(() => {
        headingRef.current.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        headingRef.current.style.opacity = '1';
        headingRef.current.style.transform = 'translateY(0)';
      });
    }
  }, []);

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(var(--rot, 0deg)); }
          50% { transform: translateY(-18px) rotate(calc(var(--rot, 0deg) + 4deg)); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
          --rot: 0deg;
        }
        .animate-float:nth-child(odd) { animation-duration: 7s; }
        .animate-float:nth-child(3n) { animation-duration: 5.5s; }
      `}</style>

      <main className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-teal-50/40 to-white">
        {/* Decorative background blobs */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-teal-300/20 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-mint-400/10 blur-3xl" aria-hidden="true" />

        <FloatingLetters />

        <div className="relative z-10 max-w-2xl mx-auto px-6 py-12 text-center">
          {/* Globe + 404 SVG */}
          <div className="mb-8 flex justify-center">
            <svg
              viewBox="0 0 120 120"
              className="w-32 h-32 sm:w-40 sm:h-40 text-teal-600"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3" />
              <circle cx="60" cy="60" r="44" stroke="currentColor" strokeWidth="2" strokeOpacity="0.6" />
              <ellipse cx="60" cy="60" rx="8" ry="44" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.5" />
              <ellipse cx="60" cy="60" rx="44" ry="8" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.5" />
              <path
                d="M60 16 L60 104 M16 60 L104 60"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.3"
              />
              <circle cx="60" cy="60" r="20" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.5" />
              {/* 404 text inside globe */}
              <text
                x="60"
                y="68"
                textAnchor="middle"
                className="font-display font-extrabold text-4xl text-teal-700"
                fill="currentColor"
              >
                404
              </text>
              <circle cx="60" cy="60" r="6" fill="currentColor" fillOpacity="0.2" />
            </svg>
          </div>

          <h1
            ref={headingRef}
            className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight text-slate-900 mb-3"
          >
            Oops! Page lost in translation
          </h1>

          <p className="font-body text-base sm:text-lg text-slate-600 max-w-md mx-auto leading-relaxed mb-8">
            The page you're looking for doesn't exist or has been moved.
            Maybe it got lost between languages — let's get you back on track.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-teal-500 text-white font-display font-bold text-sm tracking-wide shadow-md hover:bg-teal-600 hover:shadow-lg transition-all duration-150 hover:-translate-y-0.5"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4" aria-hidden="true">
              <path d="M3 10h14M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Return to Home
          </Link>

          <p className="mt-6 text-xs text-slate-400 font-body">
            Earthwide Translations Ltd · Bridging language barriers since 2017
          </p>
        </div>
      </main>
    </>
  );
}
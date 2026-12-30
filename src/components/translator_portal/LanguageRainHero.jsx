/**
 * Earthwide Translations Ltd — Language Rain Hero
 * src/components/translator_portal/LanguageRainHero.jsx
 *
 * A tiled, branded hero band with words for "hello"/"welcome" in many
 * languages drifting down like rain — sits behind the profile picture
 * on the identity card.
 */
import { useMemo } from 'react';

/** "Hello" / "Welcome" across languages Earthwide translators work in. */
const WORDS = [
  'Hello', 'Zikomo', 'Bonjour', 'Hola', 'Ciao', 'Hallo', 'Olá',
  'Habari', 'Jambo', 'Merhaba', 'こんにちは', '你好', '안녕하세요',
  'Здравствуйте', 'مرحبا', 'Namaste', 'Sawubona', 'Kumusta',
  'Xin chào', 'Yassou', 'Shalom', 'Witaj', 'Selamat', 'Sannu',
  'Moni', 'Dobrý den', 'Salama', 'Karibu', 'Akwaaba', 'Talofa',
];

function seededDrops(count) {
  // Deterministic-enough pseudo-randomness so the layout doesn't jump
  // around on every re-render (no Math.random in render path).
  let seed = 42;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    word: WORDS[Math.floor(rand() * WORDS.length)],
    left: rand() * 100,
    delay: -(rand() * 14).toFixed(2),
    duration: (9 + rand() * 8).toFixed(2),
    size: 11 + Math.round(rand() * 6),
    opacity: 0.14 + rand() * 0.22,
  }));
}

export default function LanguageRainHero({ className = '', height = 'h-32 sm:h-40' }) {
  const drops = useMemo(() => seededDrops(34), []);

  return (
    <div className={`relative overflow-hidden rounded-none ${height} ${className}`}>
      {/* Base gradient (brand tones) */}
      <div className="absolute inset-0 bg-gradient-to-br from-dashboard-accent via-teal-600 to-slate-900" />

      {/* Tiled dot-grid pattern for texture */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Soft light sweep, top-right */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 100% at 100% 0%, rgba(255,255,255,0.22), transparent 60%)',
        }}
      />

      {/* Falling words */}
      <div className="absolute inset-0" aria-hidden="true">
        {drops.map((d) => (
          <span
            key={d.id}
            className="absolute top-0 font-display font-bold text-white whitespace-nowrap animate-lang-rain"
            style={{
              left: `${d.left}%`,
              fontSize: `${d.size}px`,
              opacity: d.opacity,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.duration}s`,
            }}
          >
            {d.word}
          </span>
        ))}
      </div>

      {/* Bottom fade so the rain melts into the card body */}
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/15 to-transparent" />

      <style>{`
        @keyframes lang-rain-fall {
          0%   { transform: translateY(-15%); opacity: 0; }
          10%  { opacity: var(--drop-opacity, 0.25); }
          85%  { opacity: var(--drop-opacity, 0.25); }
          100% { transform: translateY(280%); opacity: 0; }
        }
        .animate-lang-rain {
          animation-name: lang-rain-fall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-lang-rain { animation: none; opacity: 0.18; }
        }
      `}</style>
    </div>
  );
}
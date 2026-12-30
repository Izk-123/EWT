import { useEffect, useMemo, useRef, useState } from 'react'
import heroImg       from '../../assets/images/LanguagesPage/hero.png'
import backgroundImg from '../../assets/images/LanguagesPage/background.jpg'

function useFadeIn(threshold = 0.15) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])
  return { ref, visible }
}

function FadeIn({ children, delay = 0, className = '' }) {
  const { ref, visible } = useFadeIn()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

const regions = [
  { icon: <><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/></>, title: "African languages", desc: "From Chichewa and Swahili to Zulu, Yoruba, and dozens of regional dialects across the continent." },
  { icon: <><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10zM2 12h20"/></>, title: "Asian languages", desc: "Mandarin, Japanese, Hindi, Arabic dialects, and a wide range of Southeast and South Asian languages." },
  { icon: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></>, title: "European languages", desc: "Major and regional European languages, from French and German to Albanian and the Baltic tongues." },
  { icon: <><path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="10"/></>, title: "American languages", desc: "North, Central, and South American Spanish and Portuguese variants, plus Indigenous and Creole languages." },
]

const languages = [
  "Acholi", "Adangme", "Adhola (Japadhola)", "Afar", "African French", "Afrikaans", "Akan", "Akuapem",
  "Albanian", "Alur", "Amharic", "Angolan Portuguese", "Anuak (Anyuak, Agnwak, or Anywaa)",
  "Arabic (General, Algerian, Bahraini, Chadian, Egyptian, Gulf, Irania, Iraqi, Jordanian, Lebanese, Libyan, Moroccan, Omani, Palestinian, Qatari, Saudi Arabian, Sudanese, Tunisian, United Arab Emirates and Yemeni)",
  "Aramaic", "Aringa", "Armenian (Eastern and Western)", "Aromanian", "Assamese", "Ateso (Iteso or Teso)",
  "Austrian", "Ayöök (Ayook)", "Azerbaijani", "Azeri", "Bahasa Indonesian", "Bari",
  "Basaa (Bassa, Basa, Bissa, or Mbene)", "Basque", "Bassa or Kru Bassa (Liberian)",
  "Bassa or Kru Bassa (Sierra Leonean)", "Bavarian", "Bedawi", "Belarusian", "Bemba", "Bembe", "Bengali",
  "Bilen", "Bosnian", "Bravanese (Chimwiini, Chimbalazi or Somalian Swahili)", "Brazilian Portuguese",
  "Bubi", "Bulgarian", "Burmese", "Cambodian", "Catalan", "Cebuano", "Central Kurdish (Sorani)",
  "Chamorro", "Changana", "Chichewa", "Chinese (Standard) or Mandarin", "Chitonga or Tonga", "Chiyao",
  "Chizigua (Zigula, Zigua or Kizigua)", "Chuukese", "Crioulo (Kiriol or Guinea Bissau Creole)",
  "Croatian", "Czech", "Dagbani", "Danish", "Dari", "Dholuo or Luo (Kenyan)", "Dholuo or Luo (Ugandan)",
  "Dinka", "Dioula (Dyula, Jula, or Julakan)", "Dogoso", "Dutch", "Dzongkha", "Edo", "Ekegusii (Kisii)",
  "Embu (Kiembu)", "Estonian", "Ewe", "Ewodo", "Fakatonga (Tongan)", "Falam (Falam Chin)",
  "Falam Chin (Falam)", "Fang", "Fante", "Fanti", "Fanti or Fantse", "Fantse (Mfantse)",
  "Farsi (Persian)", "Fijian", "Filipino", "Finnish", "Flemish", "Fon", "French (African)",
  "French (Canadian)", "French (France)", "Frisian", "Fula (Fulah, Fulani, Fulfulde, Pulaar, Pular or Peul)",
  "Ga", "Gaelic (Irish)", "Gaelic (Scottish)", "Ganda (Luganda)", "Geez", "Georgian", "German",
  "German (Swiss)", "Gikuyu (Kikuyu)", "Greek", "Greenlandic", "Guinea Bissau Creole (Kiriol or Crioulo)",
  "Gujarati", "Gurage (Guragie)", "Hadiyya", "Haitian Creole", "Hakha Chin (Lia or Kuki-Chin)", "Hakka",
  "Hausa", "Hebrew", "Herero", "Hindi", "Hmong", "Hungarian", "Ibo (Igbo)", "Icelandic", "Ilocano",
  "Indonesian (Bahasa)", "Irish", "Irish Gaelic", "isiNdebele", "Italian", "Iteso (Ateso or Teso)",
  "Japanese", "Javanese", "Jopadhola (Adhola)", "Juba Arabic", "Kabuverdianu", "Kachin", "Kakwa",
  "Kalenjin", "Kamba", "Kannada", "Kanuri", "Kaonde", "Karen (Pa'o)", "Karen (Paw)", "Karen (Sgaw)",
  "Karenni (Red Karen or Kayah)", "Kasem", "Kashmiri", "Kazakh", "Khmer", "Khmu (Kmhmu')", "Kibajuni",
  "Kibembe", "Kiembu (Embu)", "Kiga", "Kigiriama", "Kikongo", "Kiluba", "Kimeru (Meru)", "Kingwana",
  "Kinyabwisha", "Kinyamulenge", "Kinyarwanda (Rwandese)", "Kirghiz", "Kiriol (Crioulo or Guinea Bissau Creole)",
  "Kirundi (Rundi)", "Kisii (Ekegusii)", "Kiswahili or Swahili (Congolese)", "Kiswahili or Swahili (Kenyan)",
  "Kiswahili or Swahili (Tanzanian)", "Kiswahili or Swahili (Ugandan)", "Kituba", "Kiunguja",
  "Kizigua (Chizigua, Zigula or Zigua)", "Kmhmu' (Khmu)", "Kolokwa (Liberian Kreyol)", "Konso", "Korean",
  "Krio", "Kru Bassa or Bassa (Liberian)", "Kru Bassa or Bassa (Sierra Leonean)",
  "Kuki-Chin (Hakha Chin or Lia)", "Kunama", "Kurdish - Kurmanji (Northern Kurdish)",
  "Kurdish - Sorani (Central Kurdish)", "Kurdish - Xwarîn (Southern Kurdish)", "Kurmanji (Northern Kurdish)",
  "Kyrgyz", "Lango", "Lao (Laotian)", "Laotian (Lao)", "Latin American Spanish", "Latvian",
  "Lia (Hakha Chin or Kuki-Chin)", "Liberian Kreyol (Kolokwa)", "Liberian Pidgin English", "Lingala",
  "Lithuanian", "Lomwe", "Louisiana Creole", "Lu Mien", "Luganda (Ganda)", "Lugbara", "Lugisu", "Lugwere",
  "Luhya", "Luo or Dholuo (Kenyan)", "Luo or Dholuo (Uganda)", "Lusoga", "Luxembourgish", "Maa or Maasai",
  "Maay Maay", "Macedonian", "Madi", "Malagasy", "Malay", "Malayalam", "Maltese",
  "Mandarin or Chinese (Standard)", "Mandingo", "Mandinka", "Maori", "Marathi", "Marshallese", "Mende",
  "Meru or Kimeru", "Mfantse", "Mizo Chin", "Moldovan", "Mongolian", "Monokutuba", "Montenegrin", "Moore",
  "Mossi", "Mozambique Portuguese", "Nankam", "Ndebele", "Nepali", "New Guinea Pidgin or Tok Pisin",
  "Nigerian Pidgin", "Nkole (Nkore, Nyankore, Nyankole, or Runyankole)", "Northern Kurdish (Kurmanji)",
  "Northern Ndebele (isiNdebele)", "Northern Ndebele (Ndebele or isiNdebele)", "Northern Sotho (Sepedi)",
  "Norwegian", "Nubian", "Nuer", "Nyanja", "Oriya", "Oromo", "Oshivambo", "Pashto (Pushto)",
  "Pidgin (Nigerian)", "Pokot", "Polish", "Portuguese (Angolan)", "Portuguese (Brazilian)",
  "Portuguese (Mozambican)", "Portuguese (Portugal)", "Punjabi", "Quechua", "Romanian", "Rufumbira",
  "Runyakatira", "Russian", "Rutana", "Rutooro (Tooro)", "Sami", "Samoan", "Sangho (Sango)", "Sanskrit",
  "Santhali", "Sara", "Scots (Scottish Gaelic)", "Serbian", "Sesotho (Southern Sotho)", "Shan (Shan Tai)",
  "Shona", "Sicilian", "Sidamo (Sidaama or Sidaamu Afoo)", "Sinhala (Sinhalese)", "siSwati (Swazi or Swati)",
  "Slovak (Slovakian)", "Slovene (Slovenian)", "Somali", "Songhoy", "Soninke", "Sorani (Central Kurdish)",
  "Southern Kurdish (Xwarîn)", "Southern Ndebele (Transvaal Ndebele)",
  "Spanish (South American or Latin American)", "Spanish (Spain)", "Sukuma", "Sunda", "Swedish",
  "Swiss German", "Sylheti", "Tagalog", "Tahitian", "Taita", "Taiwanese", "Tajik", "Tamasheq", "Tamil",
  "Tedim Chin", "Telugu", "Teso (Ateso or Iteso)", "Tetum", "Thai", "Tibetan", "Tigre", "Tigrinya",
  "Tok Pisin or New Guinea Pidgin", "Tonga (Chitonga)", "Tongan (Fakatonga)", "Tooro (Rutooro)",
  "Transvaal Ndebele (South Ndebele)", "Tsonga (Xitsonga)", "Tswana", "Tumbuka", "Turkana", "Turkish",
  "Turkmen", "Twi", "Uduk", "Ukrainian", "Umbundu", "Urdu", "Uyghur", "Uzbek", "Venda", "Vietnamese",
  "Welsh", "Wolaytta (Wolayta or Wolaitta)", "Wolof", "Xhosa", "Xitsonga (Tsonga)",
  "Xwarîn (Southern Kurdish)", "Yiddish", "Yoruba", "Zarma (Zerma, Djerma, Dyerma, or Zaberma)",
  "Zigula (Zigua, Chizigua or Kizigua)", "Zomi (Zou Chin)", "Zulu",
]

function groupByLetter(list) {
  const groups = {}
  for (const item of list) {
    const letter = item[0].toUpperCase()
    if (!groups[letter]) groups[letter] = []
    groups[letter].push(item)
  }
  return Object.keys(groups).sort().map(letter => ({ letter, items: groups[letter] }))
}

export default function LanguagesPage() {
  const grouped = useMemo(() => groupByLetter(languages), [])

  return (
    <>
      <style>{`
        .lang-page { font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ── Hero ── */
        .lang-hero {
          position: relative;
          background-size: cover; background-position: center;
          padding: 72px 40px 60px;
          text-align: center; overflow: hidden;
        }
        .lang-hero__wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,74,80,0.96) 0%, rgba(13,110,110,0.85) 50%, rgba(10,138,122,0.75) 100%);
        }
        .lang-hero__content { position: relative; z-index: 1; max-width: 900px; margin: 0 auto; }
        .lang-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: #7ee8d8; margin-bottom: 24px;
        }
        .lang-hero__eyebrow::before, .lang-hero__eyebrow::after {
          content: ''; display: block; width: 28px; height: 1.5px; background: #7ee8d8; border-radius: 2px;
        }
        .lang-hero h1 {
          font-family: var(--font-family-heading);
          font-size: clamp(2.4rem, 5.5vw, 5.8rem); font-weight: 800;
          color: #fff; line-height: 1.1; letter-spacing: -0.03em;
          margin: 0 auto 20px;
        }
        .lang-hero h1 em { font-style: normal; color: #7ee8d8; }
        .lang-hero__sub {
          font-family: var(--font-family-body); font-size: 16px;
          color: rgba(255,255,255,0.78); max-width: 560px;
          margin: 0 auto; line-height: 1.75;
        }

        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

        /* ── Regions intro ── */
        .lang-section { padding: 80px 40px; background: #fff; }
        .lang-inner { max-width: 1160px; margin: 0 auto; }
        .lang-label {
          display: block; font-family: var(--font-family-body);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-teal-500); margin-bottom: 10px;
        }
        .lang-title {
          font-family: var(--font-family-heading);
          font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800;
          line-height: 1.15; letter-spacing: -0.03em; margin-bottom: 1rem;
        }
        .lang-body {
          font-family: var(--font-family-body); font-size: 15px;
          line-height: 1.78; color: var(--color-text-body); max-width: 680px;
        }

        /* A numbered divider-row list instead of a card grid — keeps this section visually
           distinct from the milestone/team card grids used elsewhere on the site. */
        .lang-regions {
          display: flex; flex-direction: column;
          margin-top: 2.5rem;
          border-top: 1px solid #d9f2f2;
        }
        .region-row {
          display: grid;
          grid-template-columns: 56px 52px 1fr;
          align-items: start;
          gap: 24px;
          padding: 30px 0;
          border-bottom: 1px solid #d9f2f2;
          transition: background 0.2s ease;
        }
        .region-row:hover { background: #f8fffe; }
        .region-row__num {
          padding-top: 10px;
          font-family: var(--font-family-heading); font-size: 13px; font-weight: 800;
          color: #b3e5e6; letter-spacing: 0.04em;
        }
        .region-row__icon {
          width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
          background: linear-gradient(135deg, #0d6e6e, #2a9fa4); color: #fff;
          display: flex; align-items: center; justify-content: center;
        }
        .region-row__icon svg { width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .region-row__content h3 {
          font-family: var(--font-family-heading); font-size: 16px; font-weight: 800;
          color: var(--color-text-heading); margin-bottom: 6px;
        }
        .region-row__content p { font-family: var(--font-family-body); font-size: 14px; line-height: 1.75; color: var(--color-text-body); max-width: 560px; }

        @media (max-width: 640px) {
          .region-row { grid-template-columns: 36px 40px 1fr; gap: 14px; padding: 22px 0; }
          .region-row__num { font-size: 12px; padding-top: 8px; }
          .region-row__icon { width: 36px; height: 36px; }
          .region-row__icon svg { width: 16px; height: 16px; }
        }

        /* ── Directory section with fixed background ── */
        .lang-directory {
          position: relative;
          padding: 80px 40px;
          background-image: url(${backgroundImg});
          background-size: cover;
          background-position: center;
          background-attachment: fixed; /* keeps the photo still while the language list scrolls over it */
          overflow: hidden;
        }
        .lang-directory__wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,61,66,0.55) 0%, rgba(13,110,110,0.45) 55%, rgba(10,74,80,0.6) 100%);
        }
        .lang-directory__inner {
          position: relative; z-index: 1;
          max-width: 1160px; margin: 0 auto;
        }
        .lang-directory__intro { text-align: center; max-width: 680px; margin: 0 auto 3rem; }
        .lang-directory__count {
          font-family: var(--font-family-heading);
          font-size: clamp(2.4rem, 5vw, 3.4rem); font-weight: 800;
          color: #fff; line-height: 1.1; margin-bottom: 0.5rem;
          text-shadow: 0 2px 18px rgba(0,0,0,0.45);
        }
        .lang-directory__count span { color: #7ee8d8; }
        .lang-directory__sub {
          font-family: var(--font-family-body); font-size: 15px;
          color: rgba(255,255,255,0.85); line-height: 1.75;
          text-shadow: 0 1px 10px rgba(0,0,0,0.4);
        }

        .lang-az { display: flex; flex-direction: column; gap: 28px; }
        .lang-az__group { display: flex; gap: 28px; align-items: flex-start; }
        .lang-az__letter {
          flex-shrink: 0; width: 44px;
          font-family: var(--font-family-heading); font-size: 26px; font-weight: 800;
          color: #7ee8d8; line-height: 1;
          text-shadow: 0 2px 14px rgba(0,0,0,0.5);
        }
        @media (max-width: 640px) { .lang-az__group { gap: 16px; } .lang-az__letter { width: 32px; font-size: 22px; } }

        .lang-az__pills { display: flex; flex-wrap: wrap; gap: 8px; flex: 1; }
        .lang-pill {
          display: inline-flex; align-items: center;
          padding: 7px 14px;
          background: rgba(8,46,50,0.62);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255,255,255,0.22);
          border-radius: 999px;
          font-family: var(--font-family-body); font-size: 12.5px;
          color: rgba(255,255,255,0.94); line-height: 1.3;
          transition: background 0.2s, border-color 0.2s;
        }
        .lang-pill:hover { background: rgba(14,90,90,0.72); border-color: rgba(126,232,216,0.5); }

        /* ── CTA ── */
        .lang-cta {
          background: linear-gradient(135deg, #0a5e62 0%, #217f85 100%);
          padding: 72px 40px; text-align: center;
        }
        .lang-cta__btns { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 2rem; }
        .lang-cta__btn-primary {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: #fff; color: #0a5e62; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 700; letter-spacing: 0.04em; text-decoration: none;
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
          transition: transform 0.15s, box-shadow 0.2s;
        }
        .lang-cta__btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.2); color: #0a5e62; }
        .lang-cta__btn-ghost {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: transparent; color: #fff; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 700; letter-spacing: 0.04em;
          border: 1.5px solid rgba(255,255,255,0.55); text-decoration: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .lang-cta__btn-ghost:hover { border-color: #fff; background: rgba(255,255,255,0.1); color: #fff; }

        /* ── WhatsApp ── */
        .lang-whatsapp {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 500;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 20px; background: var(--color-teal-500); color: #fff;
          font-family: var(--font-family-heading); font-weight: 700;
          font-size: 13px; border-radius: 999px; text-decoration: none;
          box-shadow: 0 8px 32px rgba(42,159,164,0.4);
          transition: background 0.2s, transform 0.15s;
        }
        .lang-whatsapp:hover { background: var(--color-teal-600); transform: translateY(-2px); color: #fff; }
        .lang-whatsapp__dot {
          width: 8px; height: 8px; background: #4ade80;
          border-radius: 50%; flex-shrink: 0;
          animation: wa-pulse 2s ease-in-out infinite;
        }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }

        @media (max-width: 640px) {
          .lang-section, .lang-hero, .lang-cta, .lang-directory { padding-left: 20px; padding-right: 20px; }
          .lang-hero { padding-top: 52px; padding-bottom: 44px; }
          /* background-attachment: fixed is unreliable on iOS Safari; scroll is a safe fallback there */
          .lang-directory { background-attachment: scroll; }
          /* original, more opaque wash on mobile — the lighter desktop wash relies on background-attachment:
             fixed for a steady photo behind scrolling text; without it, a lighter wash reads as low-contrast
             and harder to read against a scrolling photo on small screens */
          .lang-directory__wash {
            background: linear-gradient(160deg, rgba(10,61,66,0.92) 0%, rgba(13,110,110,0.88) 55%, rgba(10,74,80,0.94) 100%);
          }
        }
      `}</style>

      <div className="lang-page">

        {/* ── Hero ── */}
        <section className="lang-hero" style={{ backgroundImage: `url(${heroImg})` }}>
          <div className="lang-hero__wash" aria-hidden="true" />
          <div className="lang-hero__content">
            <div className="lang-hero__eyebrow hero-eyebrow">Earthwide Translations Ltd</div>
            <h1 className="hero-h1">
              200+ <em>languages,</em> <br /> one global team
            </h1>
            <p className="lang-hero__sub hero-sub">
              We support all African, Asian, European, and American languages worldwide —
              wherever your audience is, we speak their language.
            </p>
          </div>
        </section>

        {/* ── Regions ── */}
        <section className="lang-section">
          <div className="lang-inner">
            <FadeIn>
              <span className="lang-label">Our Coverage</span>
              <h2 className="lang-title">
                <span style={{ color: 'var(--color-text-heading)' }}>Every region,</span>{' '}
                <span style={{ color: 'var(--color-teal-500)' }}>every language</span>
              </h2>
              <p className="lang-body">
                With <strong>500+ languages and dialects</strong> in our network, Earthwide
                Translations Ltd connects you to every corner of the globe. Our linguists bring
                native fluency and cultural insight to every project, no matter how widely or
                narrowly spoken the language.
              </p>
            </FadeIn>
            <div className="lang-regions">
              {regions.map(({ icon, title, desc }, i) => (
                <FadeIn key={title} delay={i * 80} className="region-row">
                  <span className="region-row__num">{String(i + 1).padStart(2, '0')}</span>
                  <div className="region-row__icon"><svg viewBox="0 0 24 24">{icon}</svg></div>
                  <div className="region-row__content">
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── A–Z Directory (fixed background) ── */}
        <section className="lang-directory">
          <div className="lang-directory__wash" aria-hidden="true" />
          <div className="lang-directory__inner">
            <FadeIn>
              <div className="lang-directory__intro">
                <p className="lang-directory__count">200<span>+</span> languages</p>
                <p className="lang-directory__sub">
                  Browse our full directory of supported languages and dialects below. Don't see
                  yours listed? Reach out — chances are we can still help.
                </p>
              </div>
            </FadeIn>

            <div className="lang-az">
              {grouped.map(({ letter, items }, i) => (
                <FadeIn key={letter} delay={Math.min(i, 10) * 40} className="lang-az__group">
                  <span className="lang-az__letter">{letter}</span>
                  <div className="lang-az__pills">
                    {items.map(item => (
                      <span className="lang-pill" key={item}>{item}</span>
                    ))}
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="lang-cta">
          <FadeIn>
            <h2
              className="font-display font-extrabold text-white leading-tight"
              style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.03em' }}
            >
              Don't see your language <span style={{ color: '#7ee8d8' }}>listed?</span>
            </h2>
            <p style={{ fontFamily: 'var(--font-family-body)', fontSize: '15px', color: 'rgba(255,255,255,0.8)', maxWidth: '520px', margin: '1rem auto 0', lineHeight: '1.75', textAlign: 'center' }}>
              Our network is always growing. Get in touch and tell us what you need —
              chances are we already have a linguist for it.
            </p>
            <div className="lang-cta__btns">
              <a href="/contact" className="lang-cta__btn-primary">Get in Touch</a>
              <a href="/services" className="lang-cta__btn-ghost">Explore Services</a>
            </div>
          </FadeIn>
        </section>

      </div>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="lang-whatsapp"
        aria-label="Text us on WhatsApp"
      >
        <span className="lang-whatsapp__dot" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  )
}
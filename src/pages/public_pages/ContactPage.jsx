import { useState, useRef, useEffect } from "react";
import { useContactMessages } from "../../context/ContactMessageContext";
import contactHero from "../../assets/images/ContactPage/contact-hero.jpg";

function useFadeIn(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function FadeIn({ children, delay = 0, className = "", slideFrom = "bottom" }) {
  const { ref, visible } = useFadeIn();

  const hiddenTransform =
    slideFrom === "left"  ? "translateX(-32px)" :
    slideFrom === "right" ? "translateX(32px)"  :
                            "translateY(28px)";

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translate(0,0)" : hiddenTransform,
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

const LANGUAGES = [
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
  "Embu (Kiembu)", "English", "Estonian", "Ewe", "Ewodo", "Fakatonga (Tongan)", "Falam (Falam Chin)",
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
];

const TRUST_ITEMS = [
  { icon: "ti-shield-check", label: "ISO-compliant translations" },
  { icon: "ti-language",     label: "50+ language pairs" },
  { icon: "ti-users",        label: "Certified human translators" },
  { icon: "ti-lock",         label: "Confidential & secure" },
];

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.58a16 16 0 0 0 5.51 5.51l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

const MapPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const CONTACT_INFO = [
  {
    Icon: PhoneIcon,
    label: "Call us",
    lines: [
      { text: "+265-882-33-88-70", prefix: "Calls", href: "tel:+265882338870" },
      { text: "+265-987-807-720", prefix: "WhatsApp", href: "https://wa.me/265987807720", isWhatsApp: true },
    ],
  },
  {
    Icon: MailIcon,
    label: "Email us",
    lines: [
      { text: "hello@earthwidetranslation.co.uk", href: "mailto:hello@earthwidetranslation.co.uk" },
      { text: "quote@earthwidetranslation.co.uk", href: "mailto:quote@earthwidetranslation.co.uk" },
    ],
  },
  {
    Icon: MapPinIcon,
    label: "Address",
    mapsHref: "https://www.google.com/maps/search/?api=1&query=Chichiri%2C+Blantyre+City%2C+Malawi",
    lines: [
      { text: "P.O. Box 30001 Chichiri,", href: null },
      { text: "Blantyre City, Malawi", href: null },
    ],
  },
  {
    Icon: ClockIcon,
    label: "Response time",
    lines: [{ text: "Within 24 hours", href: null }],
  },
];

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "image/jpeg",
  "image/png",
];
const ACCEPTED_EXT = ".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png";
const MAX_FILE_SIZE_MB = 10;
const MAX_FILES = 5;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ name }) {
  const ext = name.split(".").pop().toLowerCase();
  const map = {
    pdf:  { bg: "#fee2e2", color: "#dc2626", label: "PDF" },
    doc:  { bg: "#dbeafe", color: "#2563eb", label: "DOC" },
    docx: { bg: "#dbeafe", color: "#2563eb", label: "DOC" },
    ppt:  { bg: "#ffedd5", color: "#ea580c", label: "PPT" },
    pptx: { bg: "#ffedd5", color: "#ea580c", label: "PPT" },
    txt:  { bg: "#f3f4f6", color: "#6b7280", label: "TXT" },
    jpg:  { bg: "#fef9c3", color: "#ca8a04", label: "IMG" },
    jpeg: { bg: "#fef9c3", color: "#ca8a04", label: "IMG" },
    png:  { bg: "#fef9c3", color: "#ca8a04", label: "IMG" },
  };
  const { bg, color, label } = map[ext] || { bg: "#f3f4f6", color: "#6b7280", label: "FILE" };
  return (
    <span
      className="flex items-center justify-center w-8 h-8 rounded-md text-[9px] font-extrabold tracking-wide flex-shrink-0"
      style={{ background: bg, color }}
    >
      {label}
    </span>
  );
}

function FileUploadField({ files, onFilesChange }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");

  const validate = (incoming) => {
    const combined = [...files, ...incoming];
    const errors = [];
    incoming.forEach((f) => {
      if (!ACCEPTED_TYPES.includes(f.type) && f.type !== "") {
        errors.push(`"${f.name}" is not a supported format.`);
      } else if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        errors.push(`"${f.name}" exceeds ${MAX_FILE_SIZE_MB} MB.`);
      }
    });
    if (combined.length > MAX_FILES) {
      errors.push(`You can attach a maximum of ${MAX_FILES} files.`);
    }
    return errors;
  };

  const addFiles = (incoming) => {
    const errs = validate(incoming);
    if (errs.length) { setError(errs[0]); return; }
    setError("");
    const existing = new Set(files.map((f) => f.name + f.size));
    const fresh = incoming.filter((f) => !existing.has(f.name + f.size));
    onFilesChange([...files, ...fresh]);
  };

  const removeFile = (idx) => {
    const next = files.filter((_, i) => i !== idx);
    onFilesChange(next);
    if (error) setError("");
  };

  const onInputChange = (e) => {
    addFiles(Array.from(e.target.files));
    e.target.value = "";
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div className="flex flex-col gap-[5px] mb-4">
      <label
        className="text-[11px] font-bold tracking-[0.08em] uppercase"
        style={{ color: "var(--color-slate-700)" }}
      >
        Attach documents
        <span className="ml-1 font-normal normal-case tracking-normal" style={{ color: "var(--color-slate-400)" }}>
          (optional)
        </span>
      </label>

      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files — click or drag and drop"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className="flex flex-col items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed px-4 py-6 cursor-pointer transition-all duration-200 select-none"
        style={{
          borderColor: dragOver ? "var(--color-teal-500)" : "var(--color-slate-300)",
          background: dragOver ? "rgba(42,159,164,0.06)" : "var(--color-slate-50)",
          outline: "none",
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-teal-500)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(42,159,164,0.12)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = dragOver ? "var(--color-teal-500)" : "var(--color-slate-300)"; e.currentTarget.style.boxShadow = "none"; }}
      >
        <span
          className="flex items-center justify-center w-10 h-10 rounded-full"
          style={{ background: "rgba(42,159,164,0.1)", color: "var(--color-teal-500)" }}
          aria-hidden="true"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </span>

        <div className="text-center">
          <p className="text-sm font-semibold" style={{ color: "var(--color-slate-700)" }}>
            <span style={{ color: "var(--color-teal-600)" }}>Click to upload</span> or drag & drop
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--color-slate-400)" }}>
            PDF, Word, PowerPoint, TXT, JPG, PNG — up to {MAX_FILE_SIZE_MB} MB each (max {MAX_FILES} files)
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXT}
        multiple
        className="hidden"
        onChange={onInputChange}
      />

      {error && (
        <p className="text-xs mt-0.5" style={{ color: "#dc2626" }}>
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="flex flex-col gap-2 mt-1">
          {files.map((file, idx) => (
            <li
              key={file.name + file.size}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2"
              style={{
                background: "var(--color-slate-50)",
                border: "1.5px solid var(--color-slate-200)",
              }}
            >
              <FileIcon name={file.name} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: "var(--color-slate-800)" }}>
                  {file.name}
                </p>
                <p className="text-[10px]" style={{ color: "var(--color-slate-400)" }}>
                  {formatBytes(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                aria-label={`Remove ${file.name}`}
                className="flex items-center justify-center w-6 h-6 rounded-full transition-colors duration-150 flex-shrink-0"
                style={{ color: "var(--color-slate-400)" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#fee2e2"; e.currentTarget.style.color = "#dc2626"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--color-slate-400)"; }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div className="flex flex-col gap-[5px] mb-4">
      <label
        className="text-[11px] font-bold tracking-[0.08em] uppercase"
        style={{ color: "var(--color-slate-700)" }}
      >
        {label}
        {required && (
          <span className="ml-0.5" style={{ color: "var(--color-teal-500)" }}>
            *
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

const inputBase =
  "w-full rounded-lg px-3.5 py-2.5 text-sm outline-none transition-all duration-200 border-[1.5px]";

function TextInput({ placeholder, type = "text", value, onChange }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={inputBase}
      style={{
        fontFamily: "var(--font-family-body)",
        background: "var(--color-slate-50)",
        borderColor: "var(--color-slate-200)",
        color: "var(--color-slate-800)",
      }}
      onFocus={(e) => {
        e.target.style.borderColor = "var(--color-teal-500)";
        e.target.style.boxShadow = "0 0 0 3px rgba(42,159,164,0.12)";
        e.target.style.background = "#fff";
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "var(--color-slate-200)";
        e.target.style.boxShadow = "none";
        e.target.style.background = "var(--color-slate-50)";
      }}
    />
  );
}

function SelectInput({ children, value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className={inputBase}
      style={{
        fontFamily: "var(--font-family-body)",
        background: "var(--color-slate-50)",
        borderColor: "var(--color-slate-200)",
        color: value ? "var(--color-slate-800)" : "var(--color-slate-400)",
        appearance: "none",
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%239ab0b5' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 14px center",
      }}
      onFocus={(e) => {
        e.target.style.borderColor = "var(--color-teal-500)";
        e.target.style.boxShadow = "0 0 0 3px rgba(42,159,164,0.12)";
        e.target.style.background = "#fff";
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "var(--color-slate-200)";
        e.target.style.boxShadow = "none";
        e.target.style.background = "var(--color-slate-50)";
      }}
    >
      {children}
    </select>
  );
}

export default function ContactPage() {
  const { sendMessage, loading } = useContactMessages();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    organisation: "",
    sourceLang: "",
    targetLang: "",
    message: "",
  });
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.firstName.trim()) { setError("First name is required."); return; }
    if (!form.lastName.trim()) { setError("Last name is required."); return; }
    if (!form.email.trim()) { setError("Email address is required."); return; }
    if (!form.sourceLang) { setError("Source language is required."); return; }
    if (!form.targetLang) { setError("Target language is required."); return; }
    if (!form.message.trim() || form.message.trim().length < 10) {
      setError("Message must be at least 10 characters.");
      return;
    }

    const result = await sendMessage({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      organisation: form.organisation.trim(),
      sourceLanguage: form.sourceLang,
      targetLanguage: form.targetLang,
      message: form.message.trim(),
      attachments: attachedFiles.map((f) => f.name),
    });

    if (result.success) {
      setSubmitted(true);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        organisation: "",
        sourceLang: "",
        targetLang: "",
        message: "",
      });
      setAttachedFiles([]);
    } else {
      setError(result.error);
    }
  };

  return (
    <main
      className="min-h-screen"
      style={{ fontFamily: "var(--font-family-body)", background: "var(--color-bg-page)" }}
    >
      <section
        className="relative overflow-hidden text-center px-6"
        style={{
          background: "var(--color-bg-dark)",
          paddingTop: "clamp(48px, 8vw, 80px)",
          paddingBottom: "clamp(40px, 6vw, 64px)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 50% 0%, rgba(42,159,164,0.18) 0%, transparent 70%)",
          }}
        />

        <p
          className="relative text-[11px] font-bold tracking-[0.18em] uppercase mb-3.5"
          style={{
            color: "var(--color-accent)",
            fontFamily: "var(--font-family-heading)",
            opacity: 0,
            animation: "cp-fadeUp 0.5s ease 0.05s forwards",
          }}
        >
          Get in touch
        </p>

        <h1
          className="relative font-extrabold leading-tight mb-4"
          style={{
            fontFamily: "var(--font-family-heading)",
            fontSize: "clamp(28px, 5vw, 46px)",
            color: "#fff",
            opacity: 0,
            animation: "cp-fadeUp 0.6s ease 0.2s forwards",
          }}
        >
          Let&apos;s bridge{" "}
          <span style={{ color: "var(--color-accent)" }}>your language gap</span>
        </h1>

        <blockquote
          className="relative mx-auto max-w-xl"
          style={{
            fontStyle: "italic",
            fontSize: "clamp(13px, 1.6vw, 15px)",
            color: "var(--color-slate-400)",
            lineHeight: "var(--line-height-relaxed)",
            opacity: 0,
            animation: "cp-fadeUp 0.55s ease 0.38s forwards",
          }}
        >
          &ldquo;Every language is a world. Without translation, we would inhabit parishes
          bordering on silence.&rdquo;
          <cite
            className="not-italic block mt-2 text-sm font-semibold"
            style={{ color: "var(--color-teal-200)" }}
          >
            — George Steiner
          </cite>
        </blockquote>

        <style>{`
          @keyframes cp-fadeUp {
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 items-stretch" style={{ minHeight: 560 }}>

        <FadeIn slideFrom="left" delay={60}>
          <div
            className="px-8 py-12 md:px-12 h-full"
            style={{ background: "#fff", borderRight: "1.5px solid var(--color-slate-200)" }}
          >
            <h2
              className="font-extrabold mb-1.5"
              style={{
                fontFamily: "var(--font-family-heading)",
                fontSize: "var(--font-size-2xl)",
                color: "var(--color-slate-900)",
              }}
            >
              Ask for a Quote
            </h2>
            <p
              className="text-sm mb-8"
              style={{ color: "var(--color-slate-500)", lineHeight: "var(--line-height-normal)" }}
            >
              Tell us about your project and we&apos;ll respond within one business day.
            </p>

            {submitted ? (
              <div
                className="flex flex-col items-center justify-center gap-4 py-16 text-center rounded-2xl"
                style={{ background: "var(--color-teal-50)", border: "1.5px solid var(--color-teal-200)" }}
              >
                <span
                  className="flex items-center justify-center w-16 h-16 rounded-full text-3xl"
                  style={{ background: "var(--color-teal-500)", color: "#fff" }}
                  aria-hidden="true"
                >
                  <i className="ti ti-check" />
                </span>
                <h3
                  className="font-extrabold text-xl"
                  style={{ fontFamily: "var(--font-family-heading)", color: "var(--color-slate-900)" }}
                >
                  Request sent!
                </h3>
                <p className="text-sm max-w-xs" style={{ color: "var(--color-slate-500)" }}>
                  We&apos;ve received your quote request and will be in touch within one business day.
                </p>
                {attachedFiles.length > 0 && (
                  <p className="text-xs" style={{ color: "var(--color-teal-600)" }}>
                    {attachedFiles.length} file{attachedFiles.length > 1 ? "s" : ""} attached successfully.
                  </p>
                )}
                <button
                  onClick={() => { setSubmitted(false); setAttachedFiles([]); setError(""); }}
                  className="mt-2 text-sm font-bold underline underline-offset-2"
                  style={{ color: "var(--color-teal-600)", fontFamily: "var(--font-family-heading)" }}
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="First name" required>
                    <TextInput placeholder="Jane" value={form.firstName} onChange={set("firstName")} />
                  </FormField>
                  <FormField label="Last name" required>
                    <TextInput placeholder="Smith" value={form.lastName} onChange={set("lastName")} />
                  </FormField>
                </div>

                <FormField label="Email address" required>
                  <TextInput
                    type="email"
                    placeholder="jane@company.com"
                    value={form.email}
                    onChange={set("email")}
                  />
                </FormField>

                <FormField label="Organisation">
                  <TextInput
                    placeholder="Company or institution (optional)"
                    value={form.organisation}
                    onChange={set("organisation")}
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Source language" required>
                    <SelectInput value={form.sourceLang} onChange={set("sourceLang")}>
                      <option value="">Select…</option>
                      {LANGUAGES.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField label="Target language" required>
                    <SelectInput value={form.targetLang} onChange={set("targetLang")}>
                      <option value="">Select…</option>
                      {LANGUAGES.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>

                <FormField label="Message" required>
                  <textarea
                    rows={5}
                    placeholder="Describe your document, word count, deadline, or any special requirements…"
                    value={form.message}
                    onChange={set("message")}
                    className={`${inputBase} resize-none`}
                    style={{
                      fontFamily: "var(--font-family-body)",
                      background: "var(--color-slate-50)",
                      borderColor: "var(--color-slate-200)",
                      color: "var(--color-slate-800)",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--color-teal-500)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(42,159,164,0.12)";
                      e.target.style.background = "#fff";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--color-slate-200)";
                      e.target.style.boxShadow = "none";
                      e.target.style.background = "var(--color-slate-50)";
                    }}
                  />
                </FormField>

                <FileUploadField files={attachedFiles} onFilesChange={setAttachedFiles} />

                {error && (
                  <p className="text-sm font-medium mb-3" style={{ color: "#dc2626" }}>
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="ets-btn-primary w-full justify-center gap-2 mt-1 disabled:opacity-60"
                >
                  <i className="ti ti-send text-base" aria-hidden="true" />
                  {loading ? "Sending..." : "Send my request"}
                </button>
              </form>
            )}
          </div>
        </FadeIn>

        <FadeIn slideFrom="right" delay={120}>
          <div className="relative hidden md:block" style={{ minHeight: 480, height: "100%" }}>
            <img
              src={contactHero}
              alt="Professional translation conference"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ opacity: 0.5 }}
            />

            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(16,28,31,0.95) 0%, rgba(16,28,31,0.45) 50%, rgba(16,28,31,0.2) 100%)",
              }}
            />

            <div className="absolute inset-0 flex flex-col justify-end p-9 gap-3">
              {CONTACT_INFO.map(({ Icon, label, lines, mapsHref }, idx) => (
                <FadeIn key={label} delay={200 + idx * 80} slideFrom="right">
                  <div
                    className="flex items-start gap-3.5 rounded-xl p-3.5 transition-all duration-200"
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(78,205,196,0.22)",
                      backdropFilter: "blur(8px)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(42,159,164,0.15)";
                      e.currentTarget.style.borderColor = "rgba(78,205,196,0.5)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                      e.currentTarget.style.borderColor = "rgba(78,205,196,0.22)";
                    }}
                  >
                    <span
                      className="flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0 mt-0.5"
                      style={{ background: "rgba(42,159,164,0.3)", color: "var(--color-accent)" }}
                      aria-hidden="true"
                    >
                      <Icon />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className="text-[10px] font-bold tracking-[0.12em] uppercase mb-1"
                        style={{ color: "rgba(160,210,214,0.75)" }}
                      >
                        {label}
                      </p>

                      {lines.map(({ text, prefix, href, isWhatsApp }) =>
                        href ? (
                          <a
                            key={text}
                            href={href}
                            target={isWhatsApp ? "_blank" : undefined}
                            rel={isWhatsApp ? "noopener noreferrer" : undefined}
                            className="flex items-center gap-1.5 text-sm font-semibold leading-snug group"
                            style={{ color: "#fff", textDecoration: "none" }}
                          >
                            {isWhatsApp && (
                              <span style={{ color: "#25D366", flexShrink: 0 }}>
                                <WhatsAppIcon />
                              </span>
                            )}
                            {prefix && !isWhatsApp && (
                              <span className="text-xs font-normal" style={{ color: "rgba(160,210,214,0.7)" }}>
                                {prefix}:
                              </span>
                            )}
                            <span
                              className="truncate"
                              style={{
                                textDecoration: "underline",
                                textDecorationColor: "rgba(78,205,196,0)",
                                textUnderlineOffset: "3px",
                                transition: "text-decoration-color 0.2s",
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.textDecorationColor = "rgba(78,205,196,0.7)"}
                              onMouseLeave={(e) => e.currentTarget.style.textDecorationColor = "rgba(78,205,196,0)"}
                            >
                              {text}
                            </span>
                          </a>
                        ) : (
                          <p key={text} className="text-sm font-semibold leading-snug m-0" style={{ color: "#fff" }}>
                            {text}
                          </p>
                        )
                      )}

                      {mapsHref && (
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide transition-all duration-150"
                          style={{
                            background: "rgba(66,133,244,0.18)",
                            border: "1px solid rgba(66,133,244,0.35)",
                            color: "#7eb3ff",
                            textDecoration: "none",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "rgba(66,133,244,0.32)";
                            e.currentTarget.style.borderColor = "rgba(66,133,244,0.65)";
                            e.currentTarget.style.color = "#a8ccff";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "rgba(66,133,244,0.18)";
                            e.currentTarget.style.borderColor = "rgba(66,133,244,0.35)";
                            e.currentTarget.style.color = "#7eb3ff";
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                          </svg>
                          Open in Google Maps
                        </a>
                      )}
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>

      <FadeIn delay={80}>
        <div
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-8 py-5"
          style={{
            background: "var(--color-teal-50)",
            borderTop: "1.5px solid var(--color-teal-200)",
          }}
        >
          {TRUST_ITEMS.map(({ icon, label }, idx) => (
            <FadeIn key={label} delay={idx * 60}>
              <div
                className="flex items-center gap-2 text-xs font-bold tracking-[0.04em]"
                style={{ color: "var(--color-teal-700)", fontFamily: "var(--font-family-heading)" }}
              >
                <i
                  className={`ti ${icon} text-base`}
                  style={{ color: "var(--color-teal-500)" }}
                  aria-hidden="true"
                />
                {label}
              </div>
            </FadeIn>
          ))}
        </div>
      </FadeIn>
    </main>
  );
}

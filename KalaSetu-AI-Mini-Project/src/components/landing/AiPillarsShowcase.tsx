import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  IndianRupee,
  Mic,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import {
  CraftArtIllustration,
  PREVIEW_BACKDROPS,
  type PreviewBackdropId,
} from './CraftArtIllustration';

type PillarTab = 'studio' | 'voice' | 'pricing';

const COACH_METRICS = [
  { labelEn: 'Lighting', labelHi: 'रोशनी', score: 92 },
  { labelEn: 'Framing', labelHi: 'फ़्रेमिंग', score: 89 },
  { labelEn: 'Sharpness', labelHi: 'स्पष्टता', score: 94 },
  { labelEn: 'Background', labelHi: 'पृष्ठभूमि', score: 86 },
];

const VOICE_SAMPLES = [
  {
    code: 'hi',
    chip: 'हिन्दी',
    region: 'Uttar Pradesh · Lucknow',
    spoken:
      '“यह हाथ से बनी चिकनकारी कॉटन कुर्ती है, सफेद रेशमी धागे से बखिया कढ़ाई की है। 520 रुपये का कपड़ा और 10 घंटे लगे।”',
    category: 'Chikankari & Embroidery',
    titleEn: 'Hand-Embroidered Lucknowi Chikankari Cotton Kurti',
    titleHi: 'हस्तनिर्मित लखनवी चिकनकारी सूती कुर्ती',
    descEn:
      'Fine bakhiya shadow-work embroidery stitched by hand on breathable pure cotton. Ideal for boutique retail & festive B2B collections.',
    tags: ['chikankari', 'lucknow', 'hand-embroidered', 'cotton', 'gem-ready', 'artisan-made'],
  },
  {
    code: 'kn',
    chip: 'ಕನ್ನಡ',
    region: 'Karnataka · Bagalkot',
    spoken:
      '“ಇದು ಕೈಮಗ್ಗದಲ್ಲಿ ನೇಯ್ದ ಇಳಕಲ್ ಹತ್ತಿ ದುಪಟ್ಟಾ, ಕಸೂತಿ ಬಾರ್ಡರ್ ಇದೆ. 450 ರೂಪಾಯಿ ದಾರ ಮತ್ತು 8 ಗಂಟೆ ಶ್ರಮ.”',
    category: 'Handloom Textiles',
    titleEn: 'Ilkal Handloom Cotton Dupatta with Kasuti Border',
    titleHi: 'कसुती बॉर्डर वाला इलकल हैंडलूम सूती दुपट्टा',
    descEn:
      'Traditional pit-loom woven Karnataka cotton dupatta featuring intricate geometric kasuti border motifs and natural dyes.',
    tags: ['ilkal', 'handloom', 'karnataka', 'kasuti', 'dupatta', 'cotton'],
  },
  {
    code: 'ta',
    chip: 'தமிழ்',
    region: 'Tamil Nadu · Vilachery',
    spoken:
      '“இது இயற்கை களிமண்ணால் கையால் செய்த டெரகோட்டா பூந்தொட்டி. 280 ரூபாய் செலவு, 5 மணி நேரம் ஆனது.”',
    category: 'Terracotta & Pottery',
    titleEn: 'Hand-Thrown Natural Clay Terracotta Planter Pot',
    titleHi: 'हाथ से बना प्राकृतिक मिट्टी का टेराकोटा गमला',
    descEn:
      'Eco-friendly kiln-fired terracotta vessel shaped on a traditional potter’s wheel with breathable matte finish for indoor greens.',
    tags: ['terracotta', 'pottery', 'eco-friendly', 'clay-pot', 'handmade', 'ondc'],
  },
  {
    code: 'mr',
    chip: 'मराठी',
    region: 'Maharashtra · Palghar',
    spoken:
      '“ही नैसर्गिक रंगातली हाताने काढलेली वारली लोककला आहे, हस्तनिर्मित कागदावर. 350 रुपये साहित्य आणि 7 तास लागले.”',
    category: 'Folk & Madhubani Art',
    titleEn: 'Authentic Warli Tribal Folk Art on Handmade Paper',
    titleHi: 'हस्तनिर्मित कागज़ पर पारंपरिक वारली लोककला पेंटिंग',
    descEn:
      'Minimalist geometric Warli harvest narrative painted with natural earth and rice-paste pigments on archival handmade cotton paper.',
    tags: ['warli', 'folk-art', 'tribal-art', 'handmade-paper', 'maharashtra', 'wall-decor'],
  },
  {
    code: 'bn',
    chip: 'বাংলা',
    region: 'West Bengal · Dariyapur',
    spoken:
      '“এটি হারিয়ে যাওয়া মোম পদ্ধতিতে তৈরি ডোকরা পিতলের ঘোড়া। ৬০০ টাকার পিতল আর ১২ ঘণ্টা কাজ লেগেছে।”',
    category: 'Dhokra Brass Craft',
    titleEn: 'Lost-Wax Cast Dhokra Brass Tribal Horse Figurine',
    titleHi: 'लॉस्ट-वैक्स कास्ट डोकरा पीतल की पारंपरिक घोड़ा मूर्ति',
    descEn:
      'One-of-a-kind non-ferrous bell-metal sculpture crafted via ancient 4,000-year-old cire-perdue lost-wax casting in Bankura/Dariyapur.',
    tags: ['dhokra', 'brass-craft', 'tribal', 'lost-wax', 'bengal', 'collectible'],
  },
] as const;

const PRICING_PRESETS = [
  { label: 'Handloom Textiles', hourlyRate: 160, material: 450, hours: 8 },
  { label: 'Bidriware Metalcraft', hourlyRate: 220, material: 650, hours: 10 },
  { label: 'Terracotta & Pottery', hourlyRate: 125, material: 280, hours: 5 },
  { label: 'Dhokra Brass Craft', hourlyRate: 200, material: 600, hours: 12 },
] as const;

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function AiPillarsShowcase() {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<PillarTab>('studio');
  const [backdrop, setBackdrop] = useState<PreviewBackdropId>('warm-stone');
  const [voiceIdx, setVoiceIdx] = useState(1);

  const [presetIdx, setPresetIdx] = useState(0);
  const [materialCost, setMaterialCost] = useState<number>(PRICING_PRESETS[0].material);
  const [laborHours, setLaborHours] = useState<number>(PRICING_PRESETS[0].hours);

  const activePreset = PRICING_PRESETS[presetIdx] ?? PRICING_PRESETS[0];
  const fairLaborValue = Math.round(laborHours * activePreset.hourlyRate);
  const baseProductionCost = materialCost + fairLaborValue;
  const minFairFloor = Math.ceil(baseProductionCost * 1.25);
  const suggestedRetail = Math.ceil(minFairFloor / 10) * 10;
  const suggestedB2b = Math.ceil(Math.ceil(baseProductionCost * 1.12) / 10) * 10;
  const middlemanOffer = Math.round((materialCost + fairLaborValue * 0.48) / 10) * 10;
  const protectedGain = Math.max(0, suggestedRetail - middlemanOffer);
  const fairMarginInr = suggestedRetail - baseProductionCost;

  const materialPct = suggestedRetail > 0 ? Math.round((materialCost / suggestedRetail) * 100) : 0;
  const laborPct = suggestedRetail > 0 ? Math.round((fairLaborValue / suggestedRetail) * 100) : 0;
  const marginPct = Math.max(0, 100 - materialPct - laborPct);

  const activeVoice = VOICE_SAMPLES[voiceIdx] ?? VOICE_SAMPLES[0];

  const tabs: Array<{ id: PillarTab; icon: typeof Camera; en: string; hi: string; tag: string }> = [
    {
      id: 'studio',
      icon: Camera,
      en: 'AI Virtual Photo Studio',
      hi: 'AI वर्चुअल फ़ोटो स्टूडियो',
      tag: '01',
    },
    {
      id: 'voice',
      icon: Mic,
      en: 'Multilingual Voice-to-Catalog',
      hi: 'बहुभाषी वॉइस-टू-कैटलॉग',
      tag: '02',
    },
    {
      id: 'pricing',
      icon: IndianRupee,
      en: 'Dynamic Fair-Pricing Guard',
      hi: 'उचित मूल्य सुरक्षा कवच',
      tag: '03',
    },
  ];

  const selectPreset = (idx: number) => {
    const preset = PRICING_PRESETS[idx];
    if (!preset) return;
    setPresetIdx(idx);
    setMaterialCost(preset.material);
    setLaborHours(preset.hours);
  };

  return (
    <div className="mt-10">
      {/* Tab switcher */}
      <div className="mx-auto grid max-w-3xl grid-cols-1 gap-2 rounded-3xl border border-indigo-slate/10 bg-white/75 p-2 shadow-sm backdrop-blur-md sm:grid-cols-3">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold transition ${
                isActive
                  ? 'bg-indigo-slate text-heritage-ivory shadow-md'
                  : 'text-crisp-ink/70 hover:bg-warm-sand/80 hover:text-indigo-slate'
              }`}
            >
              <tab.icon
                className={`h-4 w-4 shrink-0 ${isActive ? 'text-ochre-gold-soft' : 'text-royal-terracotta'}`}
              />
              <span className="truncate">{lang === 'hi' ? tab.hi : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="glass-heritage mt-6 overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          {activeTab === 'studio' && (
            <motion.div
              key="pillar-studio"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-6">
                <div className="relative mx-auto aspect-square max-w-[390px] overflow-hidden rounded-3xl border border-indigo-slate/10 shadow-xl">
                  <CraftArtIllustration mode="studio" backdrop={backdrop} />
                  <div className="absolute bottom-3 left-3 rounded-full bg-indigo-slate/85 px-3 py-1 text-[11px] font-semibold text-heritage-ivory backdrop-blur-md">
                    {PREVIEW_BACKDROPS[backdrop].label} · {PREVIEW_BACKDROPS[backdrop].idealFor}
                  </div>
                </div>
              </div>

              <div className="space-y-6 lg:col-span-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-terracotta/10 px-3 py-1 text-[11px] font-bold text-royal-terracotta">
                    <Sparkles className="h-3.5 w-3.5" />
                    On-Device Computer Vision · Studio Engine
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-indigo-slate sm:text-3xl">
                    {lang === 'hi'
                      ? 'एक क्लिक में प्रोफ़ेशनल स्टूडियो बैकड्रॉप'
                      : 'Instant Marketplace-Grade Studio Backdrops'}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-crisp-ink/70">
                    {lang === 'hi'
                      ? 'अस्त-व्यस्त पृष्ठभूमि हटाएँ, असली बुनाई के रंग सुरक्षित रखें, और यथार्थवादी छाया के साथ GeM/ONDC मानक 1200×1200 फ़ोटो तैयार करें।'
                      : 'Automatically isolates the craft subject with local AI segmentation, preserves true weave & dye colors, adds a grounded soft studio shadow, and lets artisans switch backdrops in milliseconds.'}
                  </p>
                </div>

                {/* 4 real backdrop buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(PREVIEW_BACKDROPS) as PreviewBackdropId[]).map((id) => {
                    const preset = PREVIEW_BACKDROPS[id];
                    const selected = backdrop === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setBackdrop(id)}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition ${
                          selected
                            ? 'border-royal-terracotta bg-royal-terracotta/8 ring-2 ring-royal-terracotta/20'
                            : 'border-indigo-slate/10 bg-white/80 hover:border-indigo-slate/25'
                        }`}
                      >
                        <span
                          className="h-8 w-8 shrink-0 rounded-xl border border-indigo-slate/15 shadow-inner"
                          style={{
                            background: `radial-gradient(circle at 40% 35%, ${preset.inner}, ${preset.outer})`,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-indigo-slate">
                            {preset.label}
                          </p>
                          <p className="truncate text-[10px] text-crisp-ink/60">{preset.idealFor}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Photo Coach 90/100 card */}
                <div className="rounded-2xl border border-emerald-trust/20 bg-white/90 p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-indigo-slate">
                        {lang === 'hi' ? 'AI फ़ोटो कोच रिपोर्ट' : 'AI Photo Coach Report'}
                      </p>
                      <p className="text-[11px] text-emerald-trust font-semibold">
                        STUDIO_READY · Terracotta &amp; Zari Vessel
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-trust/12 text-base font-extrabold text-emerald-trust">
                      90
                    </div>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5">
                    {COACH_METRICS.map((metric) => (
                      <div key={metric.labelEn}>
                        <div className="flex justify-between text-[11px] font-semibold text-crisp-ink/75">
                          <span>{lang === 'hi' ? metric.labelHi : metric.labelEn}</span>
                          <span>{metric.score}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-warm-sand">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-trust to-emerald-trust-soft"
                            style={{ width: `${metric.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3 rounded-xl bg-warm-sand/70 px-3 py-2 text-[11px] text-crisp-ink/80">
                    {lang === 'hi'
                      ? 'सुझाव: बहुत सुंदर रोशनी! किनारे की कसुती कला दिखाने के लिए एक नज़दीकी फ़ोटो भी जोड़ें।'
                      : 'Tip: Crisp lighting & balance! Add one close-up shot of the kasuti motif for B2B buyers.'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'voice' && (
            <motion.div
              key="pillar-voice"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-indigo-slate sm:text-3xl">
                    {lang === 'hi'
                      ? 'अपनी भाषा में बोलें, द्विभाषी कैटलॉग तैयार पाएं'
                      : 'Speak Naturally. Publish Bilingual SEO Listings.'}
                  </h3>
                  <p className="mt-1 text-sm text-crisp-ink/70">
                    {lang === 'hi'
                      ? 'टाइपिंग या अंग्रेज़ी की कोई आवश्यकता नहीं — एक वॉइस नोट से शीर्षक, कहानी और टैग बनते हैं।'
                      : 'No typing or English literacy required. One voice note generates accurate English + Hindi titles, stories, care guides, and GeM tags.'}
                  </p>
                </div>

                {/* Regional language chips */}
                <div className="flex flex-wrap gap-1.5">
                  {VOICE_SAMPLES.map((sample, idx) => (
                    <button
                      key={sample.code}
                      type="button"
                      onClick={() => setVoiceIdx(idx)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        voiceIdx === idx
                          ? 'bg-royal-terracotta text-white shadow-sm'
                          : 'border border-indigo-slate/12 bg-white text-indigo-slate/75 hover:bg-warm-sand'
                      }`}
                    >
                      {sample.chip}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVoice.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-1 gap-5 lg:grid-cols-12"
                >
                  {/* Spoken Input Card */}
                  <div className="heritage-mesh-dark flex flex-col justify-between rounded-3xl p-6 text-heritage-ivory lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-amber-200">
                          <Mic className="h-3.5 w-3.5 text-royal-terracotta" />
                          Artisan Voice Note · {activeVoice.chip}
                        </span>
                        <span className="text-[11px] text-heritage-ivory/60">0:14</span>
                      </div>

                      <p className="mt-5 text-base font-medium leading-relaxed text-heritage-ivory/95">
                        {activeVoice.spoken}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="text-xs text-heritage-ivory/70">{activeVoice.region}</span>
                      <div className="flex h-6 items-end gap-1" aria-hidden="true">
                        {[38, 82, 54, 96, 62, 88, 44, 76, 90, 52].map((h, i) => (
                          <span
                            key={i}
                            className="voice-wave-bar w-1 rounded-full bg-ochre-gold-soft"
                            style={{
                              height: `${Math.round((h / 100) * 22)}px`,
                              animationDelay: `${i * 0.09}s`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Generated Bilingual Output Card */}
                  <div className="flex flex-col justify-between rounded-3xl border border-indigo-slate/10 bg-white/95 p-6 shadow-xs lg:col-span-7">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-trust/12 px-3 py-1 text-[11px] font-bold text-emerald-trust">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Structured EN + हिंदी Output
                        </span>
                        <span className="rounded-full bg-warm-sand px-3 py-1 text-[11px] font-bold text-indigo-slate">
                          {activeVoice.category}
                        </span>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-slate/45">
                          English Title (GeM / ONDC)
                        </p>
                        <p className="mt-0.5 font-display text-lg font-bold text-indigo-slate">
                          {activeVoice.titleEn}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-royal-terracotta/80">
                          हिन्दी शीर्षक
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-crisp-ink">
                          {activeVoice.titleHi}
                        </p>
                      </div>

                      <p className="text-xs leading-relaxed text-crisp-ink/70">
                        {activeVoice.descEn}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-indigo-slate/8 pt-4">
                      <Tag className="mr-1 h-3.5 w-3.5 text-ochre-gold" />
                      {activeVoice.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-indigo-slate/10 bg-heritage-ivory px-2.5 py-1 text-[11px] font-semibold text-indigo-slate/80"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'pricing' && (
            <motion.div
              key="pillar-pricing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              {/* Interactive Inputs */}
              <div className="space-y-5 lg:col-span-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-trust/12 px-3 py-1 text-[11px] font-bold text-emerald-trust">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Deterministic + Benchmark-Grounded
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-indigo-slate sm:text-3xl">
                    {lang === 'hi'
                      ? 'कारीगर की मेहनत का गारंटीशुदा न्यूनतम मूल्य'
                      : 'Enforceable Fair-Wage Floor Protection'}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-crisp-ink/70">
                    {lang === 'hi'
                      ? 'सामग्री + कुशल श्रम घंटे × क्लस्टर दर + 25% न्यूनतम मार्जिन — ताकि कोई भी बिचौलिया कारीगर को कम दाम न दे सके।'
                      : 'Anchored to live regional craft benchmarks: raw material cost plus skilled hourly wages and a 25% minimum sustainable margin floor.'}
                  </p>
                </div>

                {/* Craft preset pills */}
                <div className="flex flex-wrap gap-1.5">
                  {PRICING_PRESETS.map((preset, idx) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => selectPreset(idx)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                        presetIdx === idx
                          ? 'bg-indigo-slate text-heritage-ivory'
                          : 'border border-indigo-slate/12 bg-white text-indigo-slate/75 hover:bg-warm-sand'
                      }`}
                    >
                      {preset.label} (₹{preset.hourlyRate}/hr)
                    </button>
                  ))}
                </div>

                {/* Sliders */}
                <div className="space-y-4 rounded-2xl border border-indigo-slate/10 bg-white/85 p-5">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-indigo-slate">
                      <label htmlFor="demo-material">
                        {lang === 'hi' ? 'कच्चे माल की लागत' : 'Raw Material Cost'}
                      </label>
                      <span className="text-royal-terracotta">{formatInr(materialCost)}</span>
                    </div>
                    <input
                      id="demo-material"
                      type="range"
                      min={100}
                      max={2000}
                      step={25}
                      value={materialCost}
                      onChange={(e) => setMaterialCost(Number(e.target.value))}
                      className="mt-2 w-full accent-royal-terracotta"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-indigo-slate">
                      <label htmlFor="demo-hours">
                        {lang === 'hi' ? 'कुशल श्रम घंटे' : 'Skilled Labor Hours'}
                      </label>
                      <span className="text-ochre-gold">
                        {laborHours} hrs × ₹{activePreset.hourlyRate}/hr = {formatInr(fairLaborValue)}
                      </span>
                    </div>
                    <input
                      id="demo-hours"
                      type="range"
                      min={2}
                      max={24}
                      step={1}
                      value={laborHours}
                      onChange={(e) => setLaborHours(Number(e.target.value))}
                      className="mt-2 w-full accent-ochre-gold"
                    />
                  </div>
                </div>
              </div>

              {/* Visual Breakdown */}
              <div className="rounded-3xl border border-indigo-slate/10 bg-white/95 p-6 shadow-sm lg:col-span-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-slate/55">
                      {lang === 'hi' ? 'सुझावित उचित खुदरा मूल्य' : 'Protected Retail Fair Floor'}
                    </p>
                    <p className="mt-1 font-display text-4xl font-bold text-indigo-slate">
                      {formatInr(suggestedRetail)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-emerald-trust/12 px-3.5 py-2 text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-trust">
                      B2B Wholesale Floor
                    </p>
                    <p className="text-lg font-extrabold text-emerald-trust">
                      {formatInr(suggestedB2b)}
                    </p>
                  </div>
                </div>

                {/* Stacked bar */}
                <div className="mt-5">
                  <div className="flex h-4 w-full overflow-hidden rounded-full bg-warm-sand">
                    <div
                      className="bg-royal-terracotta transition-all duration-300"
                      style={{ width: `${materialPct}%` }}
                      title={`Materials ${materialPct}%`}
                    />
                    <div
                      className="bg-ochre-gold transition-all duration-300"
                      style={{ width: `${laborPct}%` }}
                      title={`Skilled Labor ${laborPct}%`}
                    />
                    <div
                      className="bg-emerald-trust transition-all duration-300"
                      style={{ width: `${marginPct}%` }}
                      title={`25% Fair Margin ${marginPct}%`}
                    />
                  </div>

                  <div className="mt-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-medium text-crisp-ink/80">
                        <span className="h-2.5 w-2.5 rounded-full bg-royal-terracotta" />
                        Raw Materials
                      </span>
                      <span className="font-bold text-indigo-slate">{formatInr(materialCost)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-medium text-crisp-ink/80">
                        <span className="h-2.5 w-2.5 rounded-full bg-ochre-gold" />
                        Skilled Labor ({laborHours}h × ₹{activePreset.hourlyRate})
                      </span>
                      <span className="font-bold text-indigo-slate">
                        {formatInr(fairLaborValue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-medium text-crisp-ink/80">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-trust" />
                        Minimum Fair Margin (25%+)
                      </span>
                      <span className="font-bold text-emerald-trust">
                        +{formatInr(fairMarginInr)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Middleman comparison callout */}
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-50/90 p-3.5 text-xs text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ochre-gold" />
                  <p className="leading-relaxed">
                    <strong>Illustrative middleman offer: {formatInr(middlemanOffer)}.</strong>{' '}
                    KalaSetu blocks underpricing below{' '}
                    <strong>{formatInr(minFairFloor)}</strong>, protecting an extra{' '}
                    <strong className="text-emerald-trust">{formatInr(protectedGain)}</strong> per
                    piece for the artisan.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

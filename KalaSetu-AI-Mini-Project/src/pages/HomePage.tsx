import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Brush,
  Building2,
  Camera,
  CheckCircle2,
  Compass,
  Flame,
  Hammer,
  IndianRupee,
  Layers,
  Leaf,
  MapPin,
  Mic,
  Palette,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Trees,
  Users,
} from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AiPillarsShowcase } from '@/components/landing/AiPillarsShowcase';
import { HeroShowcaseCard } from '@/components/landing/HeroShowcaseCard';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { MediaImage } from '@/components/ui/MediaImage';
import {
  FadeInUp,
  FloatingOrb,
  StaggerGrid,
  StaggerItem,
} from '@/components/ui/MotionPrimitives';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/context/LanguageContext';
import { useGetPublicImpactQuery } from '@/store/api/productsApi';
import { useAppSelector } from '@/store/hooks';
import { getRoleHomePath } from '@/types/auth';

const SUPPORTED_CLUSTERS = [
  {
    name: 'Handloom Textiles',
    nameHi: 'हैंडलूम वस्त्र',
    region: 'Ilkal · Varanasi · Pochampally',
    rate: '₹160/hr floor',
    icon: Layers,
    gradient: 'from-[#C25934]/18 via-[#FBF8F3] to-[#D97706]/14',
    accent: 'text-royal-terracotta bg-royal-terracotta/12',
  },
  {
    name: 'Bidriware Metalcraft',
    nameHi: 'बिदरीवेयर धातु शिल्प',
    region: 'Bidar, Karnataka',
    rate: '₹220/hr floor',
    icon: Award,
    gradient: 'from-[#0F172A]/16 via-[#F8FAFC] to-[#475569]/12',
    accent: 'text-indigo-slate bg-indigo-slate/12',
  },
  {
    name: 'Terracotta & Pottery',
    nameHi: 'टेराकोटा और मिट्टी शिल्प',
    region: 'Khurja · Bankura · Kutch',
    rate: '₹125/hr floor',
    icon: Flame,
    gradient: 'from-[#9E4222]/18 via-[#FAF7F2] to-[#C25934]/12',
    accent: 'text-royal-terracotta-deep bg-royal-terracotta/12',
  },
  {
    name: 'Bamboo & Cane Craft',
    nameHi: 'बांस और बेंत शिल्प',
    region: 'Assam · Tripura · Nagaland',
    rate: '₹135/hr floor',
    icon: Leaf,
    gradient: 'from-[#059669]/16 via-[#FAF7F2] to-[#D97706]/10',
    accent: 'text-emerald-trust bg-emerald-trust/12',
  },
  {
    name: 'Wood Carving',
    nameHi: 'काष्ठ नक्काशी',
    region: 'Saharanpur · Channapatna',
    rate: '₹185/hr floor',
    icon: Trees,
    gradient: 'from-[#B45309]/16 via-[#FAF7F2] to-[#78350F]/12',
    accent: 'text-ochre-gold bg-ochre-gold/14',
  },
  {
    name: 'Chikankari & Embroidery',
    nameHi: 'चिकनकारी और कढ़ाई',
    region: 'Lucknow · Kutch · Barmer',
    rate: '₹155/hr floor',
    icon: Scissors,
    gradient: 'from-[#D97706]/15 via-[#FFFFFF] to-[#C25934]/10',
    accent: 'text-ochre-gold bg-ochre-gold/12',
  },
  {
    name: 'Dhokra Brass Craft',
    nameHi: 'डोकरा पीतल शिल्प',
    region: 'Bastar · Bankura · Dhenkanal',
    rate: '₹200/hr floor',
    icon: Hammer,
    gradient: 'from-[#D97706]/20 via-[#FAF7F2] to-[#0F172A]/10',
    accent: 'text-amber-800 bg-amber-500/15',
  },
  {
    name: 'Folk & Madhubani Art',
    nameHi: 'लोक एवं मधुबनी कला',
    region: 'Mithila · Warli · Gond',
    rate: '₹190/hr floor',
    icon: Brush,
    gradient: 'from-[#C25934]/15 via-[#FAF7F2] to-[#059669]/12',
    accent: 'text-royal-terracotta bg-royal-terracotta/12',
  },
] as const;

const JOURNEY_STEPS = [
  {
    num: '01',
    icon: Camera,
    enTitle: 'Snap Craft Photo',
    hiTitle: 'शिल्प की फ़ोटो लें',
    enDesc: 'Take a simple photo on any smartphone — no studio lights or white sheet required.',
    hiDesc: 'किसी भी स्मार्टफोन से साधारण फ़ोटो खींचें — किसी स्टूडियो लाइट की ज़रूरत नहीं।',
  },
  {
    num: '02',
    icon: Mic,
    enTitle: 'Speak in Local Language',
    hiTitle: 'अपनी भाषा में बोलें',
    enDesc: 'Describe your craft, thread cost, and hours in Hindi, Kannada, Tamil, Marathi, or Bengali.',
    hiDesc: 'हिन्दी, कन्नड़, तमिल, मराठी या बांग्ला में सामग्री की लागत और समय बताएं।',
  },
  {
    num: '03',
    icon: Sparkles,
    enTitle: 'AI Studio, SEO & Fair Price',
    hiTitle: 'AI स्टूडियो और उचित मूल्य',
    enDesc: 'Get a clean 1200×1200 backdrop, EN + हिंदी catalog story, and 25% protected wage floor.',
    hiDesc: '1200×1200 स्टूडियो बैकड्रॉप, द्विभाषी विवरण और 25% सुरक्षित न्यूनतम मूल्य पाएं।',
  },
  {
    num: '04',
    icon: Compass,
    enTitle: 'Direct B2B RFQs & Export',
    hiTitle: 'सीधे B2B ऑर्डर और निर्यात',
    enDesc: 'Receive bulk quotes with voice alerts and export directly to GeM & ONDC formats.',
    hiDesc: 'वॉइस अलर्ट के साथ थोक ऑर्डर पाएं और GeM / ONDC कैटलॉग में शामिल हों।',
  },
] as const;

export default function HomePage() {
  const { lang } = useLanguage();
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  const { data: impact, isLoading: isImpactLoading } = useGetPublicImpactQuery();

  useEffect(() => {
    if (!location.hash) return;
    const target = document.querySelector(location.hash);
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  }, [location.hash]);

  const artisanCtaHref = user ? getRoleHomePath(user.role) : '/register?role=ARTISAN';
  const featuredProducts = impact?.featuredProducts ?? [];
  const publishedCount = impact?.publishedProducts ?? 0;
  const verifiedArtisans = impact?.verifiedArtisans ?? 0;
  const categoriesCount = impact?.craftCategoriesCount ?? 8;
  const upliftPercent = impact?.avgIncomeUpliftPercent ?? 0;

  const impactTiles = [
    {
      icon: Store,
      tone: 'bg-royal-terracotta/12 text-royal-terracotta',
      value: isImpactLoading ? '—' : publishedCount.toLocaleString('en-IN'),
      label: lang === 'hi' ? 'प्रकाशित शिल्प' : 'Published Crafts',
      sub: lang === 'hi' ? 'लाइव सत्यापित कैटलॉग' : 'Live verified listings',
    },
    {
      icon: Users,
      tone: 'bg-emerald-trust/12 text-emerald-trust',
      value: isImpactLoading ? '—' : verifiedArtisans.toLocaleString('en-IN'),
      label: lang === 'hi' ? 'सत्यापित कारीगर' : 'Verified Artisans',
      sub: lang === 'hi' ? 'क्लस्टर-सत्यापित निर्माता' : 'Cluster-verified makers',
    },
    {
      icon: Palette,
      tone: 'bg-ochre-gold/14 text-ochre-gold',
      value: `${Math.max(8, categoriesCount)}+`,
      label: lang === 'hi' ? 'विरासत शिल्प श्रेणियाँ' : 'Heritage Craft Categories',
      sub: lang === 'hi' ? 'बेंचमार्क मूल्य नियम सक्रिय' : 'Benchmarked wage rules',
    },
    {
      icon: TrendingUp,
      tone: 'bg-indigo-slate text-amber-300',
      value:
        publishedCount > 0 && upliftPercent > 0
          ? `+${upliftPercent}%`
          : lang === 'hi'
            ? '+25% न्यूनतम'
            : '+25% Min Floor',
      label: lang === 'hi' ? 'उचित आय वृद्धि' : 'Fair Income Uplift',
      sub:
        publishedCount > 0 && upliftPercent > 0
          ? lang === 'hi'
            ? 'औसत लागत से ऊपर लाभ'
            : 'Avg uplift above base cost'
          : lang === 'hi'
            ? 'न्यूनतम सुरक्षित मार्जिन'
            : 'Protected sustainable floor',
    },
  ];

  return (
    <PublicLayout>
      {/* 1. HERO SECTION */}
      <section className="heritage-mesh relative overflow-hidden">
        <div className="bg-loom-pattern pointer-events-none absolute inset-0" aria-hidden="true" />
        <FloatingOrb className="-left-24 top-16 h-72 w-72 bg-royal-terracotta/20" />
        <FloatingOrb className="-right-20 top-28 h-80 w-80 bg-ochre-gold/20" delay={4} />
        <FloatingOrb className="bottom-8 left-1/3 h-64 w-64 bg-emerald-trust/12" delay={8} />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-14">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-royal-terracotta/25 bg-white/80 px-4 py-1.5 text-[11px] font-bold tracking-wide text-indigo-slate shadow-2xs backdrop-blur-md">
              {/* <span className="h-2 w-2 rounded-full bg-royal-terracotta" />
              Ministry of Social Justice &amp; Empowerment • PS-26090 • Heritage &amp; Culture
            </span> */}
              <span className="h-2 w-2 rounded-full bg-royal-terracotta" />
AI-Driven Smart Cataloging, Fair Pricing, and Direct B2B Market Linkage Web Application for Marginalized Artisans            </span>

            <h1 className="font-display text-4xl font-semibold leading-[1.09] tracking-tight text-indigo-slate sm:text-5xl xl:text-[3.7rem]">
              {lang === 'hi' ? (
                <>
                  गाँव के करघे से{' '}
                  <span className="text-gradient-heritage italic">वैश्विक B2B बाज़ारों</span> तक —
                  सिर्फ़ एक फ़ोटो और आपकी आवाज़ से
                </>
              ) : (
                <>
                  From Village Loom to{' '}
                  <span className="text-gradient-heritage italic">Global B2B Markets</span> — With
                  Just a Photo &amp; Your Voice
                </>
              )}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-crisp-ink/75 sm:text-base lg:text-[17px]">
              {lang === 'hi'
                ? 'बिना टाइपिंग के द्विभाषी कैटलॉगिंग, AI वर्चुअल फ़ोटो स्टूडियो, बेंचमार्क-आधारित उचित मूल्य सुरक्षा, और GeM / ONDC तथा सत्यापित थोक खरीदारों से सीधा जुड़ाव।'
                : 'Zero-typing regional voice cataloging, instant AI photo studio backdrops, enforceable fair-wage pricing, and direct B2B, GeM & ONDC linkage — built to give India’s artisans year-round dignity and reach.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={artisanCtaHref}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-royal-terracotta/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                {user
                  ? lang === 'hi'
                    ? 'अपना वर्कस्पेस खोलें'
                    : 'Open My Workspace'
                  : lang === 'hi'
                    ? 'कारीगर के रूप में शुरू करें'
                    : 'Start as an Artisan'}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/marketplace"
                className="glass-heritage inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-indigo-slate transition hover:bg-white"
              >
                <Store className="h-4 w-4 text-royal-terracotta" />
                {lang === 'hi' ? 'B2B मार्केटप्लेस देखें' : 'Browse B2B Marketplace'}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-crisp-ink/70">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-trust" />
                {lang === 'hi' ? '8 भारतीय भाषाओं में वॉइस सपोर्ट' : '8 Regional Indian Languages'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-trust" />
                {lang === 'hi' ? '25% न्यूनतम उचित मार्जिन फ्लोर' : '25% Minimum Fair-Wage Floor'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-ochre-gold" />
                {lang === 'hi' ? ' GeM और ONDC एक्सपोर्ट तैयार' : 'GeM & ONDC Export Ready'}
              </span>
            </div>
          </motion.div>

          {/* Right Interactive Live AI Transformation Card */}
          <div className="lg:col-span-5">
            <HeroShowcaseCard />
          </div>
        </div>
      </section>

      {/* 2. LIVE IMPACT TELEMETRY BAND */}
      <section id="impact" className="relative z-10 -mt-8 scroll-mt-24 px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {impactTiles.map((tile) => (
              <StaggerItem key={tile.label}>
                <div className="glass-heritage flex items-start gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-xl">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tile.tone}`}
                  >
                    <tile.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-bold tracking-tight text-indigo-slate sm:text-[1.75rem]">
                      {tile.value}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-indigo-slate">{tile.label}</p>
                    <p className="text-[11px] text-crisp-ink/60">{tile.sub}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 3. INTERACTIVE 3-PILLAR AI CAPABILITIES */}
      <section id="ai-pillars" className="relative scroll-mt-24 px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow={lang === 'hi' ? 'तीन प्रमुख AI स्तंभ' : 'Three Core AI Pillars'}
            title={
              lang === 'hi' ? (
                <>
                  कारीगरों के लिए बना{' '}
                  <span className="text-gradient-heritage italic">संपूर्ण स्मार्ट इंजन</span>
                </>
              ) : (
                <>
                  One Multimodal Engine Built for{' '}
                  <span className="text-gradient-heritage italic">Artisan Dignity</span>
                </>
              )
            }
            subtitle={
              lang === 'hi'
                ? 'नीचे प्रत्येक AI क्षमता को लाइव आज़माएँ — स्टूडियो बैकड्रॉप बदलें, क्षेत्रीय भाषा चुनें, या उचित मूल्य स्लाइडर चलाएँ।'
                : 'Explore each interactive pillar below — switch studio backdrops, preview regional voice-to-catalog output, or test the fair-wage floor formula.'
            }
          />

          <AiPillarsShowcase />
        </div>
      </section>

      {/* 4. 4-STEP VOICE-FIRST JOURNEY */}
      <section
        id="how-it-works"
        className="heritage-mesh-dark relative scroll-mt-24 overflow-hidden px-5 py-20 text-heritage-ivory sm:px-8 lg:py-24"
      >
        <div className="bg-loom-pattern-dark pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <SectionHeading
            tone="light"
            eyebrow={lang === 'hi' ? '4 सरल चरण' : '4-Step Voice-First Journey'}
            title={
              lang === 'hi' ? (
                <>
                  60 सेकंड से कम में{' '}
                  <span className="text-gradient-heritage-light italic">कच्ची फ़ोटो से वैश्विक लिस्टिंग</span>
                </>
              ) : (
                <>
                  From Raw Craft Photo to{' '}
                  <span className="text-gradient-heritage-light italic">Global Listing in Minutes</span>
                </>
              )
            }
            subtitle={
              lang === 'hi'
                ? 'कम डिजिटल साक्षरता वाले ग्रामीण कारीगरों के लिए विशेष रूप से डिज़ाइन की गई सरल प्रक्रिया।'
                : 'Designed specifically for rural artisans with minimal typing, regional voice feedback, and instant marketplace readiness.'
            }
          />

          <StaggerGrid className="relative mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((step, index) => (
              <StaggerItem key={step.num} className="relative">
                {index < JOURNEY_STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 top-12 z-10 hidden h-[2px] w-6 bg-gradient-to-r from-amber-400/70 to-royal-terracotta/40 lg:block"
                  />
                )}
                <div className="glass-dark flex h-full flex-col rounded-3xl p-6 transition hover:border-amber-300/35">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-royal-terracotta to-ochre-gold text-white shadow-lg">
                      <step.icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-2xl font-bold text-amber-200/35">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="mt-5 font-sans text-base font-bold text-heritage-ivory">
                    {lang === 'hi' ? step.hiTitle : step.enTitle}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-heritage-ivory/70">
                    {lang === 'hi' ? step.hiDesc : step.enDesc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. LIVE FEATURED CRAFTS OR 8 CRAFT CLUSTERS */}
      <section id="craft-clusters" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          {featuredProducts.length > 0 ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <SectionHeading
                  align="left"
                  eyebrow={lang === 'hi' ? 'लाइव मार्केटप्लेस' : 'Featured Heritage Crafts'}
                  title={
                    lang === 'hi'
                      ? 'सीधे सत्यापित कारीगरों के स्टूडियो से'
                      : 'Fresh From Verified Artisan Studios'
                  }
                  subtitle={
                    lang === 'hi'
                      ? 'AI-संवर्धित फ़ोटो, पारदर्शी B2B मूल्य और प्रमाणित मूल कहानी।'
                      : 'Every listing carries AI-enhanced imagery, verified cluster lineage, and a protected fair-wage floor.'
                  }
                />
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-5 py-2.5 text-xs font-bold text-indigo-slate shadow-2xs transition hover:border-royal-terracotta/40 hover:text-royal-terracotta"
                >
                  {lang === 'hi' ? 'सभी उत्पाद देखें' : 'View All Crafts'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredProducts.map((product) => (
                  <StaggerItem key={product.id}>
                    <Link
                      to={`/marketplace/${product.id}`}
                      className="glass-heritage group flex h-full flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1 hover:shadow-2xl"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <MediaImage
                          src={product.studioImageUrl || product.rawImageUrl}
                          alt={product.titleEn}
                          containerClassName="h-full w-full"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          fallbackLabel={product.craftCategory}
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-indigo-slate/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md">
                          {product.craftCategory}
                        </span>
                        {product.artisan?.isVerified && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-trust px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                            <BadgeCheck className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <h3 className="line-clamp-1 font-display text-lg font-bold text-indigo-slate">
                            {lang === 'hi' && product.titleHi ? product.titleHi : product.titleEn}
                          </h3>
                          <p className="mt-1 flex items-center gap-1 text-xs text-crisp-ink/60">
                            <MapPin className="h-3.5 w-3.5 text-royal-terracotta" />
                            {product.artisan?.name || 'Verified Artisan'} · {product.stateOrigin}
                          </p>
                        </div>

                        <div className="mt-4 flex items-end justify-between border-t border-indigo-slate/8 pt-3.5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-slate/45">
                              Retail / B2B
                            </p>
                            <p className="text-sm font-extrabold text-indigo-slate">
                              ₹{product.finalArtisanPriceInr.toLocaleString('en-IN')}{' '}
                              <span className="text-xs font-semibold text-emerald-trust">
                                / ₹{product.suggestedB2bInr.toLocaleString('en-IN')}
                              </span>
                            </p>
                          </div>
                          <span className="rounded-full bg-warm-sand px-2.5 py-1 text-[11px] font-bold text-indigo-slate">
                            MOQ {product.moq}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </>
          ) : (
            <>
              <SectionHeading
                eyebrow={lang === 'hi' ? '8 भारतीय शिल्प क्लस्टर' : '8 Supported Heritage Clusters'}
                title={
                  lang === 'hi' ? (
                    <>
                      भारत की <span className="text-gradient-heritage italic">जीवंत हस्तशिल्प परंपराएं</span>
                    </>
                  ) : (
                    <>
                      India&apos;s{' '}
                      <span className="text-gradient-heritage italic">Living Craft Traditions</span>,
                      Benchmarked
                    </>
                  )
                }
                subtitle={
                  lang === 'hi'
                    ? 'प्रत्येक श्रेणी के लिए क्षेत्रीय कुशल श्रम दरें और उचित खुदरा/B2B मूल्य सीमाएँ सक्रिय हैं।'
                    : 'Every craft cluster ships with curated regional skilled hourly wages and fair retail & B2B price benchmarks. Be the first artisan to publish a studio listing.'
                }
              />

              <StaggerGrid className="mt-11 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SUPPORTED_CLUSTERS.map((cluster) => (
                  <StaggerItem key={cluster.name}>
                    <div
                      className={`group flex h-full flex-col justify-between rounded-3xl border border-indigo-slate/10 bg-gradient-to-br ${cluster.gradient} p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${cluster.accent} transition group-hover:scale-105`}
                          >
                            <cluster.icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-full border border-indigo-slate/10 bg-white/85 px-2.5 py-0.5 text-[10px] font-bold text-indigo-slate/75">
                            {cluster.rate}
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-lg font-bold text-indigo-slate">
                          {lang === 'hi' ? cluster.nameHi : cluster.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-crisp-ink/65">
                          <MapPin className="h-3 w-3 shrink-0 text-royal-terracotta" />
                          {cluster.region}
                        </p>
                      </div>
                      <Link
                        to={user ? getRoleHomePath(user.role) : '/register?role=ARTISAN'}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-royal-terracotta transition group-hover:gap-2"
                      >
                        {lang === 'hi' ? 'पहला शिल्प प्रकाशित करें' : 'Publish in cluster'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </>
          )}
        </div>
      </section>

      {/* 6. DUAL AUDIENCE SPLIT BANNER */}
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-2">
          {/* For Artisans */}
          <FadeInUp>
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] border border-royal-terracotta/20 bg-gradient-to-br from-[#FFF9F4] via-[#FAF2E8] to-[#F3DFD2] p-8 shadow-lg sm:p-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-terracotta/12 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-royal-terracotta">
                  <Palette className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'कारीगरों और बुनकरों के लिए' : 'For Artisans & Weavers'}
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-indigo-slate sm:text-3xl">
                  {lang === 'hi'
                    ? 'अपनी कला पर ध्यान दें, बाक़ी AI संभालेगा'
                    : 'Focus on Your Craft. Let AI Handle the Storefront.'}
                </h3>
                <ul className="mt-5 space-y-2.5 text-sm text-crisp-ink/80">
                  {[
                    lang === 'hi'
                      ? 'बिना टाइपिंग के क्षेत्रीय वॉइस से अंग्रेज़ी + हिन्दी कैटलॉग'
                      : 'Zero-typing regional voice to English + Hindi SEO catalog',
                    lang === 'hi'
                      ? 'निःशुल्क 1200×1200 वर्चुअल स्टूडियो बैकड्रॉप और फ़ोटो कोच'
                      : 'Free 1200×1200 virtual photo studio & bilingual Photo Coach',
                    lang === 'hi'
                      ? '25% न्यूनतम उचित मज़दूरी फ्लोर — कोई कम दाम नहीं'
                      : 'Guaranteed 25% minimum fair-wage floor on every SKU',
                    lang === 'hi'
                      ? 'नए थोक ऑर्डर के लिए वॉइस अलर्ट और एक-टैप उत्तर'
                      : 'Spoken regional alerts for incoming B2B RFQs & counter-offers',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal-terracotta" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <Link
                  to={user ? getRoleHomePath(user.role) : '/register?role=ARTISAN'}
                  className="inline-flex items-center gap-2 rounded-full bg-royal-terracotta px-6 py-3 text-xs font-bold text-white shadow-lg shadow-royal-terracotta/25 transition hover:bg-royal-terracotta-deep sm:text-sm"
                >
                  {lang === 'hi' ? 'कारीगर खाता बनाएं' : 'Create Artisan Account'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </FadeInUp>

          {/* For B2B Buyers & Institutional Procurement */}
          <FadeInUp delay={0.1}>
            <div className="heritage-mesh-dark relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] p-8 text-heritage-ivory shadow-xl ring-1 ring-white/10 sm:p-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/12 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                  <Building2 className="h-3.5 w-3.5" />
                  {lang === 'hi'
                    ? 'B2B खरीदारों और संस्थानों के लिए'
                    : 'For B2B Buyers & Institutions'}
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-heritage-ivory sm:text-3xl">
                  {lang === 'hi'
                    ? 'सत्यापित क्लस्टरों से सीधे पारदर्शी खरीद'
                    : 'Source Authentic Heritage Directly at Fair Scale.'}
                </h3>
                <ul className="mt-5 space-y-2.5 text-sm text-heritage-ivory/80">
                  {[
                    lang === 'hi'
                      ? 'सत्यापित कारीगर पहचान, क्लस्टर और मूल कहानी'
                      : 'Verified artisan credentials, clusters, and authentic origin stories',
                    lang === 'hi'
                      ? 'स्पष्ट MOQ, लीड टाइम और थोक मूल्य तुलना'
                      : 'Transparent wholesale MOQ pricing, stock counts & lead times',
                    lang === 'hi'
                      ? 'सीधे कारीगरों को RFQ और काउंटर-ऑफ़र भेजें'
                      : 'Direct B2B RFQ lifecycle with email updates & structured counter-offers',
                    lang === 'hi'
                      ? 'GeM CSV, ONDC CSV और PDF लुकबुक मानक डेटा'
                      : 'GeM CSV, ONDC CSV & executive PDF lookbook ready catalogs',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/register?role=BUYER"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-ochre-gold-soft px-6 py-3 text-xs font-bold text-slate-950 shadow-lg transition hover:brightness-110 sm:text-sm"
                >
                  {lang === 'hi' ? 'B2B खरीदार बनें' : 'Register as B2B Buyer'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs font-bold text-heritage-ivory transition hover:bg-white/15 sm:text-sm"
                >
                  {lang === 'hi' ? 'कैटलॉग देखें' : 'Browse Catalog'}
                </Link>
              </div>
            </div>
          </FadeInUp>
        </div>
      </section>
    </PublicLayout>
  );
}

import { CheckCircle2, Globe2, Mic, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useLanguage } from '@/context/LanguageContext';
import { useGetHealthQuery } from '@/store/api/healthApi';

export function Footer() {
  const { lang } = useLanguage();
  const { data: health, isError } = useGetHealthQuery(undefined, {
    pollingInterval: 60_000,
  });

  const operational = !isError && health?.status === 'ok';

  const standards = [
    { icon: CheckCircle2, label: 'GeM Export Ready' },
    { icon: Globe2, label: 'ONDC Compatible' },
    { icon: ShieldCheck, label: 'Fair-Wage Floor Protected' },
    { icon: Mic, label: 'Regional Voice First' },
  ];

  return (
    <footer className="relative bg-indigo-slate text-heritage-ivory">
      <div className="heritage-hairline h-[2px] w-full" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand mission */}
          <div className="space-y-4 md:col-span-5">
            <BrandLogo variant="light" showSubtitle subtitle="MoSJE Heritage Initiative" />
            <p className="max-w-md text-xs leading-relaxed text-heritage-ivory/70 sm:text-sm">
  {lang === 'hi'
    ? 'मुजीब खान, नोएल, थरुण पी और सुजन द्वारा डिज़ाइन एवं विकसित — ग्रामीण कारीगरों और बुनकरों को AI-आधारित स्मार्ट कैटलॉगिंग, उचित मूल्य और वर्ष भर प्रत्यक्ष B2B बाज़ार से जोड़ने वाला एक प्रोजेक्ट।'
    : 'Designed and developed by Mujeeb Khan, Noel, Tharun P, and Sujan - a project empowering artisans and weavers with AI-driven smart cataloging, fair pricing, and direct year-round B2B market linkage.'}
</p>
           
          </div>

          {/* Platform links */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-amber-300">
              {lang === 'hi' ? 'प्लेटफ़ॉर्म' : 'Platform'}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-heritage-ivory/75">
              <li>
                <Link to="/marketplace" className="transition hover:text-white">
                  {lang === 'hi' ? 'मार्केटप्लेस देखें' : 'Explore Marketplace'}
                </Link>
              </li>
              <li>
                <Link to="/register?role=ARTISAN" className="transition hover:text-white">
                  {lang === 'hi' ? 'कारीगर के रूप में जुड़ें' : 'Join as Artisan'}
                </Link>
              </li>
              <li>
                <Link to="/register?role=BUYER" className="transition hover:text-white">
                  {lang === 'hi' ? 'B2B खरीदार पंजीकरण' : 'B2B Buyer Registration'}
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-white">
                  {lang === 'hi' ? 'साइन इन' : 'Sign In'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Standards & linkage */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-amber-300">
              {lang === 'hi' ? 'मानक और बाज़ार जुड़ाव' : 'Standards & Linkage'}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {standards.map((badge) => (
                <div
                  key={badge.label}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-heritage-ivory/85"
                >
                  <badge.icon className="h-3.5 w-3.5 shrink-0 text-emerald-trust-soft" />
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom status bar */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-heritage-ivory/55">
          <span>© 2026 KalaSetu AI. All rights reserved.</span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-heritage-ivory/75">
            <span
              className={`h-2 w-2 rounded-full ${
                operational ? 'bg-emerald-trust-soft' : 'bg-ochre-gold-soft'
              }`}
            />
            {operational ? 'Systems Operational' : 'Checking Services...'}
          </span>
        </div>
      </div>
    </footer>
  );
}

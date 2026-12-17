import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ExternalLink,
  ShieldCheck,
  Maximize2,
  X,
  ChevronRight,
} from 'lucide-react';
import { AboutSettings, Language } from '../types';
import { CountUpNumber, EDITORIAL_EASE, Reveal } from './MotionPrimitives';

interface AboutSectionProps {
  language: Language;
  about: AboutSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  language,
  about,
}) => {
  const [activePhotoModal, setActivePhotoModal] = useState<string | null>(null);

  const cleanBio1Ne =
    about.bioParagraph1Ne && !about.bioParagraph1Ne.includes('नेता')
      ? about.bioParagraph1Ne
      : 'राजाबाबु मेहता HamroLms का संस्थापक हुनुहुन्छ। उहाँ वीरगञ्ज, नेपालका एक समर्पित एआई वेबसाइट डेभलपर (AI Website Developer) तथा एआई व्याख्याकर्ता (AI Explainer) हुनुहुन्छ। आधुनिक वेब प्रविधिहरू तथा उदीयमान आर्टिफिसियल इन्टेलिजेन्स (एआई) का उपकरणहरूमा गहिरो रुचि राख्दै, उहाँले व्यवसाय, व्यक्तिगत ब्रान्ड तथा संस्थाहरूका लागि छिटो, सुरक्षित, आकर्षक र गुगल-अनुकूल वेबसाइटहरू निर्माण गर्दै आउनुभएको छ।';

  const cleanBio2Ne =
    about.bioParagraph2Ne && !about.bioParagraph2Ne.includes('नेता')
      ? about.bioParagraph2Ne
      : 'HamroLms का संस्थापक तथा प्रविधि अन्वेषकको रूपमा, राजाबाबु मेहताले यस आधिकारिक वेबसाइटमार्फत आफ्ना परियोजनाहरू, प्राविधिक सीपहरू र सेवाहरू प्रस्तुत गर्नुभएको छ। व्यक्तिगत पोर्टफोलियो, व्यवसायिक पोर्टल, ल्यान्डिङ पेज वा कुनै पनि आधुनिक वेबसाइट बनाउन परेमा, अथवा एआई प्रविधिको व्यवहारिक प्रयोगबारे बुझ्न चाहेमा राजाबाबु मेहतासँग सिधै सम्पर्क गर्न सक्नुहुन्छ।';

  // 2-photo strip under Who am I (Image 3 / 4th overall image removed as requested)
  const photoStrip = [
    {
      src: '/assets/who/dr-photo-1.jpg',
      alt: 'Rajababu Mehta - Night lights festive portrait',
      captionEn: 'Night illumination portrait with temple bokeh backdrop',
      captionNe: 'रात्रि मेला तथा मन्दिरको प्रकाशमय पृष्ठभूमिमा राजाबाबु मेहता',
    },
    {
      src: '/assets/who/dr-photo-2.jpg',
      alt: 'Rajababu Mehta - Nature & outdoor portrait',
      captionEn: 'Outdoor portrait in natural greenery with arms crossed',
      captionNe: 'प्राकृतिक हरियाली र खुला वातावरणमा खिचिएको तस्बिर',
    },
  ];

  return (
    <section
      id="about"
      className="sec py-20 sm:py-28 bg-[#0a0b0e] border-t border-[rgba(255,240,238,0.08)] relative scroll-mt-20 overflow-hidden"
    >
      {/* Anchor targets matching dhruvrathee.com */}
      <div id="who" className="absolute -top-20 pointer-events-none" />
      <div id="about-me" className="absolute -top-20 pointer-events-none" />

      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header matching dhruvrathee.com (.sh) */}
        <Reveal className="mb-12 sm:mb-16">
          <div className="flex items-center gap-2 mb-3 text-xs font-bold tracking-widest uppercase text-[#f6f3f2]/50">
            <span className="w-2 h-2 rounded-full bg-[#e4342f]" />
            <span>{language === 'NE' ? 'मेरो यात्रा तथा परिचय' : 'Background & Journey'}</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.035em] text-[#f6f3f2]">
            {language === 'NE' ? (
              <>
                Who <span className="font-serif italic font-normal text-[#e4342f]">am I</span> (मेरो परिचय)
              </>
            ) : (
              <>
                Who <span className="font-serif italic font-normal text-[#e4342f]">am I</span>
              </>
            )}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#f6f3f2]/70 max-w-2xl leading-relaxed">
            {language === 'NE'
              ? 'HamroLms का संस्थापक (Founder), एआई वेबसाइट डेभलपर तथा प्रविधि व्याख्याकर्ता, वीरगञ्ज, नेपाल।'
              : 'Founder of HamroLms. AI Website Developer & Tech Explainer based in Birgunj, Nepal.'}
          </p>
        </Reveal>

        {/* Two-Column Grid matching dhruvrathee.com (.who-grid) */}
        <div className="who-grid">
          
          {/* ========================================================
             LEFT COLUMN: Main Photo (.who-photo) + Photo Strip (.photo-strip)
             ======================================================== */}
          <Reveal delay={0.06} className="space-y-4">
            
            {/* Main Featured Photo Box (.who-photo) */}
            <motion.div
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="who-photo group cursor-pointer"
              onClick={() => setActivePhotoModal('/hero-portrait.png')}
              title="Click to view full photo"
            >
              <img
                src="/hero-portrait.png"
                alt="Rajababu Mehta"
                loading="eager"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('dr-photo-3')) {
                    target.src = '/assets/who/dr-photo-3.jpg';
                  }
                }}
              />

              {/* Zoom hint overlay */}
              <div className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </div>

              {/* Dhruv Rathee Caption Chip (.who-cap) */}
              <div className="who-cap">
                <div className="font-bold text-[#f6f3f2] text-sm sm:text-base flex items-center gap-2 mb-0.5">
                  <ShieldCheck className="w-4 h-4 text-[#e4342f] shrink-0" />
                  <span>Rajababu Mehta</span>
                </div>
                <div className="text-[#f6f3f2]/75 text-xs sm:text-[13px] leading-relaxed">
                  {language === 'NE'
                    ? 'HamroLms का संस्थापक तथा एआई वेबसाइट डेभलपर, वीरगञ्ज, नेपाल।'
                    : 'Founder of HamroLms & AI Website Developer. Based in Birgunj, Nepal.'}
                </div>
              </div>
            </motion.div>

            {/* Photo Strip (.photo-strip) */}
            <div className="photo-strip">
              {photoStrip.map((p, idx) => (
                <motion.figure
                  key={idx}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.1 + idx * 0.08, ease: EDITORIAL_EASE }}
                  whileTap={{ scale: 0.97 }}
                  className="group cursor-pointer"
                  onClick={() => setActivePhotoModal(p.src)}
                  title={language === 'NE' ? p.captionNe : p.captionEn}
                >
                  <img
                    src={p.src}
                    alt={p.alt}
                    loading="lazy"
                  />
                  <div className="absolute bottom-2 left-2 right-2 z-10 text-[10px] text-white/90 font-medium truncate pointer-events-none drop-shadow">
                    {idx === 0 && (language === 'NE' ? 'रात्रि मेला' : 'Festival')}
                    {idx === 1 && (language === 'NE' ? 'प्रकृति' : 'Outdoor')}
                  </div>
                  <div className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3 h-3" />
                  </div>
                </motion.figure>
              ))}
            </div>

            {/* Strip caption note */}
            <div className="text-[11px] text-[#f6f3f2]/40 text-center tracking-wide">
              {language === 'NE'
                ? 'तस्बिरहरू: वीरगञ्ज, नेपाल • राजाबाबु मेहता'
                : 'Moments captured across Birgunj, Nepal • Rajababu Mehta'}
            </div>

          </Reveal>

          {/* ========================================================
             RIGHT COLUMN: Story + Stats (.stat-row) + Awards (.awards) + Note
             ======================================================== */}
          <div className="space-y-6">
            
            {/* Narrative Editorial Card */}
            <Reveal delay={0.08} className="p-6 sm:p-7 rounded-[22px] bg-[#101216] border border-[rgba(255,240,238,0.08)]">
              <h3 className="text-lg sm:text-xl font-bold text-[#f6f3f2] tracking-tight mb-3 flex items-center gap-2">
                <span className="w-1.5 h-4 rounded-full bg-[#e4342f]" />
                <span>
                  {language === 'NE'
                    ? 'HamroLms का संस्थापक तथा प्राविधिक अन्वेषक'
                    : 'Founder of HamroLms, Web Developer & Tech Explorer'}
                </span>
              </h3>
              
              <p className="text-xs sm:text-sm text-[#f6f3f2]/80 leading-relaxed mb-4">
                {language === 'NE' ? cleanBio1Ne : about.bioParagraph1En}
              </p>

              <p className="text-xs sm:text-sm text-[#f6f3f2]/65 leading-relaxed">
                {language === 'NE' ? cleanBio2Ne : about.bioParagraph2En}
              </p>
            </Reveal>

            {/* Stat Grid (.stat-row) - 6 Verified Cards with CountUp animation */}
            <Reveal delay={0.12} className="stat-row">
              <div className="stat">
                <span className="stat-num text-[#ff8175]">Founder</span>
                <span className="stat-label">HamroLms Founder</span>
              </div>
              <div className="stat">
                <span className="stat-num text-[#ff8175]">
                  <CountUpNumber target={25} suffix="+" />
                </span>
                <span className="stat-label">
                  {language === 'NE' ? 'सम्पन्न वेबसाइट' : 'Websites Built'}
                </span>
              </div>
              <div className="stat">
                <span className="stat-num text-[#ff8175]">
                  <CountUpNumber target={100} suffix="%" />
                </span>
                <span className="stat-label">
                  {language === 'NE' ? 'मोबाइल रेस्पोन्सिभ' : 'Mobile Ready'}
                </span>
              </div>
              <div className="stat">
                <span className="stat-num text-[#ff8175]">
                  <CountUpNumber target={99.9} decimals={1} suffix="%" />
                </span>
                <span className="stat-label">
                  {language === 'NE' ? 'एसईओ तथा स्पिड' : 'SEO & Speed'}
                </span>
              </div>
              <div className="stat">
                <span className="stat-num text-[#ff8175]">#1</span>
                <span className="stat-label">
                  {language === 'NE' ? 'एआई व्याख्याकर्ता' : 'Explainer Space'}
                </span>
              </div>
              <div className="stat">
                <span className="stat-num text-[#ff8175]">
                  <CountUpNumber target={7} suffix="+ Yrs" />
                </span>
                <span className="stat-label">
                  {language === 'NE' ? 'प्रविधि अनुभव' : 'Tech Experience'}
                </span>
              </div>
            </Reveal>

            {/* Editorial Awards List (.awards) */}
            <Reveal delay={0.16} className="awards">
              
              {/* Award / Milestone 1 */}
              <div className="award group">
                <div className="award-year">2024</div>
                <div>
                  <b className="group-hover:text-[#ff8175] transition-colors flex items-center gap-2">
                    <span>Founder — HamroLms</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#e4342f] opacity-80 transition-transform group-hover:translate-x-0.5" />
                  </b>
                  <span>
                    {language === 'NE'
                      ? 'HamroLms को स्थापना तथा सञ्चालन – एआई टुल्स र आधुनिक डिजिटल सेवाहरूको हब।'
                      : 'Founded and launched HamroLms, leading next-gen artificial intelligence tools curation & modern web platforms.'}
                  </span>
                </div>
              </div>

              {/* Award / Milestone 2 */}
              <div className="award group">
                <div className="award-year">2023</div>
                <div>
                  <b className="group-hover:text-[#ff8175] transition-colors">
                    {language === 'NE'
                      ? 'एआई वेब आर्किटेक्चर तथा डिजिटल प्रणाली'
                      : 'AI Web Architecture & Custom Platforms'}
                  </b>
                  <span>
                    {language === 'NE'
                      ? 'व्यवसाय तथा व्यक्तिगत ब्रान्डका लागि तीव्र गतिका आधुनिक वेबसाइट र एआई-आधारित डिजिटल समाधानहरूको विकास।'
                      : 'Architecting bespoke high-performance web systems, SEO-ready portals, and practical AI solutions for brands and businesses.'}
                  </span>
                </div>
              </div>

              {/* Award / Milestone 3 */}
              <div className="award group">
                <div className="award-year">7+ Yrs</div>
                <div>
                  <b className="group-hover:text-[#ff8175] transition-colors">
                    {language === 'NE'
                      ? 'प्रविधि तथा वेब विकास यात्रा'
                      : 'Technology & Web Engineering Journey'}
                  </b>
                  <span>
                    {language === 'NE'
                      ? '७ वर्षभन्दा बढी समयदेखि कम्प्युटर प्रविधि, आधुनिक वेब उपकरण तथा डिजिटल निर्माणमा निरन्तर सक्रिय।'
                      : 'Over 7 years of hands-on experience building modern websites, exploring AI tools, and crafting digital experiences in Birgunj, Nepal.'}
                  </span>
                </div>
              </div>

            </Reveal>

            {/* Philosophy Quote */}
            <Reveal delay={0.2} className="p-5 rounded-[18px] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,240,238,0.08)]">
              <p className="font-serif italic text-base sm:text-lg text-[#f6f3f2]/90 leading-snug">
                "{language === 'NE' ? about.mottoNe : about.mottoEn}"
              </p>
              <div className="mt-2 text-xs text-[#ff8175] font-semibold">
                — Rajababu Mehta (Founder, HamroLms)
              </div>
            </Reveal>

            {/* Disclaimer / Footnote (.who-note) */}
            <p className="who-note">
              {language === 'NE'
                ? '* सबै तथ्यांक र आधिकारिक विवरणहरू सार्वजनिक पोर्टफोलियो तथा HamroLms बाट प्रमाणित।'
                : '* Figures and credentials are verified from public portfolio records and HamroLms.'}
            </p>

          </div>

        </div>

        {/* ========================================================
           FEATURED PLATFORM SHOWCASE CARD (.ac - DR ACADEMY STYLE)
           Showcasing HamroLms (Founder)
           ======================================================== */}
        <Reveal delay={0.1}>
          <div className="ac flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="relative z-10 max-w-2xl">
              <div className="ac-tag flex items-center gap-2">
                <img
                  src="/assets/aistudio/logo_3c930995.png"
                  alt="HamroLms Logo"
                  className="w-4 h-4 rounded-full object-cover shrink-0"
                />
                <span>{language === 'NE' ? 'आधिकारिक प्लेटफर्म • संस्थापक' : 'Featured Platform • Founder'}</span>
              </div>

              <h3 className="ac-h">
                HamroLms — <span className="font-serif italic font-normal text-[#e4342f]">
                  {language === 'NE' ? 'आधुनिक एआई हब' : 'Next-Gen AI Platform'}
                </span>
              </h3>

              <p className="ac-p">
                {language === 'NE'
                  ? 'राजाबाबु मेहताद्वारा स्थापित तथा सञ्चालित HamroLms – आधुनिक आर्टिफिसियल इन्टेलिजेन्स, उपयोगी डिजिटल टुल्स तथा रचनात्मक वेबसाइट समाधानहरूको अग्रणी अनलाइन केन्द्र।'
                  : 'Founded and led by Rajababu Mehta, HamroLms is an interactive platform curating the most powerful artificial intelligence tools, web solutions, and digital resources for creators, businesses, and learners.'}
              </p>

              <div className="ac-meta">
                <span className="ac-chip">Founder: Rajababu Mehta</span>
                <span className="ac-chip">Platform: HamroLms</span>
                <span className="ac-chip">Status: Live & Verified</span>
                <span className="ac-chip">Birgunj, Nepal</span>
              </div>

              <motion.a
                href="https://hamrolms.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="ac-btn btn-sheen group"
              >
                <span>{language === 'NE' ? 'HamroLms खोल्नुहोस्' : 'Visit HamroLms'}</span>
                <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.a>
            </div>

            {/* HamroLms Emblem Crest */}
            <motion.div
              whileHover={{ scale: 1.06, rotate: 3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="relative z-10 shrink-0 self-center md:self-auto hidden sm:flex flex-col items-center justify-center p-3"
            >
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-[#e4342f]/50 via-white/10 to-transparent border border-white/20 shadow-[0_12px_36px_-8px_rgba(228,52,47,0.45)]">
                <img
                  src="/assets/aistudio/logo_3c930995.png"
                  alt="HamroLms Logo"
                  className="w-full h-full rounded-full object-cover bg-black"
                />
              </div>
              <span className="mt-2 text-[10.5px] font-bold tracking-widest uppercase text-[#f6f3f2]/40">
                HamroLms
              </span>
            </motion.div>
          </div>
        </Reveal>

      </div>

      {/* Animated Lightbox / Zoom Modal for full photo viewing */}
      <AnimatePresence>
        {activePhotoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActivePhotoModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative max-w-4xl max-h-[90vh] bg-[#101216] border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setActivePhotoModal(null)}
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-[#e4342f] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </motion.button>
              <img
                src={activePhotoModal}
                alt="Rajababu Mehta"
                className="max-h-[85vh] w-auto max-w-full object-contain mx-auto block"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

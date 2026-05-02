'use client';

import { useRef } from 'react';
import Link from 'next/link';
import {
  Package, CreditCard, BarChart3, Car, Store, ShieldCheck,
  ArrowRight, CheckCircle2, ChevronRight
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ReactLenis } from 'lenis/react';

gsap.registerPlugin(ScrollTrigger);

/* ── Components ─────────────────────────────────────────────────────── */

function Noise() {
  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none opacity-[0.035] mix-blend-overlay">
      <svg className="w-full h-full">
        <filter id="noiseFilter">
          <feTurbulence 
            type="fractalNoise" 
            baseFrequency="0.65" 
            numOctaves="3" 
            stitchTiles="stitch" 
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>
    </div>
  );
}

/* ── Data ──────────────────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: Package,
    title: 'Идоракунии Анбор',
    desc: 'Миқдори мол, рамзи штрих ва таъминкунандагонро дар вақти воқеӣ пайгирӣ кунед. Ҳама тағйирот фаврӣ ба системаи асосӣ сабт мешавад.',
    tag: '01',
  },
  {
    icon: CreditCard,
    title: 'Фурӯш ва Қарзҳо',
    desc: 'Барои ҳар хариди мизоҷ чек тайёр кунед. Қарзҳои ошкор ва пинҳонро назорат намуда, пардохтҳоро сабт кунед.',
    tag: '02',
  },
  {
    icon: BarChart3,
    title: 'Таҳлил ва Ҳисобот',
    desc: 'Фурӯши рӯзонаро бинед, маҳсулоти пурфурӯштаринро пайдо кунед ва гузориши молиявиро ба осонӣ тайёр намоед.',
    tag: '03',
  },
  {
    icon: Car,
    title: 'Маводи Мошинӣ',
    desc: 'Ба ҷустуҷӯи қисм бо рамзи мошин ё истеҳсолкунанда имконият диҳед. Базаи маҳсулоти мошинии тахассусӣ.',
    tag: '04',
  },
  {
    icon: Store,
    title: 'Чандин Мағоза',
    desc: 'Чандин нуқтаи фурӯшро аз як ҷо идора кунед. Ҳар мағозаи шумо маълумоти мустақил ва дастраси ҷудогона дорад.',
    tag: '05',
  },
  {
    icon: ShieldCheck,
    title: 'Амният ва Аудит',
    desc: 'Сатҳи дастрасии корбарон ва сабти комили транзаксияҳо. Ягон маълумот бе иҷозат нест карда намешавад.',
    tag: '06',
  },
];

const PROOF_STATS = [
  { value: '2 400+', label: 'Транзаксия дар рӯз' },
  { value: '150+', label: 'Мағозаи фаъол' },
  { value: '99.9%', label: 'Кори бетанаффус' },
  { value: '4.9 / 5', label: 'Баҳои мизоҷон' },
];

/* ── Component ─────────────────────────────────────────────────────── */

export function LandingPageClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroIconRef = useRef<HTMLImageElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 1.2 } });

    // Hero Icon Parallax & Spin
    gsap.to(heroIconRef.current, {
      y: 150,
      rotation: 20,
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5,
      }
    });

    // Entrance
    tl.from('.nav-item', { y: -20, opacity: 0, stagger: 0.1, duration: 0.8 }, 0.2)
      .from('.hero-badge', { scale: 0.8, opacity: 0, duration: 1 }, 0.5)
      .from('.hero-title span', { y: 100, opacity: 0, stagger: 0.2, skewY: 7 }, 0.7)
      .from('.hero-sub', { y: 30, opacity: 0 }, 1.2)
      .from('.hero-cta', { scale: 0.9, opacity: 0, stagger: 0.15 }, 1.4)
      .from('.hero-dashboard', { y: 100, opacity: 0, rotateX: -15, transformPerspective: 1000 }, 1.6);
    
    // Feature card batch reveals
    ScrollTrigger.batch('.feature-card', {
      onEnter: (batch) => gsap.to(batch, { 
        opacity: 1, 
        y: 0, 
        stagger: 0.15, 
        duration: 0.8, 
        ease: 'power3.out',
        overwrite: true 
      }),
      start: 'top 85%'
    });
  }, { scope: containerRef });

  return (
    <ReactLenis root>
      <div ref={containerRef} className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-500/30 selection:text-amber-200 antialiased overflow-x-hidden font-inter">
        <Noise />

        {/* ── Navbar ── */}
        <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
          <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3 nav-item">
              <div className="relative w-8 h-8 group">
                <div className="absolute inset-0 bg-amber-500/20 rounded-lg blur-md group-hover:bg-amber-500/40 transition-all duration-500" />
                <img 
                  src="/AvorX-icon.png" 
                  alt="AvorX Logo" 
                  className="relative w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                />
              </div>
              <span className="font-space font-bold text-base tracking-tight text-white uppercase">AvorX CRM</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              <a href="#features" className="hover:text-slate-100 transition-colors nav-item">Хусусиятҳо</a>
              <a href="#how" className="hover:text-slate-100 transition-colors nav-item">Чӣ тавр кор мекунад</a>
              <a href="#pricing" className="hover:text-slate-100 transition-colors nav-item">Нарх</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-100 transition-colors hidden md:block nav-item">
                Воридшавӣ
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-black uppercase tracking-wider hover:bg-amber-400 transition-colors nav-item"
              >
                Оғоз кардан
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </nav>
        </header>

        <main>
          {/* ── Hero ── */}
          <section id="hero" className="relative pt-36 pb-20 px-6 overflow-hidden min-h-[90vh] flex items-center">
            {/* Background elements */}
            <div className="absolute inset-0 pointer-events-none">
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                  backgroundSize: '48px 48px',
                }}
              />
              {/* Massive Parallax Icon */}
              <img 
                ref={heroIconRef}
                src="/AvorX-icon.png"
                alt=""
                className="absolute -right-20 top-20 w-[600px] h-[600px] opacity-[0.07] filter blur-xl select-none"
              />
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
            </div>

            <div className="relative max-w-5xl mx-auto text-center">
              <div className="flex flex-col items-center">
                {/* Badge */}
                <div className="hero-badge inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 mb-8 backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span className="text-[10px] font-black text-amber-400 tracking-[0.2em] uppercase">
                    Precision Industrial Edition 2026
                  </span>
                </div>

                {/* Headline */}
                <h1 className="hero-title text-6xl md:text-8xl lg:text-9xl font-space font-black tracking-tighter leading-[0.85] text-white mb-8 overflow-hidden">
                  <span className="block italic text-amber-500">AvorX</span>
                  <span className="block uppercase">CRM</span>
                </h1>

                {/* Sub */}
                <p className="hero-sub text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed mb-12 font-medium">
                  Системаи рақамии CRM барои мағозаҳои қисмҳои эҳтиётии мошинӣ.
                  Анбор, фурӯш ва ҳисоботро дар як ҷой идора кунед — бе коғаз, бе хато.
                </p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-4 mb-16">
                  <Link
                    href="/register"
                    className="hero-cta group inline-flex items-center justify-center gap-2 px-10 py-4 rounded-xl bg-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider hover:bg-amber-400 active:scale-95 transition-all shadow-[0_20px_40px_-10px_rgba(245,158,11,0.3)]"
                  >
                    Бепул оғоз кунед
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    href="/login"
                    className="hero-cta inline-flex items-center justify-center gap-2 px-10 py-4 rounded-xl border border-white/10 bg-white/5 text-slate-300 font-bold text-sm uppercase tracking-wider hover:bg-white/10 hover:border-white/20 active:scale-95 transition-all backdrop-blur-md"
                  >
                    Намоишро дидан
                  </Link>
                </div>
              </div>

              {/* Dashboard screenshot */}
              <div className="hero-dashboard relative mt-8 perspective-1000">
                <div className="relative rounded-2xl border border-white/10 overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)]">
                  <div className="h-10 bg-slate-900/80 backdrop-blur-md border-b border-white/5 flex items-center px-5 gap-2">
                    {['#ef4444','#fbbf24','#22c55e'].map(c => (
                      <div key={c} className="w-3 h-3 rounded-full" style={{ backgroundColor: c, opacity: 0.6 }} />
                    ))}
                    <div className="ml-4 h-4 w-32 bg-white/5 rounded-full" />
                  </div>
                  <img
                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=85&w=1400"
                    alt="AvorX CRM dashboard"
                    className="w-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
                    style={{ height: 'clamp(300px, 45vw, 600px)' }}
                  />
                  {/* Subtle inner glow */}
                  <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.4)] pointer-events-none" />
                </div>
              </div>
            </div>
          </section>

          {/* ── Stats ── */}
          <section id="metrics" className="border-y border-white/5 bg-slate-900/40 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-500/5 to-transparent opacity-20" />
            <div className="max-w-5xl mx-auto px-6 py-16 relative">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-0 md:divide-x divide-white/10">
                {PROOF_STATS.map((s, i) => (
                  <div key={i} className="text-center md:px-8">
                    <div className="text-4xl md:text-5xl font-space font-black text-white mb-2 tracking-tighter">{s.value}</div>
                    <div className="text-[10px] text-amber-500/60 font-black uppercase tracking-[0.2em]">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── Features Grid ── */}
          <section id="features" className="py-32 px-6 relative">
            <div className="max-w-6xl mx-auto">
              <div className="mb-20 max-w-xl">
                <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-4">Core Capabilities</p>
                <h2 className="text-5xl md:text-6xl font-space font-black tracking-tighter text-white leading-[0.9] mb-6 uppercase">
                  Ҳама чизе, ки барои
                  <br />
                  <span className="text-slate-500 italic">мағозаи муосир</span> лозим аст
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {FEATURES.map(({ icon: Icon, title, desc, tag }) => (
                  <div
                    key={tag}
                    className="feature-card opacity-0 translate-y-12 group relative p-8 rounded-2xl border border-white/5 bg-slate-900/40 hover:border-amber-500/30 hover:bg-slate-900/60 transition-all duration-500"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                    <div className="flex items-start justify-between mb-8 relative">
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                        <Icon className="w-6 h-6 text-amber-500" />
                      </div>
                      <span className="font-space font-black text-slate-800 text-4xl group-hover:text-amber-500/20 transition-colors">{tag}</span>
                    </div>
                    <h3 className="font-space font-bold text-white mb-3 text-lg relative">{title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed relative group-hover:text-slate-400 transition-colors">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── How It Works ── */}
          <section id="how" className="py-32 px-6 bg-slate-900/20 relative">
            <div className="max-w-6xl mx-auto">
              <div className="mb-24 max-w-xl">
                <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-4">Operations</p>
                <h2 className="text-5xl md:text-6xl font-space font-black tracking-tighter text-white leading-[0.9] mb-6 uppercase">
                  Оғоз кунед дар
                  <br />
                  <span className="text-slate-500">камтар аз як соат</span>
                </h2>
              </div>

              {/* Step 1 */}
              <div className="grid md:grid-cols-2 gap-20 items-center mb-40 relative">
                <div className="space-y-8 order-2 md:order-1">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border border-amber-500/20 bg-amber-500/10 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                    <span className="font-space font-black text-amber-500 text-2xl">01</span>
                  </div>
                  <h3 className="text-4xl md:text-5xl font-space font-black tracking-tight text-white leading-[1.1] uppercase">
                    Системаро дар чанд дақиқа насб кунед
                  </h3>
                  <p className="text-lg text-slate-400 leading-relaxed font-medium">
                    AvorX CRM тавассути браузер кор мекунад — насб кардан лозим нест.
                    Вориди шавед, мағозаи худро созед ва дарҳол маҳсулот илова кунед.
                  </p>
                  <ul className="space-y-4">
                    {['Ворид кардани маҳсулот бо штрих-код', 'Иловаи корбарон бо сатҳи дастрасӣ', 'Сабти аввалин фурӯш'].map(item => (
                      <li key={item} className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500">
                        <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                          <CheckCircle2 className="w-3 h-3 text-amber-500" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="order-1 md:order-2 group relative">
                  <div className="absolute -inset-4 bg-amber-500/5 rounded-[2rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                    <img
                      src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=85&w=900"
                      alt="Industrial Workspace"
                      className="w-full object-cover aspect-[4/3] group-hover:scale-105 transition-transform duration-1000 grayscale-[0.5] hover:grayscale-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/40 via-transparent to-transparent" />
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="grid md:grid-cols-2 gap-20 items-center">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-amber-500/5 rounded-[2rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                    <img
                      src="https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&q=85&w=900"
                      alt="Data Management"
                      className="w-full object-cover aspect-[4/3] group-hover:scale-105 transition-transform duration-1000 grayscale-[0.5] hover:grayscale-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tl from-slate-950/40 via-transparent to-transparent" />
                  </div>
                </div>
                <div className="space-y-8">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border border-amber-500/20 bg-amber-500/10 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                    <span className="font-space font-black text-amber-500 text-2xl">02</span>
                  </div>
                  <h3 className="text-4xl md:text-5xl font-space font-black tracking-tight text-white leading-[1.1] uppercase">
                    Маълумот ҳамеша дар даст аст
                  </h3>
                  <p className="text-lg text-slate-400 leading-relaxed font-medium">
                    Системаи мо ба принсипи бетағйирии маълумотт асос ёфтааст — ягон транзаксия нест намешавад.
                    Ҳама хариду фурӯшҳо ба рӯйхоти аудит ворид мешаванд.
                  </p>
                  <ul className="space-y-4">
                    {['Ҳисоботи рӯзона ва моҳона', 'Пайгирии қарзи мизоҷон', 'Журнали ҳамаи амалиётҳо'].map(item => (
                      <li key={item} className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500">
                        <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                          <CheckCircle2 className="w-3 h-3 text-amber-500" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* ── CTA Banner ── */}
          <section id="pricing" className="py-40 px-6 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/10 rounded-full blur-[160px] pointer-events-none" />
            <div className="max-w-4xl mx-auto relative">
              <div className="relative rounded-[3rem] border border-amber-500/20 bg-slate-900/50 p-16 md:p-24 text-center overflow-hidden backdrop-blur-xl shadow-2xl">
                <div className="absolute inset-0 opacity-10" style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                  backgroundSize: '32px 32px',
                }} />
                <div className="relative">
                  <p className="text-[10px] font-black text-amber-400 uppercase tracking-[0.4em] mb-6">Scale Your Business</p>
                  <h2 className="text-5xl md:text-7xl font-space font-black tracking-tighter text-white mb-8 leading-[0.9] uppercase">
                    Мағозаи худро
                    <br /><span className="text-amber-500 italic">рақамӣ кунед</span>
                  </h2>
                  <p className="text-lg text-slate-400 max-w-lg mx-auto mb-12 leading-relaxed font-medium">
                    14 рӯзи ройгон бо ҳамаи хусусиятҳо. Корти бонкӣ лозим нест.
                    Агар хуш наояд — ҳеч чизе намепардозед.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                      href="/register"
                      className="inline-flex items-center justify-center gap-2 px-12 py-5 rounded-xl bg-amber-500 text-slate-950 font-black text-sm uppercase tracking-widest hover:bg-amber-400 active:scale-95 transition-all shadow-[0_20px_40px_-10px_rgba(245,158,11,0.4)]"
                    >
                      14 рӯз ройгон санҷед
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center gap-2 px-12 py-5 rounded-xl border border-white/10 bg-white/5 text-slate-300 font-bold text-sm uppercase tracking-widest hover:bg-white/10 active:scale-95 transition-all backdrop-blur-md"
                    >
                      Воридшавӣ
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* ── Footer ── */}
        <footer className="border-t border-white/5 bg-slate-950 py-20 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 relative">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
              <div className="col-span-1 lg:col-span-2 space-y-8">
                <div className="flex items-center gap-3">
                  <img src="/AvorX-icon.png" alt="" className="w-8 h-8 object-contain" />
                  <span className="font-space font-black text-xl text-white tracking-tight uppercase">AvorX CRM</span>
                </div>
                <p className="text-sm text-slate-500 max-w-sm leading-relaxed font-medium">
                  Enterprise-grade CRM барои идоракунии мағозаҳои қисмҳои эҳтиётии мошинӣ. 
                  Системаи рақамии шумо барои ояндаи саноат.
                </p>
              </div>
              <div>
                <h4 className="font-space font-black text-white text-[10px] uppercase tracking-[0.2em] mb-8">Маҳсулот</h4>
                <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-slate-500">
                  {['Хусусиятҳо', 'Нарх', 'Намоиш', 'Роҳнамо'].map(t => (
                    <li key={t}><a href="#" className="hover:text-amber-500 transition-colors">{t}</a></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-space font-black text-white text-[10px] uppercase tracking-[0.2em] mb-8">Ширкат</h4>
                <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-slate-500">
                  {['Дар бораи мо', 'Махфият', 'Шартҳо', 'Тамос'].map(t => (
                    <li key={t}><a href="#" className="hover:text-amber-500 transition-colors">{t}</a></li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">
              <p>© {new Date().getFullYear()} AvorX CRM. Ҳамаи ҳуқуқҳо маҳфуз аст.</p>
              <div className="flex gap-8">
                <a href="#" className="hover:text-amber-500 transition-colors">Twitter</a>
                <a href="#" className="hover:text-amber-500 transition-colors">Telegram</a>
                <a href="#" className="hover:text-amber-500 transition-colors">LinkedIn</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ReactLenis>
  );
}

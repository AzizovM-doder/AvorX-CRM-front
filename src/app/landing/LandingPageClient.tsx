'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import {
  Package, CreditCard, BarChart3, Car, Store, ShieldCheck,
  ArrowRight, CheckCircle2, ChevronRight
} from 'lucide-react';

/* ── Animation helpers ─────────────────────────────────────────────── */
const EASE_OUT = [0.215, 0.61, 0.355, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

function Reveal({ children, className, delay = 0 }: {
  children: React.ReactNode; className?: string; delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT, delay } } }}
    >
      {children}
    </motion.div>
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
    title: 'Амнияти Баланд',
    desc: 'Сатҳи дастрасии корбарон: мудир, фурӯшанда, мутахассис. Ҳама амалиётҳо бо санаи дақиқ сабт мешаванд.',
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
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-500/30 selection:text-amber-200 antialiased overflow-x-hidden">

      {/* ── Navbar ── */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
        <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center">
              <span className="text-slate-950 font-black text-xs">AX</span>
            </div>
            <span className="font-bold text-sm tracking-tight text-slate-100">AvorX CRM</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-slate-100 transition-colors">Хусусиятҳо</a>
            <a href="#how" className="hover:text-slate-100 transition-colors">Чӣ тавр кор мекунад</a>
            <a href="#pricing" className="hover:text-slate-100 transition-colors">Нарх</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-slate-400 hover:text-slate-100 transition-colors hidden md:block">
              Воридшавӣ
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors"
            >
              Бепул оғоз кунед
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="relative pt-36 pb-20 px-6 overflow-hidden">
          {/* Subtle grid bg */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.15) 1px, transparent 0)',
              backgroundSize: '40px 40px',
            }}
          />
          {/* Glow blob */}
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative max-w-5xl mx-auto text-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="flex flex-col items-center"
            >
              {/* Badge */}
              <motion.div variants={fadeUp}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 mb-8"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-xs font-semibold text-amber-400 tracking-wider uppercase">
                  Системаи нави CRM барои соли 2025
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                variants={fadeUp}
                className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.9] text-white mb-6"
              >
                Идоракунии пурраи
                <br />
                <span className="text-amber-500">қисмҳои эҳтиётӣ</span>
              </motion.h1>

              {/* Sub */}
              <motion.p
                variants={fadeUp}
                className="text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed mb-10"
              >
                Системаи рақамии CRM барои мағозаҳои эҳтиётии мошинӣ.
                Анбор, фурӯш ва ҳисоботро дар як ҷой идора кунед — бе коғаз, бе хато.
              </motion.p>

              {/* CTAs */}
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 active:scale-95 transition-all"
                >
                  Ройгон санҷидан
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-white/10 text-slate-300 font-medium text-sm hover:bg-white/5 hover:border-white/20 active:scale-95 transition-all"
                >
                  Намоишро дидан
                </Link>
              </motion.div>

              {/* Trust line */}
              <motion.div
                variants={fadeUp}
                className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8 text-xs text-slate-500"
              >
                {['Бидуни корти бонкӣ', 'Насб рӯзи аввал', 'Дастгирии 24/7'].map(t => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-500/70" />
                    {t}
                  </span>
                ))}
              </motion.div>
            </motion.div>

            {/* Dashboard screenshot */}
            <Reveal className="mt-16" delay={0.2}>
              <div className="relative rounded-2xl border border-white/8 overflow-hidden shadow-2xl shadow-black/60">
                <div className="h-8 bg-slate-900 border-b border-white/5 flex items-center px-4 gap-1.5">
                  {['#ef4444','#fbbf24','#22c55e'].map(c => (
                    <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c, opacity: 0.7 }} />
                  ))}
                </div>
                <img
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=85&w=1400"
                  alt="AvorX CRM dashboard"
                  className="w-full object-cover"
                  style={{ height: 'clamp(260px, 40vw, 520px)' }}
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Stats ── */}
        <section className="border-y border-white/5 bg-slate-900/40">
          <div className="max-w-5xl mx-auto px-6 py-14">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x divide-white/5">
              {PROOF_STATS.map((s, i) => (
                <Reveal key={i} className="text-center md:px-8" delay={i * 0.08}>
                  <div className="text-3xl md:text-4xl font-black text-white mb-1">{s.value}</div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">{s.label}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features Grid ── */}
        <section id="features" className="py-28 px-6">
          <div className="max-w-6xl mx-auto">
            <Reveal className="mb-16 max-w-xl">
              <p className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-4">Хусусиятҳо</p>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white leading-tight">
                Ҳама чизе, ки барои
                <br />
                <span className="text-slate-400">мағозаи муосир лозим аст</span>
              </h2>
            </Reveal>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={stagger}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {FEATURES.map(({ icon: Icon, title, desc, tag }) => (
                <motion.div
                  key={tag}
                  variants={fadeUp}
                  className="group relative p-6 rounded-2xl border border-white/5 bg-slate-900/60 hover:border-amber-500/20 hover:bg-slate-900 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/15 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-amber-500" />
                    </div>
                    <span className="text-xs font-black text-slate-700 group-hover:text-slate-600 transition-colors">{tag}</span>
                  </div>
                  <h3 className="font-bold text-white mb-2 text-[15px]">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section id="how" className="py-28 px-6 bg-slate-900/30">
          <div className="max-w-6xl mx-auto">
            <Reveal className="mb-20 max-w-xl">
              <p className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-4">Чӣ тавр кор мекунад</p>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white leading-tight">
                Оғоз кунед дар
                <br />
                <span className="text-slate-400">камтар аз як соат</span>
              </h2>
            </Reveal>

            {/* Row 1: Text Left, Image Right */}
            <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center mb-24">
              <Reveal>
                <div className="space-y-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border border-amber-500/20 bg-amber-500/10">
                    <span className="font-black text-amber-500 text-lg">1</span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black tracking-tight text-white leading-snug">
                    Системаро дар чанд дақиқа насб кунед
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    AvorX CRM тавассути браузер кор мекунад — насб кардан лозим нест.
                    Вориди шавед, мағозаи худро созед ва дарҳол маҳсулот илова кунед.
                    Интерфейси осон ба шумо кӯмак мекунад, ки дар рӯзи аввал муштариёнро хизматрасонӣ кунед.
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    {['Ворид кардани маҳсулот бо штрих-код', 'Иловаи корбарон бо сатҳи дастрасӣ', 'Сабти аввалин фурӯш'].map(item => (
                      <li key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="relative rounded-2xl overflow-hidden border border-white/8 shadow-2xl shadow-black/50">
                  <img
                    src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=85&w=900"
                    alt="Складе бо қисмҳои мошинӣ"
                    className="w-full object-cover aspect-[4/3]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/60 to-transparent" />
                </div>
              </Reveal>
            </div>

            {/* Row 2: Image Left, Text Right */}
            <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
              <Reveal delay={0.1} className="order-2 md:order-1">
                <div className="relative rounded-2xl overflow-hidden border border-white/8 shadow-2xl shadow-black/50">
                  <img
                    src="https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&q=85&w=900"
                    alt="Идоракунии фурӯш ва қарзҳо"
                    className="w-full object-cover aspect-[4/3]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tl from-slate-950/60 to-transparent" />
                </div>
              </Reveal>
              <Reveal delay={0.05} className="order-1 md:order-2">
                <div className="space-y-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border border-amber-500/20 bg-amber-500/10">
                    <span className="font-black text-amber-500 text-lg">2</span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black tracking-tight text-white leading-snug">
                    Маълумот ҳамеша дар даст аст
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    Системаи ما ба принсипи бетағйирии маълумот асос ёфтааст — ягон транзаксия нест намешавад.
                    Ҳама хариду фурӯшҳо ба рӯйхоти аудит ворид мешаванд. Шумо ҳамеша медонед, ки кӣ, кай ва чӣ фурӯхт.
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    {['Ҳисоботи рӯзона ва моҳона', 'Пайгирии қарзи мизоҷон', 'Журнали ҳамаи амалиётҳо'].map(item => (
                      <li key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── CTA Banner ── */}
        <section id="pricing" className="py-28 px-6">
          <div className="max-w-4xl mx-auto">
            <Reveal>
              <div className="relative rounded-3xl border border-amber-500/15 bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 p-12 md:p-16 text-center overflow-hidden">
                <div className="absolute inset-0 opacity-30" style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(251,191,36,0.1) 1px, transparent 0)',
                  backgroundSize: '32px 32px',
                }} />
                <div className="relative">
                  <p className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-4">Имрӯз оғоз кунед</p>
                  <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white mb-5 leading-tight">
                    Мағозаи худро
                    <br />рақамӣ кунед
                  </h2>
                  <p className="text-slate-400 max-w-lg mx-auto mb-10 leading-relaxed">
                    14 рӯзи ройгон бо ҳамаи хусусиятҳо. Корти бонкӣ лозим нест.
                    Агар хуш наояд — ҳеч чизе намепардозед.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      href="/register"
                      className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 active:scale-95 transition-all"
                    >
                      14 рӯз ройгон санҷед
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/10 text-slate-300 font-medium hover:bg-white/5 active:scale-95 transition-all"
                    >
                      Аллакай бо ман аст → Воридшавӣ
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 bg-slate-950">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-amber-500 flex items-center justify-center">
                  <span className="text-slate-950 font-black text-[10px]">AX</span>
                </div>
                <span className="font-bold text-sm text-slate-300">AvorX CRM</span>
              </div>
              <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
                Системаи CRM барои идоракунии мағозаҳои қисмҳои эҳтиётии мошинӣ.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3 text-xs text-slate-500">
              {[
                { label: 'Хусусиятҳо', href: '#features' },
                { label: 'Чӣ тавр кор мекунад', href: '#how' },
                { label: 'Нарх', href: '#pricing' },
                { label: 'Воридшавӣ', href: '/login' },
                { label: 'Бақайдгирӣ', href: '/register' },
              ].map(link => (
                <a key={link.href} href={link.href}
                  className="hover:text-slate-300 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-700">
            <p>© {new Date().getFullYear()} AvorX CRM. Ҳамаи ҳуқуқҳо маҳфуз аст.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-slate-500 transition-colors">Сиёсати махфият</a>
              <a href="#" className="hover:text-slate-500 transition-colors">Шартҳои истифода</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const FEATURE_CARDS = [
  {
    title: 'Point of Sale',
    subtitle: 'Lightning-fast checkout',
    description: 'Process sales, returns, and debt payments with idempotent transaction guarantees.',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800',
    tag: '01',
  },
  {
    title: 'Smart Inventory',
    subtitle: 'Total stock control',
    description: 'Multi-store inventory sync with real-time low-stock alerts and AI reorder suggestions.',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800',
    tag: '02',
  },
  {
    title: 'Deep Analytics',
    subtitle: 'AI-powered insights',
    description: 'Revenue trends, seller performance, top products — all synthesized by machine intelligence.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
    tag: '03',
  },
  {
    title: 'Customer CRM',
    subtitle: 'Debt & loyalty engine',
    description: 'Track customer balances, purchase history, and debt repayments with soft-delete data integrity.',
    image: 'https://images.unsplash.com/photo-1552581234-26160f608093?auto=format&fit=crop&q=80&w=800',
    tag: '04',
  },
  {
    title: 'Procurement',
    subtitle: 'Supply chain clarity',
    description: 'Idempotent purchase orders with AI-generated draft suggestions from supplier data.',
    image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=800',
    tag: '05',
  },
];

export function HorizontalScrollSection() {
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const pinWrapper = pinWrapperRef.current;
    const track = trackRef.current;
    if (!pinWrapper || !track) return;

    // Calculate total scroll distance = total width of cards - viewport width
    const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

    // The horizontal tween — MUST use ease: "none"
    const horizontalTween = gsap.to(track, {
      x: getScrollAmount,
      ease: 'none', // ← Required for containerAnimation to stay in sync
      scrollTrigger: {
        trigger: pinWrapper,
        start: 'top top',
        end: () => `+=${track.scrollWidth - window.innerWidth + 300}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        refreshPriority: 0, // lowest — runs after image reveals above it
      },
    });

    // Animate each card's content as it comes into view (containerAnimation pattern)
    const cards = track.querySelectorAll('.feature-card');
    cards.forEach((card) => {
      const inner = card.querySelector('.card-inner');
      const img = card.querySelector('.card-img');
      const tag = card.querySelector('.card-tag');

      gsap.from(inner, {
        y: 40,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: {
          containerAnimation: horizontalTween,
          trigger: card,
          start: 'left 80%',
          toggleActions: 'play none none reset',
        },
      });

      // Subtle card image parallax
      gsap.to(img, {
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          containerAnimation: horizontalTween,
          trigger: card,
          start: 'left right',
          end: 'right left',
          scrub: 1,
        },
      });
    });

  }, { scope: pinWrapperRef });

  return (
    <section className="bg-background">
      {/* Section header (above the pin) */}
      <div className="py-24 px-6 md:px-16 max-w-7xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/20 bg-amber-500/5 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Feature Suite</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end gap-6 justify-between">
          <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter uppercase leading-none">
            Everything <br />
            <span className="text-amber-500">in one system.</span>
          </h2>
          <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
            Scroll sideways to explore the full feature set. Each module is designed to work independently 
            and together as one industrial-grade platform.
          </p>
        </div>
        {/* Horizontal scroll hint */}
        <div className="flex items-center gap-4 mt-10">
          <div className="flex gap-1">
            {FEATURE_CARDS.map((_, i) => (
              <div key={i} className="w-8 h-0.5 bg-amber-500/20 rounded-full first:bg-amber-500 first:w-16" />
            ))}
          </div>
          <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">
            Swipe to explore →
          </span>
        </div>
      </div>

      {/* The pinned viewport wrapper */}
      <div ref={pinWrapperRef} className="relative w-full overflow-hidden h-screen flex items-center">
        {/* Horizontal track */}
        <div
          ref={trackRef}
          className="flex gap-6 px-6 md:px-16 will-change-transform"
          style={{ width: 'max-content' }}
        >
          {FEATURE_CARDS.map((card, i) => (
            <div
              key={i}
              className="feature-card w-[80vw] md:w-[40vw] lg:w-[36vw] xl:w-[30vw] flex-shrink-0"
            >
              <div className="card-inner h-full rounded-3xl border border-white/5 bg-card overflow-hidden flex flex-col group hover:border-amber-500/20 transition-colors duration-500">
                {/* Image */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    className="card-img w-full h-full object-cover transition-opacity duration-500"
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card/80" />
                  {/* Tag */}
                  <div className="card-tag absolute top-4 right-4 w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 backdrop-blur-md flex items-center justify-center">
                    <span className="text-xs font-black text-amber-500">{card.tag}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="mb-2">
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.35em]">
                      {card.subtitle}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tight mb-3 group-hover:text-amber-500 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                    {card.description}
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-amber-500">
                    <span className="text-xs font-black uppercase tracking-widest">Learn more</span>
                    <div className="w-4 h-px bg-amber-500 group-hover:w-8 transition-all duration-300" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

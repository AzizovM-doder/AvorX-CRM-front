'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const DASHBOARD_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1400',
    label: 'POS Dashboard',
    tag: 'Real-Time Sales',
  },
  {
    src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1400',
    label: 'Inventory Control',
    tag: 'Multi-Store Sync',
  },
  {
    src: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&q=80&w=1400',
    label: 'Analytics Engine',
    tag: 'AI-Powered Insights',
  },
];

export function ImageRevealSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const reveals = sectionRef.current?.querySelectorAll('.reveal-item');
    if (!reveals) return;

    reveals.forEach((item, i) => {
      const img = item.querySelector('.reveal-img');
      const mask = item.querySelector('.reveal-mask');
      const label = item.querySelector('.reveal-label');

      // Initial state: mask covers image (clip-path from bottom)
      gsap.set(mask, { scaleY: 1, transformOrigin: 'top center' });
      gsap.set(img, { scale: 1.15 }); // slight zoom to pan out on reveal
      gsap.set(label, { opacity: 0, y: 30 });

      // Reveal timeline — triggered per item, no scrub (toggleActions)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: 'top 80%',
          end: 'bottom 20%',
          toggleActions: 'play none none reset',
          refreshPriority: 5 - i, // top-to-bottom order
        },
      });

      tl
        .to(mask, {
          scaleY: 0,
          duration: 1.2,
          ease: 'power4.inOut',
        })
        .to(img, {
          scale: 1,
          duration: 1.4,
          ease: 'power3.out',
        }, '<0.1')
        // Subtle parallax as user continues scrolling
        .to(label, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
        }, '<0.3');

      // Ongoing parallax effect inside the container
      gsap.to(img, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: item,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="relative bg-background py-32 px-6 md:px-16">
      {/* Section header */}
      <div className="max-w-7xl mx-auto mb-24">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/20 bg-amber-500/5 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Platform Preview</span>
        </div>
        <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter uppercase leading-none">
          Built for <br />
          <span className="text-amber-500">Operators.</span>
        </h2>
      </div>

      {/* Images */}
      <div className="max-w-7xl mx-auto space-y-32">
        {DASHBOARD_IMAGES.map((image, i) => (
          <div
            key={i}
            className={`reveal-item flex flex-col ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-12 items-center`}
          >
            {/* Image container with mask + parallax */}
            <div className="relative w-full md:w-3/5 aspect-[16/10] overflow-hidden rounded-3xl border border-white/5 bg-muted">
              {/* Reveal mask (slides away from top → bottom) */}
              <div
                className="reveal-mask absolute inset-0 z-10 bg-amber-500/20 origin-top"
                style={{
                  background: 'linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background)) 100%)',
                }}
              />
              <img
                className="reveal-img absolute inset-0 w-full h-full object-cover"
                src={image.src}
                alt={image.label}
                loading="lazy"
              />
              {/* Amber grid overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(to right, rgba(0,0,0,0.4) 0%, transparent 40%)',
                }}
              />
            </div>

            {/* Text */}
            <div className="reveal-label w-full md:w-2/5 space-y-6">
              <div className="inline-block px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.35em]">
                  {image.tag}
                </span>
              </div>
              <h3 className="text-3xl md:text-5xl font-black text-foreground tracking-tighter uppercase leading-none">
                {image.label}
              </h3>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Real-time data processing with industrial-grade reliability. Monitor every transaction, 
                every stock movement, every customer interaction — from a single control center.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <div className="flex gap-1.5">
                  {[1, 2, 3].map((dot) => (
                    <div
                      key={dot}
                      className={`h-1 rounded-full transition-all ${dot === 1 ? 'w-8 bg-amber-500' : 'w-2 bg-amber-500/30'}`}
                    />
                  ))}
                </div>
                <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">
                  0{i + 1} / 0{DASHBOARD_IMAGES.length}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

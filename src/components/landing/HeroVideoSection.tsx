'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export function HeroVideoSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    const text = textRef.current;
    const overlay = overlayRef.current;
    if (!container || !video || !text || !overlay) return;

    // Timeline tied to scroll, pinned to the hero section
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: '+=120%',
        pin: true,
        scrub: 1.2,
        refreshPriority: 10,
      },
    });

    // Text fades out and moves up (parallax)
    tl.to(text, {
      opacity: 0,
      y: -80,
      ease: 'power2.inOut',
    }, 0);

    // Video scales down slightly (Apple-style)
    tl.to(video, {
      scale: 0.75,
      borderRadius: '2rem',
      ease: 'power2.inOut',
    }, 0);

    // Overlay fades in as we scroll
    tl.to(overlay, {
      opacity: 0.85,
      ease: 'power2.inOut',
    }, 0);

  }, { scope: containerRef });

  return (
    <section
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-black"
    >
      {/* Video */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover will-change-transform"
        src="https://www.w3schools.com/html/mov_bbb.mp4"
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=2000"
      />

      {/* Dark overlay that appears on scroll */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black opacity-30 pointer-events-none"
      />

      {/* Amber industrial grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(251,191,36,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(251,191,36,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />

      {/* Hero Text */}
      <div
        ref={textRef}
        className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center will-change-transform"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 backdrop-blur-md mb-8">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-xs font-black text-amber-400 uppercase tracking-[0.3em]">
            Industrial CRM v3.4
          </span>
        </div>

        <h1 className="text-6xl md:text-8xl lg:text-[7rem] font-black text-white tracking-tighter leading-[0.9] uppercase mb-8">
          <span className="block">Control.</span>
          <span className="block text-amber-500">Everything.</span>
        </h1>

        <p className="text-lg md:text-xl text-white/60 max-w-2xl leading-relaxed font-light">
          The enterprise-grade CRM platform built for industrial operations.
          Inventory, POS, analytics — unified.
        </p>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40">
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Scroll</span>
          <div className="w-px h-16 bg-gradient-to-b from-white/40 to-transparent animate-pulse" />
        </div>
      </div>
    </section>
  );
}

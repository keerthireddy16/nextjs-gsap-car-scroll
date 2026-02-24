import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import geminiCar from './assets/gemini-removebg-preview.png';

gsap.registerPlugin(ScrollTrigger);

const App = () => {

  const container = useRef();
  const carRef = useRef();
  const headlineRef = useRef();
  const trackRef = useRef();
  const scrollIndicatorRef = useRef();
  const statsRefs = useRef([]);

  const features = [
    { title: "High-Performance Motion", x: "20%", pos: "above" },
    { title: "Fluid Responsiveness", x: "40%", pos: "below" },
    { title: "Premium Aesthetics", x: "60%", pos: "above" },
    { title: "GSAP Integration", x: "80%", pos: "below" },
  ];

  const triggerPoints = [0.45, 0.60, 0.75, 0.90];

  useGSAP(() => {
    // Initial Load Animation
    const tlLoad = gsap.timeline();
    tlLoad.from([trackRef.current, carRef.current], {
      opacity: 0,
      duration: 1.5,
      ease: "power2.out",
    })
      .from(scrollIndicatorRef.current, {
        opacity: 0,
        y: 20,
        duration: 1,
      }, "-=0.5")
      .from(".feature-card", {
        opacity: 0,
        scale: 0, // Smoke bubbles start at 0
        stagger: 0.2,
        duration: 1,
        ease: "back.out(1.7)",
      }, "-=0.8")
      .from(".flip-char", {
        rotateX: 90,
        opacity: 0,
        stagger: 0.03,
        duration: 0.8,
        ease: "back.out(1.7)",
      }, "-=1");

    // Main Scroll Animation
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container.current,
        start: "top top",
        end: "+=200%", // Exactly 300vh total interaction (Pin for 200vh)
        pin: true,
        scrub: 2.5,
      }
    });

    let mm = gsap.matchMedia();

    mm.add({
      isMobile: "(max-width: 768px)",
      isDesktop: "(min-width: 769px)"
    }, (context) => {
      let { isMobile } = context.conditions;

      // 1. Core Vehicle Motion (Precisely mapped to 1.0 for exit at very end)
      tl.fromTo(carRef.current,
        { left: "-20%", xPercent: 0 },
        {
          left: isMobile ? "115%" : "140%", // More travel to ensure clean exit at 1.0
          xPercent: isMobile ? -95 : -100,
          ease: "none",
          duration: 1
        },
        0
      );

      // 1a. Dynamic Spotlight Path (Follows Car to 1.0)
      tl.fromTo(".spotlight",
        { left: "-20%", xPercent: 0 },
        {
          left: isMobile ? "115%" : "140%",
          xPercent: isMobile ? -95 : -100,
          ease: "none",
          duration: 1
        }, 0);

      // 1c. Environment Parallax (Stretched to 1.0)
      tl.to(".speed-line", {
        x: isMobile ? "-45vw" : "-80vw", // Higher displacement for weighted feel
        ease: "none",
        duration: 1
      }, 0);

      tl.to(".grid-floor", {
        backgroundPositionX: "-600px",
        ease: "none",
        duration: 1
      }, 0);

      // 4. Surgical Exit Cinematic (Synced exactly to absolute terminal)
      tl.to(".hero-content-wrapper", {
        filter: "blur(40px)",
        opacity: 0,
        duration: 0.02, // Final snap 2% fade
        ease: "power2.in"
      }, 0.98); // Starts at 0.98, reaching peak exactly at the bottom (1.0)

      // 5. Final Background Static Transition
      tl.to("body", {
        backgroundColor: "#0a0a0a",
        duration: 0.01,
      }, 0.99);

      // 1b. Parallax Headline Motion
      tl.to(".headline-container", {
        x: isMobile ? "-5%" : "-10%",
        ease: "none",
        duration: 1
      }, 0);

      // 3. Smoke Bubble "Puff" System
      const smokeTriggers = [0.4, 0.5, 0.6, 0.8];

      features.forEach((feature, index) => {
        const targetY = index % 2 === 0 ? (isMobile ? -100 : -180) : (isMobile ? 100 : 180);
        const driftX = (index % 2 === 0 ? 1 : -1) * (isMobile ? 20 : 40);

        // Initial set (should be scale 0)
        gsap.set(statsRefs.current[index], { scale: 0, opacity: 0 });

        // Particle Exhaust Burst
        const particleCount = isMobile ? 8 : 12;
        const particleBurstDelay = smokeTriggers[index] - 0.05;

        for (let i = 0; i < particleCount; i++) {
          const pId = `p-${index}-${i}`;
          tl.to(`.particle-${pId}`, {
            opacity: 1,
            x: () => (Math.random() - 0.5) * (isMobile ? 100 : 200),
            y: () => (Math.random() - 0.5) * (isMobile ? 100 : 200),
            scale: () => Math.random() * (isMobile ? 1.2 : 2),
            duration: 0.3,
            ease: "power2.out",
          }, particleBurstDelay);

          tl.to(`.particle-${pId}`, {
            opacity: 0,
            scale: 0,
            duration: 0.4,
          }, particleBurstDelay + 0.3);
        }

        // The "Puff" Reveal
        tl.to(statsRefs.current[index], {
          scale: isMobile ? 0.6 : 1,
          opacity: 1,
          y: targetY - 30, // Drift upward as it pops
          xPercent: -50 + driftX,
          rotation: index % 2 === 0 ? 10 : -10,
          ease: "back.out(2)", // Pop like smoke
          duration: 0.2,
        }, smokeTriggers[index]);

        tl.to(statsRefs.current[index], {
          y: "-=30",
          ease: "sine.inOut",
          duration: 0.05, // Fast drift to finish strictly within the 1.0 window
        }, smokeTriggers[index] + 0.1);
      });
    });

    // 1a. Speed Blur & Contact Shadow Scale
    // Blur reaches max at center of screen, then fades out
    tl.to(".car-image-inner", {
      filter: "invert(1) hue-rotate(180deg) blur(2px)",
      duration: 0.2,
      repeat: 1,
      yoyo: true,
    }, 0.4);

    tl.to(".contact-shadow", {
      scaleX: 1.2,
      opacity: 0.8,
      duration: 0.5,
      repeat: 1,
      yoyo: true,
    }, 0.25);

    // 2. Headline Reveal (Masking)
    tl.to(".headline-reveal", {
      clipPath: "inset(0 0% 0 0)",
      ease: "none",
      duration: 0.715,
    }, 0.142);

    // 2b. Fade & Blur (Target specifically to reveal layer)
    tl.to(".headline-reveal", {
      filter: "blur(4px)", // Subtle blur before final section fade
      opacity: 0.8,
      duration: 0.2,
    }, 0.7);

    // Digital Glitch (Chromatic Aberration - Triggered by car overlap)
    // Car is roughly over headline letters between 0.2 and 0.8
    tl.to(".flip-char", {
      textShadow: "3px 0 #ff0000, -3px 0 #0000ff",
      duration: 0.1,
      stagger: {
        amount: 0.6,
        from: "start"
      },
      repeat: 1,
      yoyo: true,
      ease: "power2.inOut"
    }, 0.2);

    return () => mm.revert();
  }, { scope: container });

  return (
    <main className="min-h-screen bg-[#121212] overflow-x-hidden">
      {/* Hero Section Container */}
      <section
        ref={container}
        className="relative h-screen flex flex-col items-center justify-center overflow-hidden"
      >
        <div className="hero-content-wrapper absolute inset-0 w-full h-full flex flex-col items-center justify-center overflow-hidden">
          {/* Dynamic Spotlight Glow (Follows Car) */}
          <div className="spotlight absolute inset-0 pointer-events-none z-0" />

          {/* Animated 3D Perspective Grid Floor */}
          <div className="grid-floor-container absolute bottom-0 w-full h-[40%] overflow-hidden pointer-events-none z-0">
            <div className="grid-floor w-[200%] h-[200%] absolute top-0 left-[-50%]" />
          </div>
          {/* Track Area */}
          <div ref={trackRef} className="track relative w-full flex items-center justify-center py-32 md:py-48 z-1 bg-white/[0.01]">
            {/* Asphalt Texture/Lines */}
            <div className="absolute top-0 w-full h-px bg-white/10"></div>
            <div className="track-line opacity-20"></div>
            <div className="absolute bottom-0 w-full h-px bg-white/10"></div>

            {/* Speed Lines Layer (Parallax) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={`sl-${i}`}
                  className="speed-line absolute bg-gradient-to-r from-white/5 to-transparent"
                  style={{
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    width: `${50 + Math.random() * 150}px`,
                    height: '1px',
                  }}
                />
              ))}
            </div>

            {/* Exhaust Particles Injection */}
            {features.map((_, fIdx) => (
              Array.from({ length: 12 }).map((_, pIdx) => (
                <div
                  key={`p-${fIdx}-${pIdx}`}
                  className={`particle-p-${fIdx}-${pIdx} absolute w-2 h-2 rounded-full bg-[#FF5722] opacity-0 z-30 pointer-events-none`}
                  style={{ left: features[fIdx].x, top: '55%' }}
                />
              ))
            ))}

            {/* Main Track Glow (Spotlight Area) */}
            <div className="absolute inset-x-0 h-full bg-gradient-to-b from-[#1a1a1a]/20 to-transparent"></div>

            <div
              ref={carRef}
              className="absolute top-1/2 left-0 -translate-y-1/2 z-50 w-[40vw] max-w-[500px] pointer-events-none"
              style={{ willChange: "transform, left" }}
            >
              <div className="relative w-full h-full flex items-center justify-center transition-all duration-300">
                <img
                  src={geminiCar}
                  alt="Gemini Sports Car"
                  className="w-full h-auto drop-shadow-[0_15px_35px_rgba(0,0,0,0.9)] car-glow"
                  style={{ transform: "rotate(0deg)", willChange: "transform" }}
                />
              </div>
            </div>

            {/* Exhaust Smoke Bubbles */}
            {features.map((feature, index) => (
              <div
                key={index}
                ref={el => statsRefs.current[index] = el}
                className="smoke-bubble feature-card absolute rounded-full aspect-square w-44 md:w-64 flex items-center justify-center p-8 text-center opacity-0 z-20 font-inter"
                style={{
                  left: feature.x,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  willChange: "transform, opacity",
                }}
              >
                <span className={`text-xs md:text-lg font-extrabold tracking-tight leading-tight uppercase ${index % 2 === 0 ? 'text-accent-blue' : 'text-accent-green'}`}>
                  {feature.title}
                </span>
              </div>
            ))}
          </div>

          {/* Headline Container (Stay centered while mask reveals) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="headline-container relative w-full max-w-[95vw] mx-auto overflow-visible flex flex-col items-center" style={{ willChange: "transform" }}>
              {/* Base hidden text to preserve layout */}
              <h1 className="font-black font-syncopate tracking-[0.15em] text-white/5 uppercase text-center select-none overflow-visible leading-none"
                style={{ fontSize: "clamp(2rem, 7vw, 10rem)", whiteSpace: "nowrap" }}
              >
                {"WELCOME ITZFIZZ".split("").map((char, i) => (
                  <span key={i} className="inline-block" style={{ minWidth: char === " " ? "0.3em" : "auto" }}>
                    {char}
                  </span>
                ))}
              </h1>

              {/* Revealed text using clip-path */}
              <div
                className="headline-reveal absolute top-0 left-0 w-full h-full flex justify-center items-center"
                style={{ clipPath: "inset(0 100% 0 0)", willChange: "clip-path, filter, opacity" }}
              >
                <h1 ref={headlineRef} className="font-black font-syncopate tracking-[0.05em] text-[#F7F7F7] uppercase text-center select-none bg-clip-text text-transparent bg-gradient-to-r from-[#F7F7F7] via-[#F7F7F7]/80 to-[#F7F7F7] overflow-hidden leading-none"
                  style={{ fontSize: "clamp(2rem, 8vw, 10rem)", width: "90vw", whiteSpace: "nowrap" }}
                >
                  {"WELCOME ITZFIZZ".split("").map((char, i) => (
                    <span key={i} className="flip-char inline-block" style={{ minWidth: char === " " ? "0.3em" : "auto" }}>
                      {char}
                    </span>
                  ))}
                </h1>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator (Inside section but outside content wrapper if we want it to stay sharp) */}
        <div
          ref={scrollIndicatorRef}
          className="animate-scroll-ping absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 z-40"
        >
          <span className="text-[10px] uppercase tracking-[0.3em]">Scroll Down</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent"></div>
        </div>
      </section>
    </main>
  );
};

export default App;

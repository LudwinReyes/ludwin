'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Rocket, Terminal } from 'lucide-react';
import clsx from 'clsx';
import Image from 'next/image';
import { useAudio } from '@/context/AudioContext';
import CodeParticlePortrait from './CodeParticlePortrait';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function ScrambleText({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayed, setDisplayed] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const t = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    if (prefersReducedMotion) {
      const t = setTimeout(() => setDisplayed(text), 0);
      return () => clearTimeout(t);
    }
    const chars = '!@#$%^&*()_+{}|:"<>?~`-=[]\\;\',./';
    let iteration = 0;
    let t: NodeJS.Timeout;

    const startIdx = setTimeout(() => {
      t = setInterval(() => {
        setDisplayed(
          text.split('')
            .map((letter, index) => {
              if (index < iteration) {
                return text[index];
              }
              return chars[Math.floor(Math.random() * chars.length)] || chars[0];
            })
            .join('')
        );

        if (iteration >= text.length) {
          clearInterval(t);
        }
        iteration += 1/3;
      }, 30);
    }, delay * 1000);

    return () => {
      clearInterval(t);
      clearTimeout(startIdx);
    };
  }, [text, delay, prefersReducedMotion, isMounted]);

  return <span className={clsx("inline-block min-h-[1em]", !isMounted && "opacity-0")}>{displayed}</span>;
}

function MagneticWrapper({ children, className }: { children: React.ReactNode, className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 });
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouse = (e: React.MouseEvent) => {
    if (prefersReducedMotion || !ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    x.set(middleX * 0.15);
    y.set(middleY * 0.15);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      style={{ x: springX, y: springY }}
      className={clsx("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

export default function HeroSection() {
  const container = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { playHover, playClick } = useAudio();

  const eyebrowText = "[ SYSTEM_READY: v2.0.26 ] // FULL_STACK_ENGINEER";
  const title = "Arquitectura SaaS & Automatización. Transformando lógica compleja en rendimiento comercial.";
  const subtitle = "Ludwin Reyes. Ingeniero de Software especializado en ecosistemas Next.js, Python y arquitecturas de datos. Optimizando flujos de trabajo e integraciones TI para escalar negocios.";

  // Split text simulation for GSAP
  const titleWords = title.split(' ');

  // 3D Parallax logic for mouse tracking
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { damping: 30, stiffness: 100, mass: 1 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(springY, [0, 1], ["7deg", "-7deg"]);
  const rotateY = useTransform(springX, [0, 1], ["-7deg", "7deg"]);
  const translateX = useTransform(springX, [0, 1], ["-15px", "15px"]);
  const translateY = useTransform(springY, [0, 1], ["-15px", "15px"]);

  const auraXPercent = useTransform(springX, [0, 1], ["30%", "70%"]);
  const auraYPercent = useTransform(springY, [0, 1], ["30%", "70%"]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion) return;
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ paused: true });

        const playTimeline = () => tl.play();
        if (typeof window !== 'undefined' && (window as any).introCompleted) {
          playTimeline();
        } else if (typeof window !== 'undefined') {
          window.addEventListener('intro-complete', playTimeline);
        }

        // 1. Initial fade-in of container to prevent FOUC issues
        gsap.set(container.current, { autoAlpha: 1 });

        // 2. Split text animation for H1
        tl.to(
          '.hero-char',
          {
            opacity: 1,
            duration: 0.01,
            stagger: 0.03,
            ease: 'none',
          }
        );

        // 3. Subtitle fade in
        tl.fromTo(
          '.hero-subtitle',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
          '-=0.4'
        );

        // Image Reveal
        tl.fromTo('.hero-image-reveal',
          { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' },
          { 
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', 
            duration: 1.5, 
            ease: 'expo.inOut',
            onComplete: () => {
              gsap.set('.hero-image-reveal', { clearProps: 'will-change' });
            }
          },
          "-=0.5"
        );

        // Active Data Grid
        gsap.to('.grid-pulses', {
          backgroundPosition: '0% 200%',
          duration: 10,
          ease: 'none',
          repeat: -1,
        });

        // 4. Background Breathing Orbs
        gsap.to('.bg-orb-blue', {
          scale: 1.15,
          opacity: 0.4,
          duration: 6,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });

        gsap.to('.bg-orb-emerald', {
          scale: 1.2,
          opacity: 0.35,
          duration: 5,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          delay: 1,
        });

        // 5. Image levitation and aura pulsing
        gsap.to('.hero-image-floating', {
          y: '-=15',
          duration: 3,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });

        gsap.fromTo('.hero-aura', 
          { opacity: 0.4, scale: 1 },
          {
            opacity: 0.8,
            scale: 1.2,
            duration: 3,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            onComplete: () => {
              gsap.set('.hero-aura', { clearProps: 'will-change' });
            }
          }
        );

        // Diorama Scroll Effect
        gsap.timeline({
          scrollTrigger: {
            trigger: container.current,
            start: "top top",
            end: "+=50%",
            scrub: true,
            pin: true,
          }
        })
        .to('.left-column', { y: -100, opacity: 0, ease: 'none' }, 0)
        .to('.right-column', { y: 150, scale: 1.05, ease: 'none' }, 0);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(container.current, { autoAlpha: 1 });
        gsap.fromTo(
          ['.hero-char', '.hero-subtitle', '.hero-image-floating'],
          { opacity: 0 },
          { opacity: 1, duration: 1, stagger: 0.1, delay: 0.5 }
        );
      });

      return () => {
        mm.revert();
      };
    },
    { scope: container }
  );

  return (
    <section
      id="hero"
      ref={container}
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#0A0A0C] invisible pt-20"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Orbs */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="bg-orb-blue absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-600/20 blur-[120px] will-change-transform mix-blend-screen" />
        <div className="bg-orb-emerald absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-emerald-500/20 blur-[120px] will-change-transform mix-blend-screen" />
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]" />
        <div className="grid-pulses absolute inset-0 opacity-40 mix-blend-screen pointer-events-none bg-[linear-gradient(180deg,transparent_0%,rgba(16,185,129,0.1)_50%,transparent_100%)] bg-[size:100%_200%] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center px-6">
        
        {/* Left Column: Typography & CTAs */}
        <div className="left-column flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1">
          {/* Eyebrow - Scramble Cipher Effect */}
          <div className="mb-6 flex items-center gap-2 border border-blue-500/30 bg-blue-500/10 backdrop-blur-sm px-4 py-1.5 rounded-sm">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs sm:text-sm text-blue-300 font-medium tracking-wider">
              <ScrambleText text={eyebrowText} delay={1.2} />
            </span>
          </div>

          {/* H1 Title - SPLIT TEXT */}
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-8" aria-label={title}>
            {title.split('').map((char, charIndex) => (
               <span key={charIndex} className="hero-char inline-block opacity-0">
                 {char === ' ' ? '\u00A0' : char}
               </span>
            ))}
          </h1>

          {/* Subtitle H2 */}
          <p className="hero-subtitle font-sans text-lg md:text-xl text-zinc-400 max-w-xl leading-relaxed mb-10 will-change-opacity">
            {subtitle}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full lg:w-auto mt-4">
            <MagneticWrapper>
              <a
                href="#proyectos"
                onMouseEnter={playHover}
                onClick={playClick}
                className="group relative flex items-center gap-3 bg-white text-zinc-950 px-8 py-4 rounded-sm font-semibold text-sm tracking-wide overflow-hidden min-w-[240px] justify-center transition-shadow duration-300 hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]"
              >
                <span className="relative z-10">Desplegar Proyectos</span>
                <Rocket className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-blue-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper>
              <a
                href="#contacto"
                onMouseEnter={playHover}
                onClick={playClick}
                className="group relative flex items-center gap-3 bg-transparent border border-white/20 text-white px-8 py-4 rounded-sm font-semibold text-sm tracking-wide min-w-[240px] justify-center transition-colors duration-300 hover:bg-white/5 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(37,99,235,0.2)]"
              >
                <Terminal className="w-4 h-4 transition-transform group-hover:rotate-12" />
                <span>Inicializar Contacto</span>
              </a>
            </MagneticWrapper>
          </div>
        </div>

        {/* Right Column: Interactive Portrait */}
        <div className="right-column col-span-1 relative w-full max-w-[500px] mx-auto aspect-square order-1 lg:order-2 flex items-center justify-center">
          
          {/* Reaction Aura */}
          <motion.div 
            style={{
              background: useMotionTemplate`radial-gradient(circle at ${auraXPercent} ${auraYPercent}, rgba(37, 99, 235, 0.3), rgba(16, 185, 129, 0.2), transparent 60%)`
            }}
            className="hero-aura absolute inset-0 rounded-full blur-[60px] pointer-events-none will-change-transform z-0" 
          />
          
          {/* Floating and Parallax Container */}
          <div className="hero-image-floating relative z-10 w-full h-full will-change-transform [perspective:1000px]">
            <motion.div
              style={{
                rotateX: prefersReducedMotion ? 0 : rotateX,
                rotateY: prefersReducedMotion ? 0 : rotateY,
                x: prefersReducedMotion ? 0 : translateX,
                y: prefersReducedMotion ? 0 : translateY,
                transformStyle: "preserve-3d"
              }}
              className="w-full h-full relative hero-image-reveal will-change-transform"
            >
              <CodeParticlePortrait />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

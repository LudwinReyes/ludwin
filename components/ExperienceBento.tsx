'use client';

import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring, useTransform, useMotionValue, useMotionTemplate } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Briefcase, Code2, GraduationCap, Award, Database, Layout, ShieldCheck, Search, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { useAudio } from '@/context/AudioContext';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  wrapperClassName?: string;
}

function BentoCard({ children, className, wrapperClassName }: BentoCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const { playHover } = useAudio();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 500, damping: 50 });
  const mouseYSpring = useSpring(y, { stiffness: 500, damping: 50 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["3deg", "-3deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-3deg", "3deg"]);

  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const spotlightX = useTransform(() => `${(x.get() + 0.5) * 100}%`);
  const spotlightY = useTransform(() => `${(y.get() + 0.5) * 100}%`);
  const spotlightBackground = useMotionTemplate`radial-gradient(500px circle at ${spotlightX} ${spotlightY}, rgba(37,99,235,0.15), rgba(16,185,129,0.05), transparent 40%)`;

  return (
    <div className={clsx("bento-card-wrapper [perspective:1000px]", wrapperClassName)}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => { setIsHovered(true); playHover(); }}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className={clsx(
          "bento-card relative h-full overflow-hidden rounded-3xl bg-zinc-900/50 backdrop-blur-xl border border-white/5 p-6 sm:p-8 flex flex-col group transition-colors duration-500 hover:bg-zinc-900/80 hover:border-white/10 will-change-transform z-10",
          className
        )}
      >
        {/* Spotlight Effect */}
        {!prefersReducedMotion && (
          <motion.div
            className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl z-0"
            style={{
              background: spotlightBackground,
            }}
          />
        )}
        <div className="relative z-10 h-full flex flex-col" style={{ transform: "translateZ(20px)" }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

// Custom hook to split text while maintaining word structure
const splitTextToChars = (text: string) => {
  return text.split('').map((char, i) => (
    <span key={i} className="title-char inline-block will-change-transform opacity-0">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
};

export default function ExperienceBento() {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const rightColumnRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Reveal cards with 3D effect
      gsap.fromTo(
        '.bento-card',
        { z: -100, rotateX: -10, y: 80, opacity: 0 },
        {
          z: 0,
          rotateX: 0,
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 80%',
          },
          onComplete: () => {
            gsap.set('.bento-card', { clearProps: 'will-change' });
          }
        }
      );

      // 2. Animated title reveal by characters
      gsap.fromTo(
        '.title-char',
        { opacity: 0, y: 20, rotateX: -45 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.02,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 85%',
          },
          onComplete: () => {
            gsap.set('.title-char', { clearProps: 'will-change' });
          }
        }
      );

      // 3. Fluid Animated Gradient for "Operativa"
      gsap.to('.gradient-bg-animate', {
        backgroundPosition: '200% center',
        duration: 4,
        ease: 'none',
        repeat: -1,
      });

      // 4. Asymmetric Parallax Differential Scrub
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        animation: gsap.timeline()
          .to(leftColumnRef.current, { y: -30, ease: 'none' }, 0)
          .to(rightColumnRef.current, { y: 60, ease: 'none' }, 0)
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.to(['.bento-card', '.title-char'], {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.05,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
        },
      });
    });

    return () => mm.revert();
  }, { scope: containerRef });

  return (
    <section id="experiencia" ref={containerRef} className="py-24 w-full relative z-10 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center md:text-left">
          <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight [perspective:1000px]">
            <span className="inline-block">{splitTextToChars("Trayectoria ")}</span>
            <span className="gradient-bg-animate inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-emerald-400 to-blue-500 bg-[length:200%_auto]">
              {splitTextToChars("Operativa")}
            </span>
          </h2>
          <p className="text-zinc-400 font-sans max-w-2xl text-lg opacity-0 translate-y-4" style={{ animation: 'fade-up 1s ease-out 0.5s forwards' }}>
            Consolidación de experiencia profesional, freelance y respaldo académico en desarrollo e infraestructura.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 [perspective:1200px]">
          
          {/* Left Column (Parallax Slower/Up) */}
          <div ref={leftColumnRef} className="lg:col-span-2 flex flex-col gap-6 w-full">
            
            {/* Main Card: File Security */}
            <BentoCard className="flex-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3.5 bg-blue-500/10 rounded-2xl border border-blue-500/20 backdrop-blur-sm shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                  <Briefcase className="w-7 h-7 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-zinc-100">Desarrollador Full Stack</h3>
                  <p className="font-mono text-sm text-blue-400 mt-1.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                    @ File Security | Jun 2023 - Actualidad
                  </p>
                </div>
              </div>
              <div className="space-y-5 text-zinc-300 font-sans mt-auto leading-relaxed text-base sm:text-lg">
                <p>
                  Diseño e implementación de arquitectura frontend robusta (jQuery, Bootstrap, PHP) y desarrollo de APIs en .NET (C#) para el procesamiento eficiente de metadatos.
                </p>
                <div className="flex flex-wrap gap-2.5 mt-6">
                  {/* Badges with Micro-interactions */}
                  {[
                    { icon: Database, color: "text-emerald-400", label: "SQL Server Optimization", borderColor: "border-emerald-500/20", glow: "hover:shadow-[0_0_12px_rgba(16,185,129,0.3)]" },
                    { icon: Code2, color: "text-blue-400", label: ".NET C# APIs", borderColor: "border-blue-500/20", glow: "hover:shadow-[0_0_12px_rgba(59,130,246,0.3)]" },
                    { icon: ShieldCheck, color: "text-purple-400", label: "Big Data Parsing (XLS)", borderColor: "border-purple-500/20", glow: "hover:shadow-[0_0_12px_rgba(168,85,247,0.3)]" }
                  ].map((tech, i) => (
                    <span key={i} className={clsx(
                      "flex items-center gap-2 px-3.5 py-1.5 bg-zinc-800/60 rounded-lg text-xs sm:text-sm border transition-all duration-300 cursor-default hover:-translate-y-0.5",
                      tech.borderColor, tech.glow
                    )}>
                      <tech.icon className={clsx("w-4 h-4", tech.color)} /> {tech.label}
                    </span>
                  ))}
                </div>
              </div>
            </BentoCard>

            {/* Split Row for Secondary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* HSQ */}
              <BentoCard wrapperClassName="h-full">
                <div className="flex flex-col h-full">
                  <div className="mb-5">
                    <h3 className="font-heading text-xl font-semibold text-zinc-100">HSQ Consultores</h3>
                    <p className="font-mono text-xs text-emerald-400 mt-1.5">Frontend Developer | Jul-Ago 2025</p>
                  </div>
                  <p className="text-zinc-400 text-sm mb-6 flex-grow leading-relaxed">
                    Desarrollo de UI interactiva, SEO técnico y optimización WPO para maximizar captación de leads en minería.
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 border border-zinc-700 bg-zinc-800/80 rounded-lg shadow-inner group-hover:bg-zinc-700 transition-colors">
                      <Search className="w-4 h-4 text-emerald-300" />
                    </div>
                    <div className="p-2.5 border border-zinc-700 bg-zinc-800/80 rounded-lg shadow-inner group-hover:bg-zinc-700 transition-colors">
                      <Layout className="w-4 h-4 text-emerald-300" />
                    </div>
                  </div>
                </div>
              </BentoCard>

              {/* Shalux */}
              <BentoCard wrapperClassName="h-full">
                <div className="flex flex-col h-full">
                  <div className="mb-5">
                    <h3 className="font-heading text-xl font-semibold text-zinc-100">Shalux Lighting</h3>
                    <p className="font-mono text-xs text-blue-400 mt-1.5">Frontend Developer | Ene-Mar 2024</p>
                  </div>
                  <p className="text-zinc-400 text-sm mb-6 flex-grow leading-relaxed">
                    Arquitectura web integral, SEO on-page y digitalización del catálogo comercial de la marca.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {["PHP", "JS/CSS", "SEO"].map(tag => (
                       <span key={tag} className="px-2.5 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-md border border-zinc-700/80 transition-colors hover:border-blue-500/50 hover:text-blue-300 hover:-translate-y-0.5 cursor-default shadow-sm">
                         {tag}
                       </span>
                    ))}
                  </div>
                </div>
              </BentoCard>
            </div>

          </div>

          {/* Right Column (Parallax Faster/Down) */}
          <div ref={rightColumnRef} className="lg:col-span-1 h-full w-full">
            {/* Academic Background & Certifications */}
            <BentoCard className="flex flex-col h-full bg-gradient-to-br from-zinc-900/50 via-zinc-900/80 to-emerald-900/10">
              <div className="flex items-center gap-4 mb-8 shrink-0">
                <div className="p-3.5 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 backdrop-blur-sm shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <GraduationCap className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="font-heading text-2xl font-semibold text-zinc-100">Respaldo Académico</h3>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-8 custom-scrollbar">
                
                <div className="relative pl-5 border-l-2 border-zinc-800/80">
                  <div className="absolute w-3 h-3 bg-emerald-400 rounded-full -left-[7px] top-1.5 shadow-[0_0_12px_rgba(16,185,129,0.8)] border-2 border-zinc-900" />
                  <h4 className="text-zinc-100 font-medium text-lg">Ingeniería de Software</h4>
                  <p className="text-emerald-400/80 text-sm mt-1 font-mono">Egresado UPC (Tercio Superior)</p>
                </div>

                <div className="space-y-5">
                  <h4 className="text-zinc-300 font-mono text-xs uppercase tracking-widest flex items-center gap-2 bg-zinc-800/40 inline-flex px-3 py-1.5 rounded-full border border-zinc-700/50">
                    <Award className="w-3.5 h-3.5 text-emerald-400/80" /> Certificaciones
                  </h4>
                  
                  <div className="space-y-4">
                    {/* Academic Item Helper Component */}
                    {[
                      {
                        title: "GOOGLE", color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/30",
                        items: ["Admin. de sistemas TI", "Seguridad informática", "Redes informáticas"]
                      },
                      {
                        title: "UC DAVIS", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/30",
                        items: ["Learn SQL Basics for Data Science", "Distributed Computing with Spark SQL", "Data Wrangling & AB Testing"]
                      },
                      {
                        title: "META", color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/30",
                        items: ["Medir y optimizar campañas de marketing"]
                      }
                    ].map((cert, i) => (
                      <div key={i} className="bg-zinc-800/20 p-4 rounded-xl border border-zinc-700/30 transition-all duration-300 hover:bg-zinc-800/40 hover:border-zinc-600/50 group/block">
                        <span className={clsx("text-xs font-bold tracking-wider px-2 py-1 rounded-md border", cert.color, cert.bg, cert.border)}>
                          {cert.title}
                        </span>
                        <ul className="mt-3.5 space-y-2">
                          {cert.items.map((item, j) => (
                            <li key={j} className="text-zinc-400 text-sm group/item cursor-default flex items-center gap-2">
                              <ChevronRight className="w-3.5 h-3.5 text-zinc-600 transition-all duration-300 group-hover/item:text-emerald-400 group-hover/item:translate-x-1" />
                              <span className="transition-colors duration-300 group-hover/item:text-zinc-200">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </BentoCard>
          </div>

        </div>
      </div>
      
      {/* Global styles for custom scrollbar and fade up in this component */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(24, 24, 27, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(82, 82, 91, 0.6);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(161, 161, 170, 1);
        }
      `}} />
    </section>
  );
}

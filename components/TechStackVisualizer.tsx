'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import { useAudio } from '@/context/AudioContext';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type TechCategory = 'Core' | 'Backend' | 'Frontend' | 'Mobile' | 'Tools' | 'All';

interface TechNode {
  id: string;
  name: string;
  level?: string;
  category: TechCategory;
  color: string;
  bgShadow: string;
}

const techData: TechNode[] = [
  { id: 'python', name: 'Python', level: 'Intermedio', category: 'Core', color: 'text-yellow-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(250,204,21,0.4)]' },
  { id: 'cpp', name: 'C++', level: 'POO', category: 'Core', color: 'text-blue-500', bgShadow: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]' },
  { id: 'java', name: 'Java', level: '', category: 'Core', color: 'text-red-500', bgShadow: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.4)]' },
  { id: 'sqlserver', name: 'SQL Server', level: 'Consultas complejas, JOINS', category: 'Backend', color: 'text-red-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(248,113,113,0.4)]' },
  { id: 'nodejs', name: 'Node.js', level: '', category: 'Backend', color: 'text-green-500', bgShadow: 'hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]' },
  { id: 'django', name: 'Django', level: '', category: 'Backend', color: 'text-emerald-600', bgShadow: 'hover:shadow-[0_0_20px_rgba(5,150,105,0.4)]' },
  { id: 'netcore', name: '.NET Core', level: '', category: 'Backend', color: 'text-violet-500', bgShadow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]' },
  { id: 'react', name: 'React', level: '', category: 'Frontend', color: 'text-cyan-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]' },
  { id: 'vuejs', name: 'Vue.js', level: '', category: 'Frontend', color: 'text-emerald-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(52,211,153,0.4)]' },
  { id: 'js', name: 'JavaScript', level: '', category: 'Frontend', color: 'text-yellow-300', bgShadow: 'hover:shadow-[0_0_20px_rgba(253,224,71,0.4)]' },
  { id: 'php', name: 'PHP', level: '', category: 'Frontend', color: 'text-indigo-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(129,140,248,0.4)]' },
  { id: 'html5', name: 'HTML5', level: '', category: 'Frontend', color: 'text-orange-500', bgShadow: 'hover:shadow-[0_0_20px_rgba(249,115,22,0.4)]' },
  { id: 'css3', name: 'CSS3', level: '', category: 'Frontend', color: 'text-blue-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(96,165,250,0.4)]' },
  { id: 'flutter', name: 'Flutter', level: '', category: 'Mobile', color: 'text-sky-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(56,189,248,0.4)]' },
  { id: 'dart', name: 'Dart', level: '', category: 'Mobile', color: 'text-teal-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(45,212,191,0.4)]' },
  { id: 'android', name: 'Android Studio', level: '', category: 'Mobile', color: 'text-green-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(74,222,128,0.4)]' },
  { id: 'figma', name: 'Figma', level: 'UI/UX', category: 'Tools', color: 'text-pink-400', bgShadow: 'hover:shadow-[0_0_20px_rgba(244,114,182,0.4)]' },
  { id: 'git', name: 'Git/GitHub', level: '', category: 'Tools', color: 'text-orange-600', bgShadow: 'hover:shadow-[0_0_20px_rgba(234,88,12,0.4)]' },
  { id: 'scrum', name: 'Scrum', level: 'Metodologías Ágiles', category: 'Tools', color: 'text-blue-300', bgShadow: 'hover:shadow-[0_0_20px_rgba(147,197,253,0.4)]' },
];

const categories: { id: TechCategory; label: string }[] = [
  { id: 'All', label: 'Ecosistema' },
  { id: 'Core', label: 'Lenguajes Core' },
  { id: 'Frontend', label: 'Frontend' },
  { id: 'Backend', label: 'Backend & Datos' },
  { id: 'Mobile', label: 'Mobile' },
  { id: 'Tools', label: 'Herramientas' },
];

function NoiseBackground({ reducedMotion }: { reducedMotion: boolean | null }) {
  if (reducedMotion) return null;
  return (
    <div 
      className="absolute inset-0 pointer-events-none z-0 opacity-[0.02]"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        mixBlendMode: 'overlay',
      }}
    />
  );
}

const splitTextToChars = (text: string) => {
  return text.split('').map((char, i) => (
    <span key={i} className="eco-title-char inline-block will-change-transform opacity-0">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
};

function DraggableTechNode({
  tech,
  activeCategory,
  prefersReducedMotion,
  containerRef,
  randomProps,
}: {
  tech: TechNode;
  activeCategory: TechCategory;
  prefersReducedMotion: boolean | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
  randomProps: { z: number; blur: number; delay: number; duration: number };
}) {
  const [isHovered, setIsHovered] = useState(false);
  const { playHover, playClick, playDrop } = useAudio();
  const isActive = activeCategory === 'All' || activeCategory === tech.category;

  if (prefersReducedMotion) {
    return (
      <div
        className={clsx(
          "p-4 rounded-xl bg-zinc-900 border border-zinc-800 transition-opacity duration-300",
          isActive ? "opacity-100" : "opacity-30"
        )}
      >
        <span className={clsx("font-mono font-medium block mb-1", tech.color)}>{tech.name}</span>
        {tech.level && <span className="text-xs text-zinc-500">{tech.level}</span>}
      </div>
    );
  }

  return (
    <motion.div
      layout
      drag
      dragConstraints={containerRef}
      dragElastic={0.2}
      onDragStart={playClick}
      onDragEnd={playDrop}
      whileDrag={{ scale: 1.15, zIndex: 60, cursor: 'grabbing' }}
      whileHover={{ scale: 1.15, zIndex: 50 }}
      onMouseEnter={() => { setIsHovered(true); playHover(); }}
      onMouseLeave={() => setIsHovered(false)}
      initial={false}
      animate={{
        scale: isActive ? 1 : 0.6,
        opacity: isActive ? 1 : 0.1,
        filter: isActive ? `blur(0px)` : `blur(4px)`,
        targetY: isActive ? ["-6%", "6%"] : "0%", // map to motion y if needed
        zIndex: isHovered ? 50 : (isActive ? 10 : 0)
      }}
      transition={{
        layout: { type: "spring", stiffness: 200, damping: 25 },
        scale: { duration: 0.5, ease: "circOut" },
        opacity: { duration: 0.5 },
        filter: { duration: 0.5 }
      }}
      className="tech-node-wrapper relative rounded-full will-change-transform flex-shrink-0 cursor-grab origin-center"
      style={{
        // Fake depth using GSAP later, set raw Z via styled transform if possible
      }}
    >
      <motion.div
        animate={{ y: isActive ? ["-8%", "8%"] : "0%" }}
        transition={{
          y: { 
            duration: randomProps.duration, 
            delay: randomProps.delay, 
            repeat: Infinity, 
            repeatType: "mirror", 
            ease: "easeInOut" 
          }
        }}
        className={clsx(
          "flex items-center justify-center px-4 sm:px-6 py-2 sm:py-3 rounded-full transition-shadow duration-300 bg-white/5 backdrop-blur-md border border-white/10",
          isHovered && tech.bgShadow
        )}
      >
        <span className={clsx("font-mono text-xs sm:text-sm tracking-widest font-semibold whitespace-nowrap", tech.color)}>
          {tech.name}
        </span>

        <AnimatePresence>
          {isHovered && tech.level && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 bg-zinc-800 text-zinc-100 text-[10px] sm:text-xs px-2 py-1 rounded-md border border-zinc-700 whitespace-nowrap shadow-xl pointer-events-none"
            >
              {tech.level}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function TechStackVisualizer() {
  const [activeCategory, setActiveCategory] = useState<TechCategory>('All');
  const sectionRef = useRef<HTMLElement>(null);
  const macroRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { playClick } = useAudio();
  const [nodesProps, setNodesProps] = useState<Record<string, { z: number; blur: number; delay: number; duration: number }>>({});

  useEffect(() => {
    if (prefersReducedMotion) return;
    const props: Record<string, { z: number; blur: number; delay: number; duration: number }> = {};
    techData.forEach(node => {
      props[node.id] = {
        z: Math.random() * 100 - 50,
        blur: Math.random() * 2,
        delay: Math.random() * -3,
        duration: Math.random() * 2 + 3
      };
    });
    const t = setTimeout(() => setNodesProps(props), 0);
    return () => clearTimeout(t);
  }, [prefersReducedMotion]);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Text Decoding Animation
      gsap.fromTo(
        '.eco-title-char',
        { opacity: 0, rotateX: 90, z: -100 },
        {
          opacity: 1,
          rotateX: 0,
          z: 0,
          duration: 0.8,
          stagger: 0.02,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          }
        }
      );

      // 2. Continuous gradient flow using GSAP
      gsap.to('.eco-gradient-text', {
        backgroundPosition: '200% center',
        duration: 4,
        ease: 'none',
        repeat: -1,
      });

      // 3. Macro Container Rotation & Parallax
      gsap.fromTo(macroRef.current,
        { rotationZ: 15, y: 50 },
        {
          rotationZ: -15,
          y: -100,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          }
        }
      );

      // 4. Big Bang Entry for nodes
      // Get the bounding client rect of the container to determine center
      const triggerST = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 65%',
        once: true,
        onEnter: () => {
           if (!macroRef.current) return;
           const rect = macroRef.current.getBoundingClientRect();
           const cx = rect.width / 2;
           const cy = rect.height / 2;
           
           const nodes = gsap.utils.toArray('.tech-node-wrapper') as HTMLElement[];
           nodes.forEach((node) => {
             // Fake a center starting point using GSAP variables, since the node is laid out by Flex/Framer
             gsap.fromTo(node, 
               { scale: 0, opacity: 0 }, 
               {
                 scale: 1, 
                 opacity: 1,
                 duration: 1.5,
                 ease: 'expo.out',
                 delay: Math.random() * 0.3
               }
             );
           });
        }
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.fromTo(
        '.tech-node-wrapper',
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1,
          stagger: 0.05,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );
      gsap.set('.eco-title-char', { opacity: 1, rotateX: 0, z: 0 });
    });

    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <section id="stack" ref={sectionRef} className="py-32 bg-black w-full relative overflow-hidden border-t border-white/5 min-h-screen flex items-center">
      <NoiseBackground reducedMotion={prefersReducedMotion} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col items-center w-full">
        
        <div className="text-center mb-16 [perspective:1000px]">
          <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            <span className="inline-block">{splitTextToChars("Ecosistema ")}</span>
            <span className="eco-title-char inline-block will-change-transform opacity-0">
              <span className="eco-gradient-text inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-blue-400 bg-[length:200%_auto] pb-2">
                Tecnológico
              </span>
            </span>
          </h2>
          <p className="text-zinc-400 font-sans max-w-2xl mx-auto text-lg leading-relaxed">
            {!prefersReducedMotion
              ? "Explora mi stack interactuando con los nodos. Arrastra y descubre niveles de dominio técnico avanzado."
              : "Dominio de lenguajes, frameworks y herramientas para desarrollo Full Stack."}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-16 max-w-4xl relative z-20">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setActiveCategory(cat.id); playClick(); }}
              className={clsx(
                "px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border backdrop-blur-md",
                activeCategory === cat.id
                  ? "bg-white/10 text-white border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                  : "bg-black/50 text-zinc-400 border-white/5 hover:text-zinc-200 hover:bg-white/10"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Nodes Macro Container */}
        <div ref={macroRef} className="w-full relative z-10 flex justify-center [perspective:1200px]">
          <div 
            ref={containerRef}
            className={clsx(
              "w-full max-w-5xl",
              prefersReducedMotion ? "flex" : "min-h-[50vh] flex flex-wrap justify-center items-center content-center gap-4 sm:gap-6"
            )}
          >
            {prefersReducedMotion ? (
              // Fallback grid structure if reduced motion is enabled
              <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-6">
                {techData.map((tech) => (
                  <DraggableTechNode
                    key={tech.id}
                    tech={tech}
                    activeCategory={activeCategory}
                    prefersReducedMotion={true}
                    containerRef={containerRef}
                    randomProps={{ z: 0, blur: 0, delay: 0, duration: 0 }}
                  />
                ))}
              </div>
            ) : (
              // Interactive floating wrapper handled by Framer Motion Layout
              Object.keys(nodesProps).length > 0 && techData.map((tech) => (
                <DraggableTechNode
                  key={tech.id}
                  tech={tech}
                  activeCategory={activeCategory}
                  prefersReducedMotion={false}
                  containerRef={containerRef}
                  randomProps={nodesProps[tech.id]}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}


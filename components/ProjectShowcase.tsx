'use client';

import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Image from 'next/image';
import { ExternalLink, Terminal } from 'lucide-react';
import clsx from 'clsx';
import { useAudio } from '@/context/AudioContext';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const projects = [
  {
    id: 'pagoping',
    title: 'PagoPing SaaS',
    tags: ['Web App', 'Fintech', 'Tiempo Real'],
    description: 'Plataforma SaaS para verificación de pagos de billeteras digitales en tiempo real. Arquitectura centrada en la lectura optimizada de base de datos de pagos centralizada, eliminando la dependencia de notificaciones directas al empleado.',
    stack: ['Next.js', 'Supabase', 'Tailwind CSS', 'Cloudflare R2'],
    link: '#pagoping',
    image: '/images/project-pagoping.svg'
  },
  {
    id: 'digifile',
    title: 'DigiFile',
    tags: ['B2B', 'Gestión Documental', 'UI'],
    description: 'Plataforma profesional para la gestión de documentación digital corporativa. Implementación de enrutamiento dinámico avanzado y componentes de UI modulares y escalables (ARC Ventures Peru).',
    stack: ['Next.js', 'React', 'Frontend Architecture'],
    link: '#digifile',
    image: '/images/project-digifile.svg'
  },
  {
    id: 'concordia',
    title: 'ERP Concordia',
    tags: ['Sistema Interno', 'Logística', 'ERP'],
    description: 'Sistema modular ERP diseñado a medida para el control logístico y stock de almacenes, integrando generación y lectura de códigos QR para la trazabilidad de activos.',
    stack: ['Full Stack Development', 'Relational Databases'],
    link: '#concordia',
    image: '/images/project-concordia.svg'
  }
];

function MagneticButton({ children, href }: { children: React.ReactNode, href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { playHover, playClick } = useAudio();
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
    // Limit displacement to keep it usable
    const limit = 40;
    const displaceX = Math.max(-limit, Math.min(limit, middleX * 0.4));
    const displaceY = Math.max(-limit, Math.min(limit, middleY * 0.4));
    x.set(displaceX);
    y.set(displaceY);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      href={href}
      ref={ref}
      onMouseMove={handleMouse}
      onMouseEnter={playHover}
      onClick={playClick}
      onMouseLeave={reset}
      style={{ x: springX, y: springY }}
      className="inline-flex items-center gap-3 px-8 py-4 bg-emerald-500 text-zinc-950 font-bold tracking-wide rounded-sm hover:bg-emerald-400 transition-colors shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]"
    >
      {children}
    </motion.a>
  );
}

function InteractiveImage({ src, alt, reducedMotion }: { src: string, alt: string, reducedMotion: boolean | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const { playHover } = useAudio();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 40 });
  const springY = useSpring(y, { stiffness: 300, damping: 40 });
  
  // Subtle 3D rotation based on mouse hover
  const rotateX = useTransform(springY, [-0.5, 0.5], ["3deg", "-3deg"]);
  const rotateY = useTransform(springX, [-0.5, 0.5], ["-3deg", "3deg"]);
  
  const [isHovered, setIsHovered] = useState(false);

  const handleMouse = (e: React.MouseEvent) => {
    if (reducedMotion || !ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const normalizedX = (clientX - left) / width - 0.5;
    const normalizedY = (clientY - top) / height - 0.5;
    x.set(normalizedX);
    y.set(normalizedY);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseEnter={() => { setIsHovered(true); playHover(); }}
      onMouseLeave={reset}
      style={{
        rotateX: reducedMotion ? 0 : rotateX,
        rotateY: reducedMotion ? 0 : rotateY,
        transformStyle: "preserve-3d"
      }}
      className="relative w-full aspect-[4/3] lg:aspect-[16/10] will-change-transform [perspective:1000px]"
    >
      <div className={clsx(
        "project-image-mask w-full h-full relative overflow-hidden rounded-xl border border-white/10 transition-all duration-700 bg-zinc-900/50 backdrop-blur-sm",
        isHovered ? "brightness-75 shadow-2xl shadow-blue-500/20" : "brightness-100 shadow-xl"
      )}
      style={{
        // Give it an initial clip state for the GSAP animation to take over, 
        // in reduced motion this will be overridden by tailwind/GSAP
        clipPath: reducedMotion ? 'none' : 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)'
      }}>
        <div className="project-image-inner absolute inset-0 w-full h-full will-change-transform origin-center scale-125">
          <Image 
            src={src} 
            alt={alt} 
            fill 
            className="object-cover pointer-events-none"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </motion.div>
  );
}

const splitTextToChars = (text: string) => {
  return text.split('').map((char, i) => (
    <span key={i} className="showcase-title-char inline-block will-change-transform opacity-0">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
};

export default function ProjectShowcase() {
  const showcaseRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const sections = gsap.utils.toArray('.project-panel') as HTMLElement[];
      const track = trackRef.current;
      
      if (!track || sections.length === 0) return;

      // 1. Horizontal Scroll Tween
      const scrollTween = gsap.to(sections, {
        xPercent: -100 * (sections.length - 1),
        ease: "none",
        scrollTrigger: {
          trigger: showcaseRef.current,
          pin: true,
          scrub: 1,
          end: () => `+=${track.offsetWidth}`,
        }
      });

      // 2. Individual Project Animations inside containerAnimation
      sections.forEach((section, i) => {
        
        // A. Title characters reveal (3D drop in)
        const chars = section.querySelectorAll('.showcase-title-char');
        gsap.fromTo(chars,
          { opacity: 0, rotateX: -90, z: -50, y: 30 },
          {
            opacity: 1, rotateX: 0, z: 0, y: 0,
            duration: 0.6,
            stagger: 0.03,
            ease: 'back.out(1.4)',
            scrollTrigger: {
              trigger: section,
              containerAnimation: scrollTween,
              start: "left center", // Trigger when the panel reaches center of screen
              toggleActions: "play none none reverse",
            }
          }
        );

        // B. Image Mask Sweep Reveal
        const imageMask = section.querySelector('.project-image-mask');
        if (imageMask) {
           gsap.fromTo(imageMask,
             { clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)' },
             {
               clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
               ease: 'power4.inOut',
               duration: 1.5,
               scrollTrigger: {
                 trigger: section,
                 containerAnimation: scrollTween,
                 start: "left 70%",
                 toggleActions: "play none none reverse",
               }
             }
           );
        }

        // C. Inner Image Parallax (moves opposite to scroll)
        const innerImage = section.querySelector('.project-image-inner');
        if (innerImage) {
          gsap.fromTo(innerImage,
            { xPercent: 15 },
            {
              xPercent: -15,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                containerAnimation: scrollTween,
                start: "left right", // when it enters from right
                end: "right left",   // when it leaves to the left
                scrub: true,
              }
            }
          );
        }

        // D. Fade out semantic content as it leaves
        if (i < sections.length - 1) {
          const content = section.querySelector('.project-content');
          if (content) {
            gsap.to(content, {
              opacity: 0,
              y: 40,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                containerAnimation: scrollTween,
                start: "right 60%", // as it leaves center
                end: "right 20%",
                scrub: true,
              }
            });
          }
        }

      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
       const sections = gsap.utils.toArray('.project-panel') as HTMLElement[];
       sections.forEach(section => {
          gsap.fromTo(section, 
            { opacity: 0, y: 30 }, 
            {
              opacity: 1, 
              y: 0,
              duration: 0.8,
              scrollTrigger: {
                trigger: section,
                start: "top 80%"
              }
            }
          );
          
          // reset clip path manually just in case
          const imageMask = section.querySelector('.project-image-mask');
          if (imageMask) {
             gsap.set(imageMask, { clipPath: 'none' });
          }
          const chars = section.querySelectorAll('.showcase-title-char');
          gsap.set(chars, { opacity: 1 });
       });
    });

    return () => mm.revert();
  }, { scope: showcaseRef });

  return (
    <section 
      id="proyectos" 
      ref={showcaseRef} 
      className="relative w-full overflow-hidden bg-[#0A0A0C] text-white motion-reduce:overflow-visible motion-reduce:py-24"
    >
      <div 
        ref={trackRef} 
        className="flex flex-row w-[300vw] h-screen motion-reduce:flex-col motion-reduce:w-full motion-reduce:h-auto motion-reduce:gap-24"
      >
        {projects.map((project, index) => (
          <div 
            key={project.id} 
            className="project-panel w-screen h-screen flex-shrink-0 flex items-center justify-center px-6 lg:px-12 xl:px-24 motion-reduce:w-full motion-reduce:h-auto border-r border-white/5 motion-reduce:border-r-0"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 w-full max-w-7xl mx-auto items-center">
              
              {/* Text Content (5 cols) */}
              <div className="project-content lg:col-span-5 flex flex-col justify-center order-2 lg:order-1 will-change-transform">
                
                <div className="inline-flex flex-wrap items-center gap-2 mb-6">
                  {project.tags.map(tag => (
                    <span 
                      key={tag} 
                      className="px-3 py-1 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-xs font-mono text-zinc-300 tracking-wide"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h3 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 tracking-tight [perspective:1000px] leading-[1.1]">
                  {splitTextToChars(project.title)}
                </h3>

                <p className="text-zinc-400 font-sans text-base sm:text-lg mb-10 leading-relaxed">
                  {project.description}
                </p>

                <div className="mb-10">
                  <h4 className="text-sm font-mono text-zinc-500 mb-4 inline-flex items-center gap-2">
                    <Terminal className="w-4 h-4" /> Stack Tecnológico
                  </h4>
                  <ul className="grid grid-cols-2 gap-y-3">
                    {project.stack.map(tech => (
                      <li key={tech} className="text-zinc-300 text-sm flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto">
                  <MagneticButton href={project.link}>
                    Ver Proyecto
                    <ExternalLink className="w-4 h-4" />
                  </MagneticButton>
                </div>
              </div>

              {/* Image Container (7 cols) */}
              <div className="lg:col-span-7 order-1 lg:order-2">
                <InteractiveImage src={project.image} alt={project.title} reducedMotion={prefersReducedMotion} />
              </div>

            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

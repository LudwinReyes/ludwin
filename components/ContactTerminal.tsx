'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion, useSpring, useMotionValue, useMotionTemplate } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Terminal } from 'lucide-react';
import clsx from 'clsx';
import { useAudio } from '@/context/AudioContext';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const contactSchema = z.object({
  name: z.string().min(2, "ERR_INVALID_INPUT: Nombre requerido"),
  email: z.string().email("ERR_INVALID_INPUT: Email no válido"),
  payload: z.string().min(10, "ERR_INVALID_INPUT: Payload insuficiente (min 10 chars)"),
});

type ContactFormData = z.infer<typeof contactSchema>;

// Background Data Particles Component
const SCRIPTS = [
  '{ payload: "n8n_webhook" }',
  '[ 200 OK ]',
  'sys.init()',
  '> ping 127.0.0.1',
  'req.body = stream',
  'CONNECTION_ESTABLISHED',
  '0x1A4F9',
  'AWAITING_INPUT...',
  'FETCH_METADATA()'
];

function DataParticles({ reducedMotion }: { reducedMotion: boolean | null }) {
  const [particles, setParticles] = useState<any[]>([]);
  
  useEffect(() => {
    if (reducedMotion) return;
    const t = setTimeout(() => {
      setParticles(Array.from({ length: 25 }).map((_, i) => ({
        id: i,
        text: SCRIPTS[Math.floor(Math.random() * SCRIPTS.length)],
        left: Math.random() * 100,
        delay: Math.random() * 5,
        speed: Math.random() * 10 + 10,
      })));
    }, 0);
    return () => clearTimeout(t);
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map(p => (
        <motion.div
           key={p.id}
           initial={{ y: "110vh", opacity: 0 }}
           animate={{ y: "-20vh", opacity: [0, 0.05, 0.05, 0] }}
           transition={{ 
             duration: p.speed, 
             repeat: Infinity, 
             ease: "linear",
             delay: p.delay
           }}
           className="absolute font-mono text-emerald-500 text-xs whitespace-nowrap will-change-transform"
           style={{ left: `${p.left}%` }}
        >
          {p.text}
        </motion.div>
      ))}
    </div>
  );
}

// Scrambled Text Decoder Component
function DecodeText({ text, glowClass = '' }: { text: string; glowClass?: string }) {
  const elRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useGSAP(() => {
    if (prefersReducedMotion || !elRef.current) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$<>{}[]|";
    const originalText = text;
    let obj = { value: 0 };
    
    gsap.to(obj, {
      value: 1,
      duration: 1.5,
      ease: "power3.inOut",
      scrollTrigger: {
        trigger: elRef.current,
        start: "top 85%"
      },
      onUpdate: () => {
        if (!elRef.current) return;
        const progress = obj.value;
        const revealIdx = Math.floor(progress * originalText.length);
        let newStr = "";
        for (let i = 0; i < originalText.length; i++) {
          if (i < revealIdx || originalText[i] === " ") {
             newStr += originalText[i];
          } else {
             newStr += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        elRef.current.innerText = newStr;
      },
      onComplete: () => {
        if (elRef.current) elRef.current.innerText = originalText;
      }
    });
  }, { scope: elRef });

  return (
    <span ref={elRef} className={clsx("inline-block", glowClass)}>
      {prefersReducedMotion ? text : text.replace(/./g, '0')}
    </span>
  );
}

// Magnetic Button CTA
function MagneticButton({ children, disabled, type, onClick, className }: any) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 });
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouse = (e: React.MouseEvent) => {
    if (prefersReducedMotion || !ref.current || disabled) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    const limit = 20;
    const displaceX = Math.max(-limit, Math.min(limit, middleX * 0.4));
    const displaceY = Math.max(-limit, Math.min(limit, middleY * 0.4));
    x.set(displaceX);
    y.set(displaceY);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onMouseMove={handleMouse}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      onClick={onClick}
      style={{ x: springX, y: springY }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

// Terminal Spotlight Border Wrapper
function SpotlightTerminal({ children, terminalRef }: { children: React.ReactNode, terminalRef: React.RefObject<HTMLDivElement | null> }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!boxRef.current) return;
    const { left, top } = boxRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const borderSpotlight = useMotionTemplate`radial-gradient(500px circle at ${mouseX}px ${mouseY}px, rgba(16,185,129,0.7), rgba(59,130,246,0.5), transparent 40%)`;

  return (
    <div 
      ref={boxRef}
      onMouseMove={onMouseMove}
      className="relative rounded-xl p-[1px] bg-zinc-800/50 group will-change-transform z-10 w-full"
    >
      {/* Animated Border Background */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0"
        style={{ background: borderSpotlight }}
      />
      {/* Inner Black Terminal container passed via children */}
      <div 
        ref={terminalRef}
        className="relative w-full h-full bg-[#050505] rounded-xl overflow-hidden shadow-2xl z-10"
        style={{ opacity: 0 }} // Hidden initially for CRT effect
      >
        {children}
      </div>
    </div>
  );
}

// Simple legacy typewriter from previous implementation for input prompts
function TypewriterText({ text, delay = 0, onComplete, step }: { text: string; delay?: number; onComplete?: () => void, step: number }) {
  const [displayedText, setDisplayedText] = useState('');
  const prefersReducedMotion = useReducedMotion();
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // Only run if active
    if (!step) return;

    if (prefersReducedMotion) {
      const timeout = setTimeout(() => {
        setDisplayedText(text);
        onCompleteRef.current?.();
      }, 0);
      return () => clearTimeout(timeout);
    }

    let timeout: NodeJS.Timeout;
    let i = 0;

    const typeWriter = () => {
      if (i < text.length) {
        setDisplayedText(text.slice(0, i + 1));
        i++;
        timeout = setTimeout(typeWriter, Math.random() * 20 + 10);
      } else {
        onCompleteRef.current?.();
      }
    };

    const startDelay = setTimeout(typeWriter, delay * 1000);
    return () => {
      clearTimeout(timeout);
      clearTimeout(startDelay);
    };
  }, [text, delay, prefersReducedMotion, step]);

  return <span>{displayedText}</span>;
}

export default function ContactTerminal() {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  
  const prefersReducedMotion = useReducedMotion();
  const { playSuccess, playError, playClick, playTerminalEntrance, playTerminalSuccess, startTyping, stopTyping } = useAudio();
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [currentStep, setCurrentStep] = useState(0); 
  
  useEffect(() => {
    if (currentStep === 1) {
      playTerminalEntrance();
    }
  }, [currentStep, playTerminalEntrance]);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    mode: 'onSubmit',
  });

  const nameReg = register("name");
  const emailReg = register("email");
  const payloadReg = register("payload");

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Scroll Parallax on terminal wrapper
      gsap.to(parallaxRef.current, {
        y: -60,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        }
      });

      // 2. CRT Boot Sequence
      const terminal = terminalRef.current;
      if (!terminal) return;

      gsap.set(terminal, {
        scaleY: 0,
        scaleX: 0.1,
        opacity: 1,
        boxShadow: "0 0 50px 10px #10B981"
      });

      const bootTl = gsap.timeline({
        scrollTrigger: {
          trigger: terminal,
          start: "top 80%",
        }
      });

      bootTl.to(terminal, {
        scaleX: 1,
        duration: 0.15,
        ease: "power2.in"
      }).to(terminal, {
        scaleY: 1,
        boxShadow: "0 0 10px 0px rgba(16,185,129,0)", 
        duration: 0.4,
        ease: "expo.out",
        onComplete: () => {
          // start levitation
          gsap.to(parallaxRef.current, {
            y: "-=12",
            duration: 3 + Math.random(),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1
          });
          setCurrentStep(1); 
        }
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.fromTo(terminalRef.current, 
        { opacity: 0 }, 
        { 
          opacity: 1, 
          duration: 0.4, 
          scrollTrigger: { trigger: parallaxRef.current, start: "top 85%" },
          onComplete: () => setCurrentStep(3)
        }
      );
    });

    return () => mm.revert();
  }, { scope: sectionRef });

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleKeyDown = () => {
    startTyping();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 300);
  };

  const handleBlur = (originalOnBlur: any, e: any, fieldName: string) => {
    originalOnBlur(e);
    setFocusedInput(null);
    stopTyping();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  const onSubmit = async (data: ContactFormData) => {
    setStatus('submitting');
    // Simulated network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setStatus('success');
    playTerminalSuccess();
  };

  const getShakeAnimation = (hasError: boolean) => (hasError ? { x: [-10, 10, -10, 10, 0] } : { x: 0 });

  return (
    <section 
      id="contacto" 
      ref={sectionRef}
      className="py-32 w-full relative z-10 px-4 sm:px-6 flex flex-col items-center min-h-[80vh] justify-center bg-black overflow-hidden"
    >
      <DataParticles reducedMotion={prefersReducedMotion} />

      <div className="mb-16 text-center z-10">
        <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-6 flex flex-wrap gap-x-3 gap-y-2 justify-center tracking-tight">
          <DecodeText text="Protocolo de" />
          <DecodeText 
            text="Contacto" 
            glowClass="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500 [text-shadow:0_0_15px_rgba(16,185,129,0.3)]" 
          />
        </h2>
        <p className="text-zinc-400 font-sans max-w-2xl text-lg mx-auto leading-relaxed">
          Inicializa una nueva instancia de comunicación. Ideal para propuestas de desarrollo y consultoría técnica.
        </p>
      </div>

      <div ref={parallaxRef} className="w-full max-w-3xl z-10">
        <SpotlightTerminal terminalRef={terminalRef}>
          {/* Terminal Header */}
          <div className="h-10 bg-[#0A0A0A] border-b border-white/5 flex items-center px-4 gap-2 relative">
            <div className="w-3 h-3 rounded-full bg-rose-500/80 shadow-[0_0_10px_rgba(244,63,94,0.3)]" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80 shadow-[0_0_10px_rgba(245,158,11,0.3)]" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80 shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
            <span className="ml-auto text-zinc-500 font-mono text-xs flex items-center gap-2 select-none">
              <Terminal className="w-3.5 h-3.5" /> root@ludwin-reyes:~#
            </span>
          </div>

          {/* Terminal Body */}
          <div className="p-6 sm:p-8 font-mono text-sm sm:text-base text-zinc-300 min-h-[340px] flex flex-col relative w-full">
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center justify-center flex-1 text-center space-y-5"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-2 border-emerald-500 flex items-center justify-center text-emerald-400 mb-2 shadow-[0_0_30px_rgba(16,185,129,0.4)] bg-emerald-500/10">
                      <svg className="w-8 h-8 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    {/* Ripple effect */}
                    <motion.div 
                       initial={{ scale: 1, opacity: 0.5 }}
                       animate={{ scale: 2, opacity: 0 }}
                       transition={{ duration: 1.5, repeat: Infinity }}
                       className="absolute inset-0 rounded-full border border-emerald-500/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-emerald-400 font-bold tracking-wide [text-shadow:0_0_8px_rgba(16,185,129,0.4)]">STATUS 200: PAYLOAD ENVIADO</p>
                    <p className="text-zinc-500 text-xs sm:text-sm tracking-widest">TIEMPO ESTIMADO DE RESPUESTA: &lt; 24H</p>
                  </div>
                  <button 
                    onClick={() => { setStatus('idle'); setCurrentStep(3); }}
                    className="mt-8 text-zinc-500 hover:text-white transition-colors underline decoration-zinc-700 underline-offset-4 tracking-widest text-xs"
                  >
                    [ REINICIAR CONEXI&Oacute;N ]
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  layout
                  onSubmit={handleSubmit(onSubmit, () => playError())}
                  className="flex flex-col space-y-6 flex-1 w-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {/* Step 1: Name */}
                  {currentStep >= 1 && (
                    <div className="flex flex-col space-y-2 group w-full">
                      <label htmlFor="name" className="text-blue-400 select-none">
                        <span className="text-emerald-500 mr-2 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">&gt;</span>
                        <TypewriterText text="Ingrese parámetro [--empresa] o [--nombre]:" step={currentStep === 1 ? 1 : 0} onComplete={() => setCurrentStep(Math.max(currentStep, 2))} />
                      </label>
                      {currentStep >= 2 && (
                        <motion.div animate={getShakeAnimation(!!errors.name)} transition={{ duration: 0.3 }}>
                          <div className="flex items-center">
                            <span className={clsx("mr-2 select-none", focusedInput === 'name' ? 'text-emerald-500 animate-pulse' : 'text-zinc-600')}>{focusedInput === 'name' ? '█' : '$'}</span>
                            <input
                              {...nameReg}
                              id="name"
                              autoFocus
                              autoComplete="off"
                              onKeyDown={handleKeyDown}
                              onFocus={(e) => { nameReg.onBlur(e); setFocusedInput('name'); }}
                              onBlur={(e) => handleBlur(nameReg.onBlur, e, 'name')}
                              className={clsx(
                                "bg-transparent outline-none ring-0 w-full placeholder:text-zinc-800 caret-emerald-400 transition-all font-mono",
                                focusedInput === 'name' ? "text-white [text-shadow:0_0_8px_currentColor]" : "text-zinc-300"
                              )}
                              placeholder="..."
                            />
                          </div>
                          {errors.name && <p className="text-rose-500 text-xs mt-1 drop-shadow-[0_0_3px_rgba(244,63,94,0.5)]">{errors.name.message}</p>}
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Step 2: Email */}
                  {currentStep >= 2 && (
                    <div className="flex flex-col space-y-2 group w-full">
                      <label htmlFor="email" className="text-blue-400 select-none">
                        <span className="text-emerald-500 mr-2 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">&gt;</span>
                        <TypewriterText text="Defina endpoint de respuesta [--email]:" delay={0.2} step={currentStep === 2 ? 1 : 0} onComplete={() => setCurrentStep(Math.max(currentStep, 3))} />
                      </label>
                      {currentStep >= 3 && (
                        <motion.div animate={getShakeAnimation(!!errors.email)} transition={{ duration: 0.3 }}>
                          <div className="flex items-center">
                            <span className={clsx("mr-2 select-none", focusedInput === 'email' ? 'text-emerald-500 animate-pulse' : 'text-zinc-600')}>{focusedInput === 'email' ? '█' : '$'}</span>
                            <input
                              {...emailReg}
                              id="email"
                              type="email"
                              autoComplete="off"
                              onKeyDown={handleKeyDown}
                              onFocus={(e) => { emailReg.onBlur(e); setFocusedInput('email'); }}
                              onBlur={(e) => handleBlur(emailReg.onBlur, e, 'email')}
                              className={clsx(
                                "bg-transparent outline-none ring-0 w-full placeholder:text-zinc-800 caret-emerald-400 transition-all font-mono",
                                focusedInput === 'email' ? "text-white [text-shadow:0_0_8px_currentColor]" : "text-zinc-300"
                              )}
                              placeholder="user@domain.com"
                            />
                          </div>
                          {errors.email && <p className="text-rose-500 text-xs mt-1 drop-shadow-[0_0_3px_rgba(244,63,94,0.5)]">{errors.email.message}</p>}
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Step 3: Payload */}
                  {currentStep >= 3 && (
                    <div className="flex flex-col space-y-2 flex-1 group w-full">
                      <label htmlFor="payload" className="text-blue-400 select-none">
                        <span className="text-emerald-500 mr-2 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">&gt;</span>
                        <TypewriterText text="Especifique payload [--requerimientos]:" delay={0.2} step={currentStep === 3 ? 1 : 0} />
                      </label>
                      <motion.div animate={getShakeAnimation(!!errors.payload)} transition={{ duration: 0.3 }} className="flex-1 flex flex-col h-full">
                        <div className="flex flex-1 min-h-[80px] relative items-start">
                          <span className={clsx("mr-2 pt-1 select-none", focusedInput === 'payload' ? 'text-emerald-500' : 'text-zinc-600')}>{focusedInput === 'payload' ? '█' : '>>'}</span>
                          <textarea
                            {...payloadReg}
                            id="payload"
                            onKeyDown={handleKeyDown}
                            onFocus={(e) => { payloadReg.onBlur(e); setFocusedInput('payload'); }}
                            onBlur={(e) => handleBlur(payloadReg.onBlur, e, 'payload')}
                            className={clsx(
                              "bg-transparent outline-none ring-0 w-full placeholder:text-zinc-800 resize-none flex-1 caret-emerald-400 border border-transparent p-1 rounded-sm transition-all font-mono",
                              focusedInput === 'payload' ? "border-emerald-500/20 text-white [text-shadow:0_0_8px_currentColor] bg-emerald-500/5" : "text-zinc-300"
                            )}
                            placeholder="Describa los requerimientos..."
                          />
                        </div>
                        {errors.payload && <p className="text-rose-500 text-xs mt-1 drop-shadow-[0_0_3px_rgba(244,63,94,0.5)]">{errors.payload.message}</p>}
                      </motion.div>
                    </div>
                  )}

                  {/* Submit Button Section */}
                  {currentStep >= 3 && (
                    <div className="pt-6 flex flex-col sm:flex-row items-center justify-between border-t border-white/10 gap-4 mt-auto">
                      <span className="text-zinc-600 text-xs font-mono select-none flex-1 opacity-50">&gt; awaiting command...</span>
                      
                      <MagneticButton
                        type="submit"
                        onClick={playClick}
                        disabled={status === 'submitting'}
                        className={clsx(
                          "relative group overflow-hidden px-6 py-2.5 rounded-sm font-bold tracking-widest text-sm transition-all border outline-none",
                          status === 'submitting' 
                             ? "border-emerald-500/50 text-emerald-500 bg-emerald-500/10 pointer-events-none" 
                             : "border-emerald-500/30 text-emerald-400 hover:text-white hover:border-emerald-400/80 hover:bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                        )}
                      >
                        {status === 'submitting' ? (
                          <span className="flex items-center gap-2">
                            [ PROCESSING<span className="animate-pulse">...</span> ]
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 select-none relative z-10">
                            [ EJECUTAR <span className={clsx("text-emerald-500 transition-colors", focusedInput ? 'animate-pulse' : '')}>/</span> ]
                          </span>
                        )}
                      </MagneticButton>
                    </div>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </SpotlightTerminal>
      </div>
    </section>
  );
}

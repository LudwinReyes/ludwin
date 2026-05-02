'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import { useAudio } from '@/context/AudioContext';

const baseLogs = [
  '[INFO] Booting Vibe_Coding_Protocol v2.0...',
  '[OK] n8n Webhooks connected on port 5678',
  '[WARN] PagoPing SaaS: Verifying Yape real-time payload...',
  '[INFO] AARCH_HOLDING Gateway initialized.',
  '[SYS] Mounting Next.js App Router...',
  '[OK] Supabase / PostgreSQL schemas loaded.',
  '[INFO] Initializing WebGL context...',
  '[OK] GSAP TweenEngine v3.12.5 mounted.',
  '[WARN] React.StrictMode active. Double render expected in dev.',
  '[INFO] Fetching user permission matrix...',
  '[OK] Access granted to secure resources.',
  '[SYS] Connecting to primary database...',
  '[OK] Connection established. Connection pool size: 10.',
  '[INFO] Warming up edge functions...',
  '[OK] Edge functions ready in 15ms.',
  '[INFO] Pre-caching static assets...',
  '[OK] Optimization complete. LCP < 2.5s targeted.',
  '[WARN] Bypassing rate limits for local terminal execution.',
  '[SYS] All systems nominal. Awaiting command.'
];

// Create a massive list of logs by repeating the base array
const logs = Array(10).fill(baseLogs).flat();

export default function IntroPreloader() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isEntered, setIsEntered] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [showAudioController, setShowAudioController] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const logsInnerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const emergencyAudioRef = useRef<HTMLAudioElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { playSuccess } = useAudio();

  // Create a timeline reference so we can speed it up later
  const logsTlRef = useRef<gsap.core.Tween | null>(null);

  useGSAP(() => {
    if (prefersReducedMotion) return;
    
    // Start infinite scrolling of logs
    // We scroll the content up by half its height, assuming the list is duplicated for seamless looping
    logsTlRef.current = gsap.to(logsInnerRef.current, {
      y: '-50%',
      ease: 'none',
      repeat: -1,
      duration: 20
    });

  }, { scope: containerRef });

  const handleInitialize = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsInitialized(true);

    if (emergencyAudioRef.current && !prefersReducedMotion) {
      emergencyAudioRef.current.volume = 0.5;
      emergencyAudioRef.current.play().catch(() => {});
    }
  };

  const handleEnter = () => {
    if (!isInitialized) return;
    if (isEntered) return;
    setIsEntered(true);
    
    if (emergencyAudioRef.current) {
      emergencyAudioRef.current.pause();
    }
    
    playSuccess();

    if (audioRef.current && !prefersReducedMotion) {
      audioRef.current.volume = 0;
      setVolume(0);
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((e) => {
          console.warn("Audio autoplay prevented", e);
          setIsMuted(true);
        });
      }
      
      // Animate volume up to 5% progressively (1% per second)
      gsap.to(audioRef.current, {
        volume: 0.05,
        duration: 5, // ~ 1% per second
        ease: 'none',
        onUpdate: () => {
          if (audioRef.current) {
            setVolume(audioRef.current.volume);
          }
        }
      });
    }
  };

  useGSAP(() => {
    if (!isEntered) return;

    if (prefersReducedMotion) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.5,
        onComplete: () => {
          setIsUnmounted(true);
          setShowAudioController(true);
        }
      });
      return;
    }

    // Phase 2 Execute Timeline
    const tl = gsap.timeline({
      onComplete: () => {
        setIsUnmounted(true);
        setShowAudioController(true);
        (window as any).introCompleted = true;
        window.dispatchEvent(new Event('intro-complete'));
      }
    });

    // Speed up logs
    if (logsTlRef.current) {
      gsap.to(logsTlRef.current, { timeScale: 10, duration: 1 });
    }

    const flashDuration = 0.2;         

    tl.set('.flash-1', { opacity: 1 })
      .to({}, { duration: flashDuration })
      .set('.flash-1', { opacity: 0 })
      
      .set('.flash-2', { opacity: 1 })
      .to({}, { duration: flashDuration })
      .set('.flash-2', { opacity: 0 })
      
      .set('.flash-3', { opacity: 1 })
      .to({}, { duration: flashDuration })
      .set('.flash-3', { opacity: 0 })

      .set('.flash-4', { opacity: 1 })
      .to({}, { duration: flashDuration })
      .set('.flash-4', { opacity: 0 })

      .set('.flash-5', { opacity: 1 })
      .to({}, { duration: flashDuration })
      .set('.flash-5', { opacity: 0 })

      // Terminal Clear
      .set('.terminal-prompt', { opacity: 1 })
      .to({}, { duration: 0.3 })
      .set('.terminal-prompt', { opacity: 0 })

      // The Scanner / Cinematic Lift
      .set(containerRef.current, { 
        borderBottom: '2px solid #10B981', 
        boxShadow: '0 20px 40px -10px rgba(16, 185, 129, 0.8)' 
      })
      .to(containerRef.current, {
        yPercent: -100,
        ease: "power4.inOut",
        duration: 1.2
      });

  }, { dependencies: [isEntered, prefersReducedMotion], scope: containerRef });

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
      audioRef.current.muted = newVolume === 0;
      setIsMuted(newVolume === 0);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const newMutedState = !isMuted;
      audioRef.current.muted = newMutedState;
      setIsMuted(newMutedState);
      
      if (!newMutedState && volume === 0) {
        setVolume(0.05);
        audioRef.current.volume = 0.05;
      }
      
      if (audioRef.current.paused && !newMutedState) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <>
      <audio
        ref={emergencyAudioRef}
        src="/sounds/preloader-emergency.mp3"
        loop
        preload="auto"
      />
      <audio
        ref={audioRef}
        src="/audio/bg-track.mp3"
        loop
        preload="auto"
      />

      {!isUnmounted && (
        <div 
          ref={containerRef}
          className="fixed inset-0 z-[9999] bg-black cursor-pointer overflow-hidden will-change-transform"
          onClick={handleEnter}
        >
          {/* Logs Background Container */}
          <div 
            ref={logsContainerRef}
            className="absolute inset-0 pointer-events-none select-none flex flex-col overflow-hidden opacity-20"
          >
            {/* Inner div to apply the transform to for infinite scroll. We duplicate the logs to make it loop seamlessly */}
            <div 
              ref={logsInnerRef}
              className="will-change-transform flex flex-col text-zinc-700 font-mono text-xs md:text-sm blur-[1px]"
            >
              {[...logs, ...logs].map((log, index) => (
                <div key={index} className="whitespace-nowrap px-4 py-0.5">
                  {log}
                </div>
              ))}
            </div>
          </div>

          {/* Central Flash Texts Container */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center mix-blend-difference z-[10000] overflow-hidden">
            <h2 className="flash-1 absolute text-white font-heading text-[12vw] font-black uppercase tracking-tighter opacity-0 select-none">
              LUDWIN
            </h2>
            <h2 className="flash-2 absolute text-white font-heading text-[12vw] font-black uppercase tracking-tighter opacity-0 select-none">
              REYES
            </h2>
            <h2 className="flash-3 absolute text-white font-heading text-[12vw] font-black uppercase tracking-tighter opacity-0 select-none">
              SUAREZ
            </h2>
            <h2 className="flash-4 absolute text-white font-heading text-[12vw] font-black uppercase tracking-tighter opacity-0 select-none">
              SOFTWARE
            </h2>
            <h2 className="flash-5 absolute text-white font-heading text-[12vw] font-black uppercase tracking-tighter opacity-0 select-none">
              ENGINEER
            </h2>
            <h2 className="terminal-prompt absolute text-emerald-500 font-mono text-xl sm:text-2xl font-bold opacity-0">
              &gt; SYSTEM_REBOOT_SUCCESSFUL_
            </h2>
          </div>

          {/* Central CTA - Initializer */}
          {!isInitialized && (
            <div className="absolute inset-0 bg-black z-[20000] flex items-center justify-center p-4">
               <motion.div
                 animate={!prefersReducedMotion ? { opacity: [1, 0, 1] } : { opacity: 1 }}
                 transition={{ repeat: Infinity, duration: 1 }}
                 className="pointer-events-auto border border-white/20 bg-black/50 backdrop-blur-sm px-6 py-3 cursor-pointer hover:bg-white/10 transition-colors hover:border-white/50 text-center"
                 onClick={handleInitialize}
               >
                 <span className="text-zinc-300 font-mono text-sm sm:text-base tracking-widest uppercase">
                   {'> [ INITIALIZE_SYSTEM ]_'}
                 </span>
               </motion.div>
            </div>
          )}

          {/* Central CTA - FATAL ERROR */}
          {isInitialized && !isEntered && (
            <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                animate={!prefersReducedMotion ? { opacity: [1, 0, 1] } : { opacity: 1 }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="cta-container pointer-events-auto relative z-10 px-4 sm:px-6 py-3 border border-red-500/50 bg-black/80 backdrop-blur-md text-red-500 font-mono text-sm sm:text-base font-bold tracking-widest uppercase hover:bg-red-500/10 hover:border-red-500 transition-colors shadow-[0_0_20px_rgba(239,68,68,0.4)] text-left"
              >
                <span className="whitespace-pre-wrap block leading-relaxed">
                  {'> FATAL_ERROR: KERNEL_PANIC\n> SYSTEM_HALTED\n> [ CLICK_TO_INITIATE_RECOVERY ]_'}
                </span>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Persistent Audio Controller */}
      {showAudioController && (
        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 0.5 }}
           className="group fixed bottom-6 left-6 z-[9998] flex items-center backdrop-blur-md bg-zinc-900/80 border border-zinc-800 rounded-full h-10 px-3 shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all duration-300"
        >
          <button
            onClick={toggleMute}
            className="flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            aria-label={isMuted ? "Activar sonido" : "Silenciar"}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-zinc-400" />
            ) : (
              <motion.div 
                animate={{ scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] }} 
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              >
                <Volume2 className="w-5 h-5 text-emerald-400" />
              </motion.div>
            )}
          </button>
          
          <div className="w-0 opacity-0 overflow-hidden group-hover:w-20 sm:group-hover:w-24 group-hover:opacity-100 group-hover:ml-3 transition-all duration-300 ease-out flex items-center">
            <input
              type="range"
              min="0"
              max="0.05"
              step="0.001"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full h-1 accent-emerald-500 bg-zinc-800 rounded-full cursor-pointer appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-emerald-500 [&::-webkit-slider-thumb]:rounded-full"
            />
          </div>
        </motion.div>
      )}
    </>
  );
}

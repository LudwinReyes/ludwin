'use client';

import React, { useRef, useState } from 'react';
import { motion, useSpring, useTransform, useMotionValue } from 'motion/react';
import Link from 'next/link';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '@/context/AudioContext';

interface MagneticProps {
  children: React.ReactElement;
  intensity?: number;
  onHover?: () => void;
  onClick?: () => void;
}

function Magnetic({ children, intensity = 0.5, onHover, onClick }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150, mass: 0.1 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    x.set(middleX * intensity);
    y.set(middleY * intensity);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={onHover}
      onClick={onClick}
      onMouseLeave={reset}
      animate={{ x: 0, y: 0 }}
      style={{ x: springX, y: springY }}
      className="relative flex items-center justify-center cursor-pointer"
    >
      {children}
    </motion.div>
  );
}

export default function Navbar() {
  const { isMuted, toggleMute, playHover, playClick } = useAudio();
  const links = [
    { name: '// Experiencia', href: '#experiencia' },
    { name: '// Stack', href: '#stack' },
    { name: '// Contacto', href: '#contacto' },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} // custom spring-like ease
      className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-fit px-4 flex gap-4"
    >
      <nav className="flex items-center gap-2 sm:gap-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-4 sm:px-8 py-3 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
        {links.map((link) => (
          <Magnetic key={link.name} intensity={0.2} onHover={playHover} onClick={playClick}>
            <Link
              href={link.href}
              className="text-xs sm:text-sm font-mono text-zinc-400 hover:text-emerald-400 transition-colors duration-300"
            >
              {link.name}
            </Link>
          </Magnetic>
        ))}
      </nav>

      {/* Audio Toggle */}
      <nav className="flex items-center bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-4 py-3 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
        <Magnetic intensity={0.3} onHover={playHover} onClick={() => { playClick(); toggleMute(); }}>
          <button className="text-zinc-400 hover:text-emerald-400 transition-colors duration-300">
             {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </Magnetic>
      </nav>
    </motion.header>
  );
}

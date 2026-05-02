'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Github, Linkedin } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-8 text-zinc-600 border-t border-white/5 relative z-10 px-4">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="text-xs sm:text-sm font-mono flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          <span>© {currentYear} Ludwin Reyes Suarez. // System online.</span>
        </div>

        <div className="flex items-center gap-6">
          <motion.div whileHover={{ scale: 1.1, color: '#38bdf8' }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 400, damping: 10 }}>
            <Link href="https://github.com/LudwinReyes" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-sky-400">
              <span className="sr-only">GitHub</span>
              <Github className="w-5 h-5" />
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.1, color: '#0ea5e9' }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 400, damping: 10 }}>
            <Link href="https://www.linkedin.com/in/ludwin-reyes-suarez-51124a1bb/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-blue-500">
              <span className="sr-only">LinkedIn</span>
              <Linkedin className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>

      </div>
    </footer>
  );
}

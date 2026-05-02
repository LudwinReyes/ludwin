'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'motion/react';
import gsap from 'gsap';

interface Particle {
  x: number;
  y: number;
  currentX: number;
  currentY: number;
  color: string;
  char: string;
  alpha: number;
}

export default function CodeParticlePortrait() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isLoaded, setIsLoaded] = useState(false);

  const particlesRef = useRef<(Particle & { targetX: number; targetY: number; targetAlpha: number })[]>([]);
  const isHoveredRef = useRef(false);
  const transitionRef = useRef({ progress: 0 });
  const animationFrameRef = useRef<number>(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const chars = ['0', '1', '<', '>', '/', '{', '}'];

  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = new window.Image();
    img.src = '/ludwinweb.svg';
    img.onload = () => {
      initCanvas(img);
      setIsLoaded(true);
    };

    const initCanvas = (image: HTMLImageElement) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      ctx.scale(dpr, dpr);

      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;

      tempCanvas.width = rect.width;
      tempCanvas.height = rect.height;

      const scale = Math.min(rect.width / image.width, rect.height / image.height);
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      const drawX = (rect.width - drawWidth) / 2;
      const drawY = (rect.height - drawHeight) / 2;

      tempCtx.drawImage(image, drawX, drawY, drawWidth, drawHeight);

      const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imageData.data;

      const newParticles: (Particle & { targetX: number; targetY: number; targetAlpha: number })[] = [];
      const sampleSize = 6; // Optimized sample size

      for (let y = 0; y < tempCanvas.height; y += sampleSize) {
        for (let x = 0; x < tempCanvas.width; x += sampleSize) {
          const pb = (y * tempCanvas.width + x) * 4;
          if (data[pb + 3] > 50) {
            newParticles.push({
              x,
              y,
              currentX: x,
              currentY: y,
              targetX: x,
              targetY: y,
              color: `rgb(${data[pb]},${data[pb+1]},${data[pb+2]})`,
              char: chars[Math.floor(Math.random() * chars.length)],
              alpha: 1,
              targetAlpha: 1
            });
          }
        }
      }

      particlesRef.current = newParticles;
      render();
    };

    const render = () => {
      if (!canvasRef.current) return;
      const context = canvasRef.current.getContext('2d');
      if (!context) return;

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      context.clearRect(0, 0, rect.width, rect.height);
      context.font = '8px monospace';
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      const particles = particlesRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const isHovered = isHoveredRef.current;
      const progress = transitionRef.current.progress;

      let lastColor = '';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Smoothly interpolate between original and target positions
        // This replaces thousands of individual GSAP tweens
        p.currentX = p.x + (p.targetX - p.x) * progress;
        p.currentY = p.y + (p.targetY - p.y) * progress;
        p.alpha = 1 + (p.targetAlpha - 1) * progress;

        let drawX = p.currentX;
        let drawY = p.currentY;

        if (isHovered) {
          const dx = mx - drawX;
          const dy = my - drawY;
          const distSq = dx * dx + dy * dy; // Use squared distance for performance
          const maxDist = 80;
          const maxDistSq = maxDist * maxDist;

          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            const force = (maxDist - dist) / maxDist;
            drawX -= (dx / dist) * force * 15;
            drawY -= (dy / dist) * force * 15;
          }
        }

        const currentColor = isHovered ? '#10B981' : p.color;
        if (currentColor !== lastColor) {
          context.fillStyle = currentColor;
          lastColor = currentColor;
        }
        
        context.globalAlpha = p.alpha;
        context.fillText(p.char, drawX, drawY);
      }
      context.globalAlpha = 1;

      animationFrameRef.current = requestAnimationFrame(render);
    };

    const handleResize = () => initCanvas(img);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [prefersReducedMotion]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    const particles = particlesRef.current;

    // Set unique targets once
    particles.forEach((p) => {
      p.targetX = p.x + (Math.random() - 0.5) * 400;
      p.targetY = p.y + (Math.random() - 0.5) * 400;
      p.targetAlpha = Math.random() * 0.5 + 0.3;
    });

    // Single GSAP tween for the entire system
    gsap.to(transitionRef.current, {
      progress: 1,
      duration: 0.8,
      ease: 'expo.out',
      overwrite: true
    });
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    
    // Animate progress back to 0 (original positions)
    gsap.to(transitionRef.current, {
      progress: 0,
      duration: 1.2,
      ease: 'power3.inOut',
      overwrite: true
    });
    
    mouseRef.current = { x: -1000, y: -1000 };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  if (prefersReducedMotion) {
    return (
      <div className="relative w-full max-w-[500px] aspect-square mx-auto">
        <Image
          src="/ludwinweb.svg"
          alt="Ludwin Reyes Suarez"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full max-w-[500px] aspect-square mx-auto"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 pointer-events-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-opacity duration-500"
        style={{ opacity: isLoaded ? 1 : 0 }}
      />
    </div>
  );
}

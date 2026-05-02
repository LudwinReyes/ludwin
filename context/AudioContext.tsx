'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import useSound from 'use-sound';

interface AudioContextType {
  isMuted: boolean;
  masterVolume: number;
  toggleMute: () => void;
  setMasterVolume: (volume: number) => void;
  playHover: () => void;
  playClick: () => void;
  playDrop: () => void;
  playKeystroke: () => void;
  playSuccess: () => void;
  playError: () => void;
  playTerminalEntrance: () => void;
  playTerminalSuccess: () => void;
  startTyping: () => void;
  stopTyping: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [isMuted, setIsMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.5);
  // Optional interaction tracking to satisfy browsers
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const handleInteraction = () => setHasInteracted(true);
    document.addEventListener('click', handleInteraction, { once: true });
    document.addEventListener('keydown', handleInteraction, { once: true });
    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  const [playHoverSfx] = useSound('/sounds/sfx-hover.mp3', { volume: masterVolume * 0.2 });
  const [playClickSfx] = useSound('/sounds/sfx-click.mp3', { volume: masterVolume * 0.5 });
  const [playDropSfx] = useSound('/sounds/sfx-drop.mp3', { volume: masterVolume * 0.3 });
  const [playKeystrokeSfx] = useSound('/sounds/sfx-keystroke.mp3', { volume: masterVolume * 0.4 });
  const [playSuccessSfx] = useSound('/sounds/sfx-success.mp3', { volume: masterVolume * 0.6 });
  
  // Terminal specific sounds
  const [playEntradaForm] = useSound('/sounds/entrada-form.mp3', { volume: masterVolume * 0.6 });
  const [playSubidaExitosa] = useSound('/sounds/subida-exitosa.mp3', { volume: masterVolume * 0.6 });
  const [playTypingLoop, { stop: stopTypingLoop }] = useSound('/sounds/typing.mp3', { volume: masterVolume * 0.5, loop: true });
  
  // Create an error buzz if needed, or fallback to keystroke at lower pitch
  const [playErrorSfx] = useSound('/sounds/sfx-drop.mp3', { volume: masterVolume * 0.6, playbackRate: 0.5 });

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  const playSound = useCallback((playFn: () => void, name: string) => {
    console.log(`[Audio] Playing sound: ${name}`);
    if (!isMuted && hasInteracted) {
      playFn();
    }
  }, [isMuted, hasInteracted]);

  const playHover = useCallback(() => playSound(playHoverSfx, 'Hover'), [playSound, playHoverSfx]);
  const playClick = useCallback(() => playSound(playClickSfx, 'Click'), [playSound, playClickSfx]);
  const playDrop = useCallback(() => playSound(playDropSfx, 'Drop'), [playSound, playDropSfx]);
  const playKeystroke = useCallback(() => playSound(playKeystrokeSfx, 'Keystroke'), [playSound, playKeystrokeSfx]);
  const playSuccess = useCallback(() => playSound(playSuccessSfx, 'Success'), [playSound, playSuccessSfx]);
  const playError = useCallback(() => playSound(playErrorSfx, 'Error'), [playSound, playErrorSfx]);

  const playTerminalEntrance = useCallback(() => playSound(playEntradaForm, 'Entrada Form'), [playSound, playEntradaForm]);
  const playTerminalSuccess = useCallback(() => playSound(playSubidaExitosa, 'Subida Exitosa'), [playSound, playSubidaExitosa]);
  
  const startTyping = useCallback(() => {
    if (!isMuted && hasInteracted) {
      console.log(`[Audio] Starting typing loop`);
      playTypingLoop();
    }
  }, [isMuted, hasInteracted, playTypingLoop]);
  
  const stopTyping = useCallback(() => {
    console.log(`[Audio] Stopping typing loop`);
    stopTypingLoop();
  }, [stopTypingLoop]);

  const value = React.useMemo(() => ({
    isMuted,
    masterVolume,
    toggleMute,
    setMasterVolume,
    playHover,
    playClick,
    playDrop,
    playKeystroke,
    playSuccess,
    playError,
    playTerminalEntrance,
    playTerminalSuccess,
    startTyping,
    stopTyping,
  }), [
    isMuted,
    masterVolume,
    toggleMute,
    setMasterVolume,
    playHover,
    playClick,
    playDrop,
    playKeystroke,
    playSuccess,
    playError,
    playTerminalEntrance,
    playTerminalSuccess,
    startTyping,
    stopTyping,
  ]);

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}

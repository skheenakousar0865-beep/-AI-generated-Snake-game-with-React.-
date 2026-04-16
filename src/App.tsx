import React from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

export default function App() {
  return (
    <div className="flex flex-col h-screen bg-bg text-text-main font-sans overflow-hidden">
      <header className="h-16 px-8 flex items-center justify-between border-b border-white/5 bg-surface/80 backdrop-blur-md shrink-0">
        <div className="font-extrabold text-xl tracking-[0.1em] text-neon-blue uppercase">
          NEON SYNTH // OS
        </div>
        <div className="px-3 py-1 rounded-full text-xs bg-neon-green/10 border border-neon-green text-neon-green font-mono">
          ENGINE ACTIVE: 60FPS
        </div>
      </header>

      <main className="flex-1 flex flex-col xl:flex-row gap-6 p-6 overflow-hidden">
        <div className="flex-1 flex justify-center items-center min-h-0">
          <SnakeGame />
        </div>
        
        <div className="w-full xl:w-80 shrink-0 flex flex-col gap-6 overflow-y-auto">
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}

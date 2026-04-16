import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "Cybernetic Horizon", artist: "AI Gen - Alpha", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "Neon Grid Runner", artist: "AI Gen - Beta", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "Digital Afterglow", artist: "AI Gen - Gamma", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <div className="w-full bg-surface rounded-2xl p-5 border border-white/5 flex flex-col">
      <span className="text-xs uppercase text-text-dim tracking-[0.15em] mb-4 block">Music Queue</span>
      
      <div className="flex flex-col gap-2">
        {TRACKS.map((track, idx) => (
          <div 
            key={track.id}
            onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
              idx === currentTrackIndex 
                ? 'bg-neon-pink/10 border border-neon-pink/20' 
                : 'hover:bg-white/5 border border-transparent'
            }`}
          >
            <div className="w-10 h-10 rounded bg-gradient-to-br from-neon-pink to-neon-blue shrink-0" />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm text-text-main truncate mb-0.5">{track.title}</h4>
              <p className="text-[11px] text-text-dim truncate">{track.artist}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-5 border-t border-white/10 flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded bg-gradient-to-br from-neon-pink to-neon-blue shrink-0" />
          <div className="min-w-0">
            <h4 className="text-base text-text-main truncate mb-1">{currentTrack.title}</h4>
            <p className="text-xs text-text-dim truncate">{currentTrack.artist}</p>
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            <button onClick={skipPrev} className="text-text-main hover:text-neon-blue transition-colors">
              <SkipBack size={20} />
            </button>
            <button onClick={togglePlay} className="w-11 h-11 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform">
              {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
            </button>
            <button onClick={skipNext} className="text-text-main hover:text-neon-blue transition-colors">
              <SkipForward size={20} />
            </button>
          </div>
          
          <div className="flex items-center gap-3 w-full">
            <button onClick={() => setIsMuted(!isMuted)} className="text-text-dim hover:text-text-main">
              {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <div className="relative flex-1 h-1 bg-white/10 rounded-full">
              <input 
                type="range" 
                min="0" max="1" step="0.01" 
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div 
                className="absolute left-0 top-0 h-full bg-neon-blue rounded-full shadow-[0_0_10px_var(--color-neon-blue)] pointer-events-none"
                style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={skipNext}
        loop={false}
      />
    </div>
  );
}

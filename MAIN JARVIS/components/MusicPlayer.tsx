import React, { useState, useMemo, useEffect } from 'react';
import { Theme } from '../types.ts';
import { PlayIcon } from './icons/index.ts';

interface MusicPlayerProps {
  url: string;
  onUrlChange: (newUrl: string) => void;
  theme: Theme;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ url, onUrlChange, theme }) => {
  const [inputValue, setInputValue] = useState(url);
  const [error, setError] = useState('');
  const [isPlayerActive, setIsPlayerActive] = useState(false);

  useEffect(() => {
    setInputValue(url);
    // Deactivate player when URL changes to force reactivation for the new content
    setIsPlayerActive(false); 
  }, [url]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue && !inputValue.includes('open.spotify.com')) {
      setError('Please enter a valid Spotify URL (Playlist, Album, or Track).');
      return;
    }
    setError('');
    onUrlChange(inputValue);
  };

  const embedUrl = useMemo(() => {
    if (!url) return '';
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.hostname !== 'open.spotify.com') return '';
      const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
      if (pathParts.length === 2 && ['playlist', 'album', 'track'].includes(pathParts[0])) {
        const [type, id] = pathParts;
        const embedTheme = theme === 'minimalist' ? '1' : '0'; // 1 for light, 0 for dark
        return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=${embedTheme}`;
      }
    } catch (err) {
      console.error("Invalid Spotify URL:", err);
    }
    return '';
  }, [url, theme]);

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 bg-[var(--bg-secondary)]/30 rounded-xl border border-[var(--border-primary)] text-[var(--text-primary)]">
      <h1 className="text-3xl font-orbitron text-[var(--accent-secondary)] border-b border-[var(--border-primary)] pb-2">
        Music Player
      </h1>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
         <div className="flex gap-2">
            <input
                type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)}
                placeholder="Paste a Spotify Playlist, Album, or Track URL..."
                className="flex-grow bg-[var(--bg-tertiary)]/70 border border-[var(--border-primary)] rounded-md px-4 py-2 text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] transition-all duration-300 font-mono"
            />
            <button
                type="submit"
                className="bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white font-bold py-2 px-4 rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
            >
                Load
            </button>
         </div>
         {error && <p className="text-sm text-[var(--accent-danger)] pl-1">{error}</p>}
      </form>
      
      <div className="flex-grow rounded-lg overflow-hidden bg-black/20 relative">
        {embedUrl ? (
          <>
            {!isPlayerActive && (
              <div 
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm cursor-pointer group z-10"
                onClick={() => setIsPlayerActive(true)}
              >
                <div className="w-24 h-24 rounded-full bg-[var(--accent-primary)]/50 group-hover:bg-[var(--accent-primary)]/80 flex items-center justify-center transition-all duration-300 transform group-hover:scale-110">
                    <PlayIcon className="w-12 h-12 text-white" />
                </div>
                <p className="mt-4 font-semibold text-lg text-white">Click to Load Player</p>
                <p className="text-sm text-[var(--text-secondary)]">Browser security requires your interaction to start music.</p>
              </div>
            )}
            {isPlayerActive && (
              <iframe
                key={embedUrl}
                style={{ borderRadius: '12px' }}
                src={embedUrl}
                width="100%"
                height="100%"
                allowFullScreen
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title="Spotify Music Player"
              ></iframe>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4">
            <p className="text-[var(--text-muted)] text-center">
              {url ? 'Could not load player. Please check if the URL is a valid public Spotify Playlist, Album, or Track.' : 'Please paste a Spotify URL above to begin.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicPlayer;
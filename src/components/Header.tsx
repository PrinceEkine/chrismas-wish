import React from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';

interface HeaderProps {
  isPlaying: boolean;
  onToggleAudio: () => void;
  showReplay: boolean;
  onReplay: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isPlaying,
  onToggleAudio,
  showReplay,
  onReplay,
}) => {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <button
          type="button"
          onClick={onReplay}
          className="font-display text-lg font-medium tracking-wide text-[#FAF5EB]/95 transition-colors duration-200 hover:text-[#F0D9A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Return to welcome screen"
        >
          Christmas Wishes
        </button>

        <div className="flex items-center gap-3 shrink-0">
          {showReplay && (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9B56F]/25 bg-[#041A13]/85 px-4 text-xs font-medium tracking-wide text-[#FAF5EB]/90 transition-all duration-200 hover:border-[#D9B56F]/60 hover:text-[#F0D9A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-medium tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] whitespace-nowrap shrink-0 cursor-pointer ${
              isPlaying
                ? 'border-[#D9B56F]/65 bg-[#D9B56F]/18 text-[#F5E2B8]'
                : 'border-[#D9B56F]/25 bg-[#041A13]/85 text-[#FAF5EB]/85 hover:border-[#D9B56F]/55 hover:text-[#FAF5EB]'
            }`}
            aria-label={isPlaying ? 'Mute Christmas music' : 'Play Christmas music'}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isPlaying ? 'Music On' : 'Music Off'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

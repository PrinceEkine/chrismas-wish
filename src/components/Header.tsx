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
    <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-[#041A13]/85 to-transparent">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-6 sm:px-8">
        <button
          type="button"
          onClick={onReplay}
          className="font-display text-base font-medium tracking-wide text-[#FAF5EB]/95 transition-colors duration-200 hover:text-[#F0D9A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] whitespace-nowrap shrink-0 cursor-pointer sm:text-lg"
          aria-label="Return to welcome screen"
        >
          Christmas Wishes
        </button>

        <div className="flex items-center gap-2 shrink-0 sm:gap-3">
          {showReplay && (
            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay experience"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9B56F]/25 bg-[#041A13]/90 px-3 text-xs font-medium tracking-wide text-[#FAF5EB]/90 transition-all duration-200 hover:border-[#D9B56F]/60 hover:text-[#F0D9A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] whitespace-nowrap shrink-0 cursor-pointer sm:h-10 sm:gap-2 sm:px-4"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] whitespace-nowrap shrink-0 cursor-pointer sm:h-10 sm:gap-2 sm:px-4 ${
              isPlaying
                ? 'border-[#D9B56F]/65 bg-[#D9B56F]/18 text-[#F5E2B8]'
                : 'border-[#D9B56F]/25 bg-[#041A13]/90 text-[#FAF5EB]/85 hover:border-[#D9B56F]/55 hover:text-[#FAF5EB]'
            }`}
            aria-label={isPlaying ? 'Mute Christmas music' : 'Play Christmas music'}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isPlaying ? 'Music On' : 'Music Off'}</span>
            <span className="sm:hidden">{isPlaying ? 'On' : 'Off'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

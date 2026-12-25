import React, { useState } from 'react';
import { ASSETS } from '../data/messages';
import { ChristmasTree3D } from './ChristmasTree3D';

interface WelcomeScreenProps {
  onOpenSurprise: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onOpenSurprise }) => {
  const [heroLoaded, setHeroLoaded] = useState(true);

  return (
    <section
      className="relative flex min-h-svh w-full items-center overflow-hidden pt-16 pb-10 sm:pt-20 sm:pb-12"
      aria-label="Christmas Welcome"
    >
      {/* Full-bleed dark emerald salon backdrop */}
      {heroLoaded && (
        <img
          src={ASSETS.heroTree}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setHeroLoaded(false)}
          className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-center opacity-32"
        />
      )}

      {/* Measured contrast gradient scrim keeping dark emerald harmony */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 72% 46%, rgba(217,181,111,0.16), transparent 44%), linear-gradient(108deg, rgba(4,26,19,0.96) 0%, rgba(4,26,19,0.88) 48%, rgba(4,26,19,0.72) 100%)',
        }}
      />

      <div className="relative z-20 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-4 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-8">
        {/* Left column: Focal editorial typography */}
        <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
          <p className="animate-fade-in-up text-[11px] font-medium uppercase tracking-[0.22em] text-[#E6C885] sm:text-xs sm:tracking-[0.26em]">
            Season of Warmth · December 2026
          </p>

          <h1
            className="animate-fade-in-up mt-3.5 font-display font-medium leading-[1.09] tracking-[-0.015em] text-[#FAF5EB] sm:mt-5"
            style={{
              fontSize: 'clamp(2.05rem, 4.8vw, 4.25rem)',
              animationDelay: '100ms',
            }}
          >
            A Little Christmas Surprise, Just for You ❤️
          </h1>

          <p
            className="animate-fade-in-up mt-4 max-w-xl text-[15px] leading-relaxed text-[#E3DDD0]/90 sm:mt-6 sm:text-lg"
            style={{ animationDelay: '220ms' }}
          >
            Because some people make life more beautiful simply by being part of it. I have
            something special for you this Christmas.
          </p>

          <div
            className="animate-fade-in-up mt-7 flex w-full flex-col items-center gap-4 sm:mt-10 sm:w-auto sm:flex-row lg:items-start"
            style={{ animationDelay: '340ms' }}
          >
            <button
              type="button"
              onClick={onOpenSurprise}
              className="animate-glow-pulse group relative inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-full border border-[#F0D9A8]/70 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-5 py-3 text-center text-[13px] font-semibold leading-snug tracking-wide text-[#17120A] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#F0D390] hover:to-[#D4AA5B] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D9A8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#041A13] sm:min-h-[54px] sm:w-auto sm:max-w-none sm:px-8 sm:py-3.5 sm:text-sm cursor-pointer"
            >
              Open Your Christmas Surprise 🎁
            </button>
          </div>
        </div>

        {/* Right column: Interactive 3D WebGL Christmas Tree */}
        <div
          className="animate-soft-fade order-1 flex flex-col items-center lg:order-2 lg:col-span-6"
          style={{ animationDelay: '160ms' }}
        >
          <div className="relative w-full max-w-[360px] sm:max-w-[460px] lg:max-w-none">
            {/* Soft warm halo behind the 3D tree */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-12 top-8 rounded-full opacity-55"
              style={{
                background:
                  'radial-gradient(circle, rgba(217,181,111,0.22) 0%, rgba(16,81,55,0.12) 45%, transparent 72%)',
              }}
            />
            <ChristmasTree3D heightClass="h-[290px] sm:h-[440px] lg:h-[560px]" />
            <p className="mt-1 text-center text-[10px] tracking-[0.2em] text-[#D9B56F]/75 uppercase sm:text-xs">
              Drag to turn the tree
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

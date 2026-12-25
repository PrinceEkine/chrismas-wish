import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ORDINARY_WISH_VARIATIONS } from '../data/messages';
import { hashName } from '../lib/recognition';
import { ChristmasTree3D } from './ChristmasTree3D';
import { InteractiveLounge } from './InteractiveLounge';

interface OrdinaryExperienceProps {
  recipientName: string;
  onReplay: () => void;
}

export const OrdinaryExperience: React.FC<OrdinaryExperienceProps> = ({
  recipientName,
  onReplay,
}) => {
  const initialIndex = hashName(recipientName) % ORDINARY_WISH_VARIATIONS.length;
  const [variationIndex, setVariationIndex] = useState(initialIndex);

  const variation = ORDINARY_WISH_VARIATIONS[variationIndex];

  const handleNextVariation = () => {
    setVariationIndex((prev) => (prev + 1) % ORDINARY_WISH_VARIATIONS.length);
  };

  return (
    <div className="relative min-h-svh w-full pt-24 pb-12">
      {/* Rich emerald ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 75% 22%, rgba(217,181,111,0.14), transparent 46%), radial-gradient(circle at 18% 70%, rgba(16,81,55,0.28), transparent 50%), #041A13',
        }}
      />

      <section
        aria-label="Personalized Christmas Greeting"
        className="relative z-20 mx-auto max-w-6xl px-6 sm:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Personalized editorial greeting */}
          <div className="animate-fade-in-up lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B56F]">
              {variation.tagline}
            </p>
            <h1
              className="mt-4 font-display font-medium leading-[1.1] text-[#FAF5EB]"
              style={{ fontSize: 'clamp(2.35rem, 4.6vw, 4rem)' }}
            >
              Merry Christmas, {recipientName}! 🎄
            </h1>

            <div className="mt-7 space-y-5 font-display text-xl leading-[1.72] text-[#EBE4D6] sm:text-[1.4rem]">
              {variation.paragraphs.map((p, i) => (
                <p key={`${variation.id}-${i}`}>{p}</p>
              ))}
            </div>

            <p className="mt-7 font-display text-2xl font-medium italic text-[#F0D9A8] sm:text-[1.65rem]">
              {variation.closing}
            </p>

            {/* Clean unboxed typographic blessings grid (zero pills!) */}
            <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#D9B56F]/22 pt-6 sm:grid-cols-3">
              {variation.blessings.map((blessing) => (
                <div
                  key={blessing}
                  className="text-xs font-medium tracking-wide text-[#E3DDD0]/90 sm:text-sm"
                >
                  <span className="mr-2 text-[#D9B56F]" aria-hidden="true">
                    ·
                  </span>
                  {blessing}
                </div>
              ))}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleNextVariation}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D9B56F]/35 bg-[#07241B] px-5 py-2 text-xs font-medium tracking-wide text-[#F0D9A8] transition-all hover:border-[#D9B56F] hover:bg-[#0D382A] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read Another Blessing</span>
              </button>
            </div>
          </div>

          {/* Right: Interactive 3D Christmas Tree */}
          <div className="animate-soft-fade lg:col-span-5">
            <div className="mx-auto max-w-[420px]">
              <ChristmasTree3D heightClass="h-[360px] sm:h-[440px] lg:h-[500px]" />
              <p className="mt-1 text-center text-[11px] uppercase tracking-[0.2em] text-[#D9B56F]/70">
                Drag to turn the tree
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Gifts, Ornaments, Wish Book, Card Downloader & Share */}
      <InteractiveLounge
        recipientName={recipientName}
        onReplay={onReplay}
        isSpecial={false}
      />
    </div>
  );
};

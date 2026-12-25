import React, { useState, useEffect, useMemo } from 'react';
import { Heart, ChevronDown } from 'lucide-react';
import {
  ASSETS,
  SPECIAL_LETTER_TITLE,
  SPECIAL_LETTER_PARAGRAPHS,
  SPECIAL_LETTER_CLOSING_BOLD,
  SPECIAL_LETTER_SIGNATURE,
  SPECIAL_FINAL_SURPRISE_TITLE,
  SPECIAL_FINAL_SURPRISE_PARAGRAPHS,
} from '../data/messages';
import { holidayAudio } from '../lib/audio';
import { ChristmasTree3D } from './ChristmasTree3D';
import { PerspectiveCard3D } from './PerspectiveCard3D';
import { InteractiveLounge } from './InteractiveLounge';

interface SpecialExperienceProps {
  enteredName: string;
  onReplay: () => void;
}

type SpecialPhase = 'intro-1' | 'intro-2' | 'envelope' | 'opening' | 'letter';

export const SpecialExperience: React.FC<SpecialExperienceProps> = ({
  enteredName,
  onReplay,
}) => {
  const [phase, setPhase] = useState<SpecialPhase>('intro-1');
  const [envelopeImgOk, setEnvelopeImgOk] = useState(true);
  const [showFullLetter, setShowFullLetter] = useState(false);
  const [revealedChars, setRevealedChars] = useState(0);
  const [showFinalSurprise, setShowFinalSurprise] = useState(false);

  const fullTextLength = useMemo(
    () =>
      SPECIAL_LETTER_PARAGRAPHS.reduce((sum, p) => sum + p.length, 0) +
      SPECIAL_LETTER_CLOSING_BOLD.length +
      SPECIAL_LETTER_SIGNATURE.length,
    []
  );

  // Staged cinematic intro transition
  useEffect(() => {
    if (phase === 'intro-1') {
      const t = window.setTimeout(() => setPhase('intro-2'), 2600);
      return () => clearTimeout(t);
    }
    if (phase === 'intro-2') {
      const t = window.setTimeout(() => setPhase('envelope'), 2800);
      return () => clearTimeout(t);
    }
    if (phase === 'opening') {
      const t = window.setTimeout(() => setPhase('letter'), 900);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Smooth progressive typing / letter reveal animation
  useEffect(() => {
    if (phase !== 'letter' || showFullLetter) return;
    if (revealedChars >= fullTextLength) {
      setShowFullLetter(true);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealedChars(fullTextLength);
      setShowFullLetter(true);
      return;
    }

    const timer = window.setInterval(() => {
      setRevealedChars((prev) => {
        const next = prev + 6;
        if (next >= fullTextLength) {
          window.clearInterval(timer);
          setShowFullLetter(true);
          return fullTextLength;
        }
        return next;
      });
    }, 34);

    return () => window.clearInterval(timer);
  }, [phase, showFullLetter, revealedChars, fullTextLength]);

  const handleOpenEnvelope = () => {
    holidayAudio.playUnwrap();
    setPhase('opening');
  };

  const handleRevealFinalSurprise = () => {
    holidayAudio.playUnwrap();
    setShowFinalSurprise(true);
    window.setTimeout(() => {
      document
        .getElementById('final-surprise-message')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  // Helper to slice each paragraph according to progressive typing count
  const renderProgressiveLetter = () => {
    let budget = showFullLetter ? fullTextLength : revealedChars;
    const elements: React.ReactNode[] = [];

    for (let i = 0; i < SPECIAL_LETTER_PARAGRAPHS.length; i++) {
      if (budget <= 0) break;
      const para = SPECIAL_LETTER_PARAGRAPHS[i];
      const shown = para.slice(0, budget);
      budget -= para.length;
      const isShortThankYou = para === 'Thank you.';
      const isTypingHere = !showFullLetter && shown.length < para.length;

      elements.push(
        <p
          key={i}
          className={
            i === 0
              ? 'font-display text-2xl font-semibold text-[#1F1A14] sm:text-3xl'
              : isShortThankYou
                ? 'font-display text-2xl font-semibold italic text-[#7A1E24] sm:text-4xl py-1'
                : 'font-display text-[1.12rem] leading-[1.7] text-[#2A231B] sm:text-[1.34rem] sm:leading-[1.78]'
          }
        >
          {shown}
          {isTypingHere && (
            <span
              className="animate-cursor ml-0.5 inline-block h-5 w-[1.5px] translate-y-0.5 bg-[#961D26]"
              aria-hidden="true"
            />
          )}
        </p>
      );
    }

    if (budget > 0) {
      const shownClosing = SPECIAL_LETTER_CLOSING_BOLD.slice(0, budget);
      budget -= SPECIAL_LETTER_CLOSING_BOLD.length;
      const isTypingClosing = !showFullLetter && shownClosing.length < SPECIAL_LETTER_CLOSING_BOLD.length;
      elements.push(
        <p
          key="closing-bold"
          className="pt-3 font-display text-2xl font-semibold text-[#1F1A14] sm:text-[1.7rem]"
        >
          {shownClosing}
          {isTypingClosing && (
            <span
              className="animate-cursor ml-0.5 inline-block h-5 w-[1.5px] translate-y-0.5 bg-[#961D26]"
              aria-hidden="true"
            />
          )}
        </p>
      );
    }

    if (budget > 0) {
      const shownSig = SPECIAL_LETTER_SIGNATURE.slice(0, budget);
      elements.push(
        <p
          key="signature"
          className="font-display text-xl italic text-[#5C4422] sm:text-2xl"
        >
          {shownSig}
        </p>
      );
    }

    return elements;
  };

  // Phase 1 & 2: Staged romantic transition screens
  if (phase === 'intro-1' || phase === 'intro-2') {
    return (
      <section
        className="relative flex min-h-svh w-full items-center justify-center px-6 py-24 text-center"
        aria-live="polite"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(217,181,111,0.16), transparent 50%), radial-gradient(circle at 50% 80%, rgba(150,29,38,0.18), transparent 48%), #041A13',
          }}
        />
        <div className="relative z-20 mx-auto max-w-2xl">
          {phase === 'intro-1' ? (
            <div key="intro-1" className="animate-fade-in-up space-y-6">
              <Heart
                className="mx-auto h-7 w-7 text-[#D9B56F]"
                fill="rgba(217,181,111,0.22)"
                aria-hidden="true"
              />
              <h1
                className="font-display font-medium leading-[1.18] text-[#FAF5EB]"
                style={{ fontSize: 'clamp(2.15rem, 4.5vw, 3.6rem)' }}
              >
                Well... This Christmas surprise is a little different. ❤️
              </h1>
              <button
                type="button"
                onClick={() => setPhase('intro-2')}
                className="mt-4 text-xs uppercase tracking-[0.22em] text-[#D9B56F]/85 underline-offset-4 hover:underline cursor-pointer"
              >
                Continue
              </button>
            </div>
          ) : (
            <div key="intro-2" className="animate-fade-in-up space-y-6">
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#D9B56F]">
                For Someone Truly Cherished
              </p>
              <h1
                className="font-display font-medium italic leading-[1.2] text-[#FAF5EB]"
                style={{ fontSize: 'clamp(2.1rem, 4.3vw, 3.5rem)' }}
              >
                Some people deserve more than an ordinary Christmas wish.
              </h1>
              <button
                type="button"
                onClick={() => setPhase('envelope')}
                className="mt-4 text-xs uppercase tracking-[0.22em] text-[#D9B56F]/85 underline-offset-4 hover:underline cursor-pointer"
              >
                Open the envelope
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Phase 3: Interactive 3D Envelope Reveal
  if (phase === 'envelope' || phase === 'opening') {
    return (
      <section
        className="relative flex min-h-svh w-full items-center justify-center px-6 py-24"
        aria-label="Personal Christmas Letter Envelope"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(217,181,111,0.18), transparent 52%), radial-gradient(circle at 25% 75%, rgba(150,29,38,0.14), transparent 46%), #041A13',
          }}
        />

        <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center text-center animate-fade-in-up">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B56F]">
            A Private Letter
          </p>
          <h2
            className="mt-3 font-display font-medium text-[#FAF5EB]"
            style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.9rem)' }}
          >
            Sealed Just for You, {enteredName || 'My Special Person'}
          </h2>

          {/* Interactive 3D Envelope */}
          <div className="mt-10 w-full max-w-lg" style={{ perspective: '1200px' }}>
            <PerspectiveCard3D maxTilt={6} showGlare={true} className="rounded-3xl">
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className={`group relative block w-full overflow-hidden rounded-3xl border border-[#D9B56F]/45 bg-[#08261D] shadow-[0_36px_90px_rgba(0,0,0,0.58)] transition-all duration-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D9A8] cursor-pointer ${
                  phase === 'opening' ? 'scale-105 opacity-0 -translate-y-4' : 'animate-float-slow'
                }`}
                aria-label="Open your sealed Christmas letter"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  {envelopeImgOk ? (
                    <img
                      src={ASSETS.envelopeSeal}
                      alt="Warm ivory cotton envelope sealed with crimson ribbon and golden wax seal"
                      referrerPolicy="no-referrer"
                      onError={() => setEnvelopeImgOk(false)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FBF4E4] to-[#E9DAC0]">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D9B56F] text-2xl text-[#4B2F0C]">
                        ❤
                      </div>
                    </div>
                  )}

                  {/* Soft bottom scrim with gentle call to open */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#041A13]/92 via-[#041A13]/45 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-5 flex flex-col items-center">
                    <span className="font-display text-lg italic tracking-wide text-[#FAF5EB]">
                      Break the wax seal to read
                    </span>
                  </div>
                </div>
              </button>
            </PerspectiveCard3D>
          </div>

          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="animate-glow-pulse mt-8 inline-flex min-h-[52px] w-full max-w-xs items-center justify-center gap-2 rounded-full border border-[#F0D9A8]/75 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-6 py-3 text-center text-[13px] font-semibold leading-snug tracking-wide text-[#17120A] transition-all duration-200 hover:-translate-y-0.5 sm:mt-9 sm:min-h-[54px] sm:w-auto sm:max-w-none sm:px-9 sm:py-3.5 sm:text-sm cursor-pointer"
          >
            <span>Open Your Letter ❤️</span>
          </button>
        </div>
      </section>
    );
  }

  // Phase 4: The Letter + Final Surprise + Animated Dedicated Card + Interactive Lounge
  return (
    <div className="relative min-h-svh w-full pt-24 pb-12">
      {/* Subtle warm ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(217,181,111,0.14), transparent 46%), radial-gradient(circle at 80% 70%, rgba(150,29,38,0.12), transparent 50%), #041A13',
        }}
      />

      <article className="relative z-20 mx-auto max-w-3xl px-4 sm:px-8">
        {/* Letter parchment container */}
        <div className="animate-fade-in-up parchment-texture relative overflow-hidden rounded-3xl border border-[#D9B56F]/55 px-5 py-9 shadow-[0_38px_100px_rgba(0,0,0,0.52)] sm:px-14 sm:py-16">
          {/* Fine antique inner border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[#B38E47]/28 sm:inset-5"
          />

          <div className="relative">
            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#7D5E26]">
                A Christmas Letter · December 2026
              </p>
              <h1
                className="mt-4 font-display font-semibold leading-[1.16] text-[#1F1A14]"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
              >
                {SPECIAL_LETTER_TITLE}
              </h1>
              <div className="mx-auto my-7 h-px w-20 bg-[#B38E47]/55" aria-hidden="true" />
            </div>

            {/* Letter body prose */}
            <div className="mx-auto max-w-2xl space-y-6 text-left">
              {renderProgressiveLetter()}
            </div>

            {/* Quiet skip-typing button while revealing */}
            {!showFullLetter && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setRevealedChars(fullTextLength);
                    setShowFullLetter(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#7D5E26] underline-offset-4 transition-colors hover:text-[#1F1A14] hover:underline cursor-pointer"
                >
                  <span>Reveal full letter</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Button to reveal second emotional surprise */}
        <div className="mt-10 text-center sm:mt-12">
          {!showFinalSurprise && (
            <button
              type="button"
              onClick={handleRevealFinalSurprise}
              className="animate-glow-pulse inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-full border border-[#F0D9A8]/75 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-6 py-3.5 text-center text-[13px] font-semibold leading-snug tracking-wide text-[#17120A] transition-all duration-200 hover:-translate-y-0.5 sm:min-h-[56px] sm:w-auto sm:max-w-none sm:px-9 sm:py-4 sm:text-sm cursor-pointer"
            >
              There&apos;s One More Thing... ❤️
            </button>
          )}
        </div>

        {/* Second Emotional Message + Dedicated Animated 3D Card */}
        {showFinalSurprise && (
          <div id="final-surprise-message" className="mt-10 space-y-10 sm:mt-12 sm:space-y-12 animate-fade-in-up">
            <div className="rounded-3xl border border-[#D9B56F]/35 bg-gradient-to-b from-[#0A3024] to-[#061F17] px-5 py-9 text-center shadow-[0_28px_80px_rgba(0,0,0,0.45)] sm:px-14 sm:py-16">
              <Heart
                className="mx-auto h-7 w-7 text-[#E6C57D]"
                fill="rgba(217,181,111,0.28)"
                aria-hidden="true"
              />
              <h2
                className="mt-4 font-display font-medium text-[#FAF5EB]"
                style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)' }}
              >
                {SPECIAL_FINAL_SURPRISE_TITLE}
              </h2>
              <div className="mx-auto my-6 h-px w-16 bg-[#D9B56F]/55" aria-hidden="true" />

              <div className="mx-auto max-w-xl space-y-5 font-display text-xl leading-[1.7] text-[#F2ECE0] sm:text-[1.45rem]">
                {SPECIAL_FINAL_SURPRISE_PARAGRAPHS.map((p, i) => (
                  <p
                    key={i}
                    className={
                      i === SPECIAL_FINAL_SURPRISE_PARAGRAPHS.length - 1
                        ? 'pt-2 text-2xl font-semibold text-[#F0D9A8] sm:text-3xl'
                        : ''
                    }
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>

            {/* Dedicated Animated Christmas Card featuring live 3D Tree */}
            <PerspectiveCard3D maxTilt={4} showGlare={true} className="rounded-3xl">
              <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl border border-[#D9B56F]/40 bg-[#051F17] p-5 shadow-[0_32px_85px_rgba(0,0,0,0.52)] sm:gap-8 sm:p-10 md:grid-cols-12">
                <div className="md:col-span-6">
                  <ChristmasTree3D
                    heightClass="h-[270px] sm:h-[360px]"
                    warmAccent={true}
                  />
                  <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#D9B56F]/70 sm:text-[11px]">
                    Drag to turn the tree
                  </p>
                </div>
                <div className="space-y-4 text-center md:col-span-6 md:text-left">
                  <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#D9B56F] sm:text-xs sm:tracking-[0.26em]">
                    Dedicated Keepsake Card
                  </p>
                  <h3 className="font-display text-3xl font-semibold leading-tight text-[#FAF5EB] sm:text-5xl">
                    Merry Christmas, My Special Person
                  </h3>
                  <p className="font-display text-xl italic leading-relaxed text-[#E9D7B2]">
                    Thank you for the laughter, the conversations, the quiet moments, and the light
                    you brought to this year.
                  </p>
                  <div className="h-px w-16 bg-[#D9B56F]/55 mx-auto md:mx-0" aria-hidden="true" />
                  <p className="text-xs uppercase tracking-[0.22em] text-[#CFC8BA]">
                    Christmas 2026 · With Genuine Love
                  </p>
                </div>
              </div>
            </PerspectiveCard3D>
          </div>
        )}
      </article>

      {/* Interactive Gifts, Ornaments, Wish Book, Card Downloader & Share */}
      <InteractiveLounge
        recipientName={enteredName || 'Tamunoala'}
        onReplay={onReplay}
        isSpecial={true}
      />
    </div>
  );
};

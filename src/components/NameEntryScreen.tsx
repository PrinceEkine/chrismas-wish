import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/messages';
import { PerspectiveCard3D } from './PerspectiveCard3D';

interface NameEntryScreenProps {
  onSubmitName: (name: string) => void;
  onBack: () => void;
}

export const NameEntryScreen: React.FC<NameEntryScreenProps> = ({
  onSubmitName,
  onBack,
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [imgOk, setImgOk] = useState(true);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 320);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      setError('Please enter your name so we can unwrap your personal wish.');
      setShakeKey((k) => k + 1);
      inputRef.current?.focus();
      return;
    }
    setError('');
    onSubmitName(cleaned);
  };

  return (
    <section
      className="relative flex min-h-svh w-full items-center justify-center px-4 py-20 sm:px-6 sm:py-24"
      aria-label="Personalize your Christmas surprise"
    >
      {/* Quiet emerald ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(217,181,111,0.12), transparent 52%), radial-gradient(circle at 20% 80%, rgba(16,80,56,0.28), transparent 50%), #041A13',
        }}
      />

      <div className="relative z-20 mx-auto w-full max-w-xl animate-fade-in-up">
        <PerspectiveCard3D maxTilt={4} showGlare={true} className="rounded-3xl">
          <div className="rounded-3xl border border-[#D9B56F]/25 bg-[#07241B]/95 px-5 py-8 text-center shadow-[0_32px_90px_rgba(0,0,0,0.48)] sm:px-12 sm:py-14">
            {/* Heirloom ornament crest */}
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[#D9B56F]/45 shadow-[0_12px_36px_rgba(0,0,0,0.4)] sm:mb-7 sm:h-24 sm:w-24">
              {imgOk ? (
                <img
                  src={ASSETS.goldOrnament}
                  alt="Emerald and gold Christmas ornament"
                  referrerPolicy="no-referrer"
                  onError={() => setImgOk(false)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F4934] to-[#062018]">
                  <span className="font-display text-3xl text-[#D9B56F]">✦</span>
                </div>
              )}
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#D9B56F] sm:text-xs sm:tracking-[0.26em]">
              Personal Invitation
            </p>

            <h2
              className="mt-3.5 font-display font-medium leading-[1.15] text-[#FAF5EB] sm:mt-4"
              style={{ fontSize: 'clamp(1.8rem, 5vw, 2.75rem)' }}
            >
              First things first... what should I call you?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#CFC8BA]">
              Your name stays right here in your browser to personalize your greeting.
            </p>

            <form
              key={shakeKey}
              onSubmit={handleSubmit}
              noValidate
              className={`mt-7 flex flex-col gap-3.5 sm:mt-8 sm:gap-4 ${error ? 'animate-shake' : ''}`}
            >
              <div className="text-left">
                <label htmlFor="visitor-name" className="sr-only">
                  Your name
                </label>
                <input
                  ref={inputRef}
                  id="visitor-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your name..."
                  autoComplete="given-name"
                  maxLength={80}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'name-error' : undefined}
                  className={`h-13 w-full rounded-full border bg-[#041912] px-4 text-center font-display text-lg text-[#FAF5EB] placeholder:text-[#98A49B] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#D9B56F]/60 sm:h-14 sm:px-6 sm:text-xl ${
                    error
                      ? 'border-[#D95B63] ring-1 ring-[#D95B63]/40'
                      : 'border-[#D9B56F]/35 hover:border-[#D9B56F]/60'
                  }`}
                />
                {error && (
                  <p
                    id="name-error"
                    role="alert"
                    className="mt-2.5 text-center text-xs font-medium text-[#F2A6AB]"
                  >
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-1.5 rounded-full border border-[#F0D9A8]/70 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-4 py-3 text-center text-[13px] font-semibold leading-snug tracking-wide text-[#17120A] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#F0D390] hover:to-[#D4AA5B] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D9A8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07241B] sm:min-h-[54px] sm:gap-2 sm:px-8 sm:py-3.5 sm:text-sm cursor-pointer"
              >
                <span>Unwrap My Christmas Surprise 🎁</span>
                <ArrowRight className="hidden h-4 w-4 shrink-0 sm:inline-block" aria-hidden="true" />
              </button>
            </form>

            <button
              type="button"
              onClick={onBack}
              className="mt-6 text-xs tracking-[0.18em] uppercase text-[#CFC8BA]/75 underline-offset-4 transition-colors hover:text-[#F0D9A8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] cursor-pointer"
            >
              Back to welcome
            </button>
          </div>
        </PerspectiveCard3D>
      </div>
    </section>
  );
};

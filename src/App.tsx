/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import { isSpecialRecipient, formatDisplayName } from './lib/recognition';
import { holidayAudio } from './lib/audio';
import { Atmosphere } from './components/Atmosphere';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { NameEntryScreen } from './components/NameEntryScreen';
import { SpecialExperience } from './components/SpecialExperience';
import { OrdinaryExperience } from './components/OrdinaryExperience';
import { OwnerWishesModal } from './components/OwnerWishesModal';

type AppStage = 'welcome' | 'name-entry' | 'special' | 'ordinary';

export default function App() {
  const [stage, setStage] = useState<AppStage>('welcome');
  const [visitorName, setVisitorName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [userMuted, setUserMuted] = useState(false);
  const [wishesInboxOpen, setWishesInboxOpen] = useState(false);

  // Stop audio cleanly on unmount
  useEffect(() => {
    return () => {
      holidayAudio.stop();
    };
  }, []);

  // Scroll smoothly to top on stage change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [stage]);

  const handleToggleAudio = useCallback(() => {
    const nowPlaying = holidayAudio.toggle();
    setIsPlaying(nowPlaying);
    setUserMuted(!nowPlaying);
  }, []);

  const handleOpenSurprise = useCallback(() => {
    // Gently begin music-box melody on first intentional gesture unless user muted it
    if (!userMuted && !holidayAudio.getPlaying()) {
      const started = holidayAudio.start();
      setIsPlaying(started);
    } else {
      holidayAudio.playChime(0);
    }
    setStage('name-entry');
  }, [userMuted]);

  const handleNameSubmit = useCallback((rawName: string) => {
    const display = formatDisplayName(rawName);
    setVisitorName(display);
    holidayAudio.playUnwrap();

    if (isSpecialRecipient(rawName)) {
      setStage('special');
    } else {
      setStage('ordinary');
    }
  }, []);

  const handleReplay = useCallback(() => {
    setVisitorName('');
    setStage('welcome');
  }, []);

  return (
    <div className="relative min-h-svh w-full overflow-x-clip bg-[#041A13] text-[#FAF5EB]">
      {/* Global atmospheric snow, golden particles, fairy lights, and optional floating hearts */}
      <Atmosphere
        showHearts={stage === 'special'}
        showLights={true}
        density={stage === 'welcome' ? 'full' : 'soft'}
      />

      {/* Minimal single-row header with audio toggle and replay */}
      <Header
        isPlaying={isPlaying}
        onToggleAudio={handleToggleAudio}
        showReplay={stage !== 'welcome'}
        onReplay={handleReplay}
      />

      <main className="relative z-20">
        {stage === 'welcome' && (
          <WelcomeScreen onOpenSurprise={handleOpenSurprise} />
        )}

        {stage === 'name-entry' && (
          <NameEntryScreen
            onSubmitName={handleNameSubmit}
            onBack={handleReplay}
          />
        )}

        {stage === 'special' && (
          <SpecialExperience enteredName={visitorName} onReplay={handleReplay} />
        )}

        {stage === 'ordinary' && (
          <OrdinaryExperience
            recipientName={visitorName}
            onReplay={handleReplay}
          />
        )}
      </main>

      <footer className="relative z-20 border-t border-[#D9B56F]/15 px-4 py-8 text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[#CFC8BA]/75">
          Made with warmth for Christmas 2026
        </p>
        <p className="mt-2 font-display text-base text-[#E6C885]">
          Made by Prince Dagogo Ekine
        </p>
        <button
          type="button"
          onClick={() => setWishesInboxOpen(true)}
          className="mt-3 text-[11px] tracking-[0.18em] uppercase text-[#CFC8BA]/55 underline-offset-4 transition-colors hover:text-[#F0D9A8] hover:underline cursor-pointer"
        >
          Collected Wishes
        </button>
      </footer>

      <OwnerWishesModal
        open={wishesInboxOpen}
        onClose={() => setWishesInboxOpen(false)}
      />
    </div>
  );
}

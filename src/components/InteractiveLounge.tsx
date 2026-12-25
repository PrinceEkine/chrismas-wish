import React, { useState, useEffect } from 'react';
import {
  Gift,
  Share2,
  Copy,
  Check,
  Download,
  RotateCcw,
  Trash2,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {
  ASSETS,
  CHRISTMAS_GIFTS,
  INTERACTIVE_ORNAMENTS,
  CARD_STYLES,
  type CardStyleOption,
} from '../data/messages';
import { holidayAudio } from '../lib/audio';
import { downloadPersonalizedCard } from '../lib/cardCanvas';
import { submitWishToFirestore, WISH_TEXT_MAX } from '../lib/firebase';
import { PerspectiveCard3D } from './PerspectiveCard3D';

interface InteractiveLoungeProps {
  recipientName: string;
  onReplay: () => void;
  /** Slight personal accent note when rendered inside the special experience */
  isSpecial?: boolean;
}

interface SavedWish {
  id: string;
  text: string;
  createdAt: string;
}

const STORAGE_KEY = 'christmas_personal_wishes_v1';

export const InteractiveLounge: React.FC<InteractiveLoungeProps> = ({
  recipientName,
  onReplay,
  isSpecial = false,
}) => {
  // 1. Gift box unwrap state
  const [openedGifts, setOpenedGifts] = useState<string[]>([]);
  const [giftBoxesImgOk, setGiftBoxesImgOk] = useState(true);

  // 2. Interactive ornament state
  const [activeOrnamentId, setActiveOrnamentId] = useState<string>(INTERACTIVE_ORNAMENTS[0].id);

  // 3. Personal wish writer (saved to Firestore + local copy for the sender)
  const [wishText, setWishText] = useState('');
  const [wishError, setWishError] = useState('');
  const [wishSaving, setWishSaving] = useState(false);
  const [wishSavedNotice, setWishSavedNotice] = useState('');
  const [wishes, setWishes] = useState<SavedWish[]>([]);

  // 4. Personalized greeting card customization
  const [selectedCardStyle, setSelectedCardStyle] = useState<CardStyleOption['id']>(
    isSpecial ? 'gratitude' : 'classic'
  );
  const [cardBackdropOk, setCardBackdropOk] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');

  // 5. Sharing state
  const [shareFeedback, setShareFeedback] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setWishes(parsed);
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }, []);

  const persistWishes = (next: SavedWish[]) => {
    setWishes(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleGift = (id: string) => {
    if (!openedGifts.includes(id)) {
      holidayAudio.playUnwrap();
      setOpenedGifts((prev) => [...prev, id]);
    } else {
      setOpenedGifts((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleOrnamentClick = (id: string, index: number) => {
    setActiveOrnamentId(id);
    holidayAudio.playChime(index);
  };

  const handleSaveWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishText.trim().slice(0, WISH_TEXT_MAX);
    if (!cleaned) {
      setWishError('Write a wish first before sealing it under the tree.');
      return;
    }
    setWishError('');
    setWishSavedNotice('');
    setWishSaving(true);

    try {
      const remoteId = await submitWishToFirestore(recipientName, cleaned);
      holidayAudio.playChime(2);
      const entry: SavedWish = {
        id: remoteId,
        text: cleaned,
        createdAt: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
      };
      persistWishes([entry, ...wishes].slice(0, 8));
      setWishText('');
      setWishSavedNotice('Your wish has been sealed and saved.');
      window.setTimeout(() => setWishSavedNotice(''), 4200);
    } catch {
      setWishError('Could not save your wish right now. Please try again in a moment.');
    } finally {
      setWishSaving(false);
    }
  };

  const handleDeleteWish = (id: string) => {
    persistWishes(wishes.filter((w) => w.id !== id));
  };

  const activeCard =
    CARD_STYLES.find((style) => style.id === selectedCardStyle) || CARD_STYLES[0];

  const cardBody =
    isSpecial && selectedCardStyle === 'gratitude'
      ? 'You made this year more meaningful simply by being part of it. Wishing you peace, laughter, and everything beautiful ahead.'
      : activeCard.body;

  const handleDownloadCard = async () => {
    setDownloading(true);
    setDownloadStatus('');
    const ok = await downloadPersonalizedCard({
      recipientName,
      headline: activeCard.headline,
      body: cardBody,
      footerLabel: isSpecial ? 'With Genuine Appreciation · Christmas 2026' : 'Christmas 2026',
    });
    setDownloading(false);
    setDownloadStatus(ok ? 'Card saved to your device.' : 'Could not export image. Please try again.');
  };

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const shareText =
    'A little Christmas surprise waiting for you — open it and unwrap your personalized holiday wish! 🎄';

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'A Little Christmas Surprise',
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback('Thanks for sharing the warmth.');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    await handleCopyLink();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback('Link copied — paste it anywhere to share.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      setShareFeedback('Link copied — paste it anywhere to share.');
    }
    window.setTimeout(() => setShareFeedback(''), 3800);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  const activeOrnament =
    INTERACTIVE_ORNAMENTS.find((o) => o.id === activeOrnamentId) || INTERACTIVE_ORNAMENTS[0];

  const getBoxClasses = (tone: 'emerald' | 'ivory' | 'crimson') => {
    if (tone === 'crimson') {
      return {
        body: 'bg-gradient-to-b from-[#8F1E27] to-[#68141B] text-[#FAF5EB]',
        lid: 'bg-gradient-to-b from-[#A3242E] to-[#7D1820]',
      };
    }
    if (tone === 'ivory') {
      return {
        body: 'bg-gradient-to-b from-[#F5ECDA] to-[#E6D7BE] text-[#1F1A14]',
        lid: 'bg-gradient-to-b from-[#FAF4E8] to-[#EDE0C9]',
      };
    }
    return {
      body: 'bg-gradient-to-b from-[#0E4632] to-[#082E21] text-[#FAF5EB]',
      lid: 'bg-gradient-to-b from-[#13543C] to-[#0B3A29]',
    };
  };

  const getOrnamentGradient = (color: 'gold' | 'crimson' | 'emerald' | 'ivory') => {
    switch (color) {
      case 'crimson':
        return 'radial-gradient(circle at 34% 30%, #F07B82 0%, #A3202A 46%, #5B0E14 100%)';
      case 'emerald':
        return 'radial-gradient(circle at 34% 30%, #4FB287 0%, #10553B 46%, #05261A 100%)';
      case 'ivory':
        return 'radial-gradient(circle at 34% 30%, #FFFFFF 0%, #ECE1CC 46%, #B49F7E 100%)';
      default:
        return 'radial-gradient(circle at 34% 30%, #FFF0C4 0%, #D6AE5E 46%, #7F5E1E 100%)';
    }
  };

  return (
    <div className="relative z-20 mx-auto max-w-6xl space-y-20 px-4 pt-14 pb-20 sm:space-y-32 sm:px-8 sm:pt-20 sm:pb-24">
      {/* SECTION 1: Animated Gift Boxes */}
      <section aria-labelledby="gifts-heading">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B56F]">
            Interactive Keepsakes
          </p>
          <h2
            id="gifts-heading"
            className="mt-3 font-display font-medium text-[#FAF5EB]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
          >
            Unwrap Your Christmas Gifts
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#CFC8BA] sm:text-base">
            Tap any gift box below to untie its ribbon and reveal a blessing chosen for your year
            ahead.
          </p>
          <p className="mt-2 text-xs text-[#D9B56F]/85 tabular-nums">
            {openedGifts.length} of {CHRISTMAS_GIFTS.length} unwrapped
          </p>
        </div>

        {/* Editorial hero image strip */}
        {giftBoxesImgOk && (
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#D9B56F]/20">
            <img
              src={ASSETS.giftBoxes}
              alt="Emerald, ivory, and burgundy Christmas gift boxes beneath glowing pine branches"
              referrerPolicy="no-referrer"
              onError={() => setGiftBoxesImgOk(false)}
              className="h-52 w-full object-cover sm:h-72"
            />
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CHRISTMAS_GIFTS.map((gift) => {
            const isOpen = openedGifts.includes(gift.id);
            const classes = getBoxClasses(gift.boxTone);

            return (
              <PerspectiveCard3D key={gift.id} maxTilt={6} showGlare={true} className="rounded-2xl">
                <button
                  type="button"
                  onClick={() => toggleGift(gift.id)}
                  aria-expanded={isOpen}
                  className="group relative flex min-h-[250px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#D9B56F]/25 bg-[#07241B]/95 p-7 text-center transition-all duration-300 hover:border-[#D9B56F]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] cursor-pointer"
                >
                  {!isOpen ? (
                    <div className="flex flex-col items-center">
                      {/* 3D CSS Gift Box */}
                      <div className="relative mb-6 mt-2 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105">
                        {/* Bow */}
                        <div className="relative z-20 mx-auto flex h-5 w-14 items-end justify-center">
                          <span
                            className="block h-5 w-6 -rotate-18 rounded-full border-2"
                            style={{ borderColor: gift.ribbonColor }}
                          />
                          <span
                            className="block h-5 w-6 -ml-1.5 rotate-18 rounded-full border-2"
                            style={{ borderColor: gift.ribbonColor }}
                          />
                        </div>
                        {/* Lid */}
                        <div
                          className={`relative z-10 h-6 w-28 rounded-t-md shadow-md ${classes.lid}`}
                        >
                          <div
                            className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2"
                            style={{ backgroundColor: gift.ribbonColor }}
                          />
                        </div>
                        {/* Base box */}
                        <div
                          className={`relative mx-auto h-20 w-24 rounded-b-md shadow-[0_14px_30px_rgba(0,0,0,0.45)] ${classes.body}`}
                        >
                          <div
                            className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2"
                            style={{ backgroundColor: gift.ribbonColor }}
                          />
                          <div
                            className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 opacity-90"
                            style={{ backgroundColor: gift.ribbonColor }}
                          />
                        </div>
                      </div>

                      <h3 className="font-display text-2xl font-medium text-[#FAF5EB]">
                        {gift.label}
                      </h3>
                      <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-[#D9B56F]">
                        <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                        Tap to unwrap
                      </span>
                    </div>
                  ) : (
                    <div className="animate-fade-in-up flex flex-col items-center">
                      <span className="text-xs tracking-[0.22em] uppercase text-[#D9B56F]">
                        {gift.blessing}
                      </span>
                      <h3 className="mt-3 font-display text-2xl font-semibold text-[#FAF5EB]">
                        {gift.title}
                      </h3>
                      <div className="my-4 h-px w-12 bg-[#D9B56F]/55" aria-hidden="true" />
                      <p className="text-sm leading-relaxed text-[#E3DDD0]">{gift.message}</p>
                      <span className="mt-5 text-[11px] tracking-[0.18em] uppercase text-[#D9B56F]/70">
                        Tap to re-wrap
                      </span>
                    </div>
                  )}
                </button>
              </PerspectiveCard3D>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: Interactive Hanging Christmas Ornaments */}
      <section aria-labelledby="ornaments-heading" className="border-t border-[#D9B56F]/15 pt-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B56F]">
            Sound & Light
          </p>
          <h2
            id="ornaments-heading"
            className="mt-3 font-display font-medium text-[#FAF5EB]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
          >
            Tap an Ornament to Hear a Chime
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#CFC8BA] sm:text-base">
            Each glass bauble holds a quiet note for the season ahead.
          </p>
        </div>

        <div className="mt-10 rounded-3xl border border-[#D9B56F]/20 bg-[#07241B]/90 px-3 pt-5 pb-9 sm:mt-12 sm:px-10 sm:pt-6 sm:pb-12">
          {/* Hanging garland line */}
          <div className="mx-auto h-px max-w-4xl bg-gradient-to-r from-transparent via-[#D9B56F]/50 to-transparent" />

          <div className="mx-auto flex max-w-4xl flex-wrap items-start justify-center gap-3 sm:gap-10">
            {INTERACTIVE_ORNAMENTS.map((orn, idx) => {
              const isSelected = orn.id === activeOrnamentId;
              return (
                <button
                  key={orn.id}
                  type="button"
                  onClick={() => handleOrnamentClick(orn.id, idx)}
                  className={`group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] rounded-2xl p-2 cursor-pointer ${orn.heightOffset}`}
                  aria-pressed={isSelected}
                  aria-label={`Ornament ${orn.label}: hear chime and read reflection`}
                >
                  {/* String */}
                  <span className="block h-10 w-px bg-[#D9B56F]/55 sm:h-14" aria-hidden="true" />
                  {/* Metal cap */}
                  <span
                    className="block h-2.5 w-4 rounded-t-sm bg-gradient-to-b from-[#F5E0A8] to-[#9E7B35]"
                    aria-hidden="true"
                  />
                  {/* Bauble sphere */}
                  <span
                    className={`animate-sway relative block h-14 w-14 rounded-full transition-all duration-300 sm:h-20 sm:w-20 ${
                      isSelected
                        ? 'scale-110 ring-2 ring-[#F0D9A8]/80 shadow-[0_0_32px_rgba(240,217,168,0.52)]'
                        : 'opacity-85 group-hover:scale-105 group-hover:opacity-100'
                    }`}
                    style={{
                      background: getOrnamentGradient(orn.color),
                      animationDelay: `${idx * 0.6}s`,
                    }}
                  >
                    {/* Crisp glass reflection highlight */}
                    <span
                      className="absolute left-3.5 top-3 h-4 w-2.5 -rotate-24 rounded-full bg-white/45 blur-[1px]"
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={`mt-3 text-xs tracking-[0.18em] uppercase transition-colors ${
                      isSelected ? 'text-[#F0D9A8]' : 'text-[#CFC8BA]/75'
                    }`}
                  >
                    {orn.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            key={activeOrnament.id}
            className="animate-fade-in-up mx-auto mt-10 max-w-xl text-center"
          >
            <p className="font-display text-2xl italic leading-relaxed text-[#FAF5EB] sm:text-3xl">
              “{activeOrnament.quote}”
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: Personal Wish Input + Personalized Greeting Card (2-column split) */}
      <section
        aria-labelledby="card-wish-heading"
        className="border-t border-[#D9B56F]/15 pt-20"
      >
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left: Personalized Greeting Card */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B56F]">
              Made for You
            </p>
            <h2
              id="card-wish-heading"
              className="mt-3 font-display font-medium text-[#FAF5EB]"
              style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.75rem)' }}
            >
              Your Personalized Christmas Card
            </h2>

            {/* Card theme selector */}
            <div className="mt-6 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#D9B56F]/25 bg-[#07241B] p-1">
              {CARD_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedCardStyle(style.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    selectedCardStyle === style.id
                      ? 'bg-[#D9B56F] text-[#17120A]'
                      : 'text-[#E3DDD0]/80 hover:text-[#FAF5EB]'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>

            {/* 3D Tilt Preview Card */}
            <div className="mt-7 max-w-md">
              <PerspectiveCard3D maxTilt={7} showGlare={true} className="rounded-2xl">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#D9B56F]/40 bg-[#062018] shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
                  {cardBackdropOk && (
                    <img
                      src={ASSETS.cardBackdrop}
                      alt="Botanical evergreen Christmas card frame with gold berries"
                      referrerPolicy="no-referrer"
                      onError={() => setCardBackdropOk(false)}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(4,24,17,0.8) 0%, rgba(4,24,17,0.56) 56%, rgba(4,24,17,0.08) 100%)',
                    }}
                  />
                  {/* Inner gold hairline frame */}
                  <div className="absolute inset-5 flex flex-col items-center justify-center border border-[#D9B56F]/55 px-4 text-center sm:inset-10 sm:px-6">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D9B56F] sm:h-2 sm:w-2" aria-hidden="true" />
                    <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.22em] text-[#E8C988] sm:mt-4 sm:text-[10px] sm:tracking-[0.26em]">
                      A Personal Christmas Wish
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-semibold leading-tight text-[#FAF5EB] sm:mt-5 sm:text-4xl">
                      {activeCard.headline}
                    </h3>
                    <p className="mt-1.5 font-display text-xl italic text-[#F0D495] sm:mt-2 sm:text-3xl">
                      {recipientName}
                    </p>
                    <div className="my-3.5 h-px w-10 bg-[#D9B56F]/60 sm:my-5 sm:w-12" aria-hidden="true" />
                    <p className="font-display text-[15px] leading-relaxed text-[#F2ECE0] sm:text-xl">
                      {cardBody}
                    </p>
                    <p className="mt-4 text-[9px] uppercase tracking-[0.2em] text-[#D9B56F] sm:mt-7 sm:text-[10px] sm:tracking-[0.24em]">
                      {isSpecial ? 'With Genuine Appreciation · 2026' : 'Christmas 2026'}
                    </p>
                  </div>
                </div>
              </PerspectiveCard3D>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={downloading}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#F0D9A8]/70 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-6 py-2.5 text-sm font-semibold text-[#17120A] transition-all hover:-translate-y-0.5 disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{downloading ? 'Preparing Card...' : 'Download Card (PNG)'}</span>
              </button>
              {downloadStatus && (
                <p className="text-xs text-[#F0D9A8]" role="status">
                  {downloadStatus}
                </p>
              )}
            </div>
          </div>

          {/* Right: Write Your Christmas Wish */}
          <div className="lg:col-span-6 lg:pt-12">
            <div className="rounded-3xl border border-[#D9B56F]/25 bg-[#07241B]/95 p-5 sm:p-10">
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9B56F]">
                Wish Book
              </p>
              <h3 className="mt-3 font-display text-3xl font-medium text-[#FAF5EB]">
                Write Your Christmas Wish
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CFC8BA]">
                Seal a quiet hope, prayer, or dream for the year ahead. Your wish is kept private
                and only visible to the creator of this page.
              </p>

              <form onSubmit={(e) => void handleSaveWish(e)} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="personal-wish" className="sr-only">
                    Write your Christmas wish
                  </label>
                  <textarea
                    id="personal-wish"
                    value={wishText}
                    onChange={(e) => {
                      setWishText(e.target.value);
                      if (wishError) setWishError('');
                      if (wishSavedNotice) setWishSavedNotice('');
                    }}
                    rows={4}
                    maxLength={WISH_TEXT_MAX}
                    placeholder="Write something you are hoping for this Christmas or in the new year..."
                    className="w-full resize-none rounded-2xl border border-[#D9B56F]/30 bg-[#041912] px-5 py-4 text-sm leading-relaxed text-[#FAF5EB] placeholder:text-[#98A49B] transition-colors focus:border-[#D9B56F] focus:outline-none focus:ring-2 focus:ring-[#D9B56F]/40"
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-3 text-xs">
                    <span className={wishError ? 'text-[#F2A6AB]' : 'text-[#F0D9A8]'}>
                      {wishError || wishSavedNotice}
                    </span>
                    <span className="shrink-0 text-[#CFC8BA]/70 tabular-nums">
                      {wishText.length}/{WISH_TEXT_MAX}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={wishSaving}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#D9B56F]/60 bg-[#0E3A2B] px-6 py-2.5 text-sm font-medium text-[#FAF5EB] transition-all hover:bg-[#144B38] hover:border-[#F0D9A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56F] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#D9B56F]" aria-hidden="true" />
                  <span>{wishSaving ? 'Sealing Wish...' : 'Seal My Wish'}</span>
                </button>
              </form>

              {wishes.length > 0 && (
                <div className="mt-8 space-y-3 border-t border-[#D9B56F]/15 pt-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D9B56F]">
                    Your Sealed Wishes
                  </p>
                  <ul className="space-y-3">
                    {wishes.map((w) => (
                      <li
                        key={w.id}
                        className="animate-fade-in-up flex items-start justify-between gap-4 rounded-xl border border-[#D9B56F]/20 bg-[#041A13]/85 px-4 py-3.5"
                      >
                        <div>
                          <p className="font-display text-lg leading-snug text-[#FAF5EB]">
                            “{w.text}”
                          </p>
                          <p className="mt-1 text-[11px] text-[#CFC8BA]/70">Sealed {w.createdAt}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteWish(w.id)}
                          aria-label="Remove wish"
                          className="mt-0.5 rounded-full p-2 text-[#CFC8BA]/60 transition-colors hover:bg-[#961D26]/30 hover:text-[#F2A6AB] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Share & Replay */}
      <section
        aria-labelledby="share-heading"
        className="rounded-3xl border border-[#D9B56F]/25 bg-gradient-to-b from-[#0A3024] to-[#061F17] px-5 py-10 text-center sm:px-14 sm:py-16"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#D9B56F] sm:text-xs sm:tracking-[0.26em]">
          Spread the Warmth
        </p>
        <h2
          id="share-heading"
          className="mt-3 font-display font-medium text-[#FAF5EB]"
          style={{ fontSize: 'clamp(1.8rem, 4.2vw, 2.9rem)' }}
        >
          Send This Surprise to Someone You Love
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#E3DDD0]/85 sm:text-base">
          Share this page through WhatsApp or social media so your friends and family can unwrap
          their own personalized Christmas greeting.
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#F0D9A8]/70 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-7 py-3 text-sm font-semibold text-[#17120A] transition-all hover:-translate-y-0.5 sm:min-h-[50px] sm:w-auto cursor-pointer"
          >
            <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Share Surprise</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#D9B56F]/40 bg-[#0E3A2B] px-6 py-3 text-sm font-medium text-[#FAF5EB] transition-all hover:border-[#D9B56F] hover:bg-[#144B38] sm:min-h-[50px] sm:w-auto"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-[#D9B56F]" aria-hidden="true" />
            <span>Send on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#D9B56F]/30 bg-transparent px-6 py-3 text-sm font-medium text-[#E3DDD0] transition-all hover:border-[#D9B56F] hover:text-[#FAF5EB] sm:min-h-[50px] sm:w-auto cursor-pointer"
          >
            {shareFeedback.includes('copied') ? (
              <Check className="h-4 w-4 shrink-0 text-[#D9B56F]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>Copy Link</span>
          </button>
        </div>

        {shareFeedback && (
          <p className="mt-4 text-xs font-medium text-[#F0D9A8]" role="status">
            {shareFeedback}
          </p>
        )}

        <div className="mt-10 border-t border-[#D9B56F]/15 pt-7">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#CFC8BA]/85 transition-colors hover:text-[#F0D9A8] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay Experience</span>
          </button>
        </div>
      </section>
    </div>
  );
};

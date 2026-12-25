import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { X, LogIn, LogOut, Trash2, RefreshCw, Inbox } from 'lucide-react';
import {
  auth,
  isVerifiedOwner,
  signInOwnerWithGoogle,
  signOutOwner,
  fetchCollectedWishes,
  deleteCollectedWish,
  type CollectedWish,
} from '../lib/firebase';

interface OwnerWishesModalProps {
  open: boolean;
  onClose: () => void;
}

export const OwnerWishesModal: React.FC<OwnerWishesModalProps> = ({ open, onClose }) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [wishes, setWishes] = useState<CollectedWish[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadWishes = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const items = await fetchCollectedWishes();
      setWishes(items);
    } catch {
      setErrorMsg('Unable to load wishes. Make sure you are signed in with the owner account.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && authReady && isVerifiedOwner(user)) {
      void loadWishes();
    }
  }, [open, authReady, user, loadWishes]);

  if (!open) return null;

  const handleSignIn = async () => {
    setErrorMsg('');
    try {
      await signInOwnerWithGoogle();
    } catch {
      setErrorMsg('Sign-in was cancelled or could not be completed.');
    }
  };

  const handleSignOut = async () => {
    await signOutOwner();
    setWishes([]);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollectedWish(id);
      setWishes((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setErrorMsg('Could not delete this wish. Please try again.');
    }
  };

  const ownerAccess = isVerifiedOwner(user);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-wishes-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[85svh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#D9B56F]/35 bg-[#07241B] text-[#FAF5EB] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#D9B56F]/20 px-5 py-4 sm:px-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D9B56F]">
              Private Inbox
            </p>
            <h2 id="owner-wishes-title" className="font-display text-2xl font-medium text-[#FAF5EB]">
              Collected Christmas Wishes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishes inbox"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9B56F]/25 text-[#E3DDD0] transition-colors hover:border-[#D9B56F] hover:text-[#FAF5EB] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {!user ? (
            <div className="py-10 text-center">
              <Inbox className="mx-auto h-9 w-9 text-[#D9B56F]/80" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl text-[#FAF5EB]">
                Owner sign-in required
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#CFC8BA]">
                Submitted wishes are kept private so only the site owner can read them.
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#F0D9A8]/70 bg-gradient-to-b from-[#E5C27A] to-[#C69C4E] px-6 py-2.5 text-sm font-semibold text-[#17120A] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : !ownerAccess ? (
            <div className="py-10 text-center">
              <p className="font-display text-2xl text-[#FAF5EB]">Access restricted</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[#CFC8BA]">
                Signed in as {user.email}. Only the verified owner account can view collected
                wishes.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D9B56F]/35 px-5 py-2 text-xs font-medium text-[#FAF5EB] hover:border-[#D9B56F] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#CFC8BA] tabular-nums">
                  {wishes.length} {wishes.length === 1 ? 'wish' : 'wishes'} collected
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadWishes()}
                    disabled={loading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9B56F]/30 px-3.5 text-xs text-[#F0D9A8] hover:border-[#D9B56F] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9B56F]/25 px-3.5 text-xs text-[#CFC8BA] hover:text-[#FAF5EB] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>

              {loading && wishes.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#CFC8BA]">Loading wishes...</p>
              ) : wishes.length === 0 ? (
                <p className="py-10 text-center font-display text-xl text-[#CFC8BA]">
                  No wishes have been submitted yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {wishes.map((w) => (
                    <li
                      key={w.id}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-[#D9B56F]/20 bg-[#041A13]/85 px-4 py-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-xl leading-snug text-[#FAF5EB]">
                          “{w.wishText}”
                        </p>
                        <p className="mt-1.5 text-xs text-[#D9B56F]">
                          From {w.visitorName}
                          {w.createdAt
                            ? ` · ${w.createdAt.toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}`
                            : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDelete(w.id)}
                        aria-label="Delete wish"
                        className="mt-0.5 shrink-0 rounded-full p-2 text-[#CFC8BA]/65 transition-colors hover:bg-[#961D26]/30 hover:text-[#F2A6AB] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {errorMsg && (
            <p className="mt-4 text-center text-xs text-[#F2A6AB]" role="alert">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

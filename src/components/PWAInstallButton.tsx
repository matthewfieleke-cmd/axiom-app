import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:hover:bg-[#1E2530]"
      >
        <Download className="h-3.5 w-3.5" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300 dark:hover:bg-[#1E2530]"
      >
        <Download className="h-3.5 w-3.5" />
        {compact ? 'Install' : isIOS ? 'Install on iOS' : 'Install Offline App'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex items-start justify-between gap-4">
              <h3
                id="pwa-guide-title"
                className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-100"
              >
                Install Axiom for Offline Learning
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation guide"
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              <p>
                Axiom caches all lessons and interactive simulations locally so you can study without internet access.
              </p>
              <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                  iPhone &amp; iPad (Safari)
                </div>
                <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs">
                  <li>
                    Tap the <Share className="inline h-3.5 w-3.5 align-text-bottom" /> <strong>Share</strong> icon in Safari’s toolbar.
                  </li>
                  <li>
                    Scroll down and select <strong>Add to Home Screen</strong>.
                  </li>
                  <li>Tap <strong>Add</strong> to launch Axiom full-screen offline.</li>
                </ol>
              </div>
              <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Desktop Chrome / Edge &amp; Android
                </div>
                <p className="mt-1 text-xs">
                  Click the install icon in your browser’s address bar (or browser menu → <strong>Install Axiom</strong>).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-700/30 bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode · Cached lessons active</span>
    </div>
  );
};

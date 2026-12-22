import { useEffect } from 'react';
import { X } from 'lucide-react';
import { PiLogo } from './PiLogo';

interface PaymentPopupModalProps {
  url: string | null;
  onClose: () => void;
}

/**
 * Compact centered in-page payment popup window embedding the payment
 * confirmation page so it behaves like a small popup on both desktop and mobile
 * instead of opening a full-screen browser tab.
 */
export function PaymentPopupModal({ url, onClose }: PaymentPopupModalProps) {
  useEffect(() => {
    if (!url) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [url, onClose]);

  if (!url) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1D0F33]/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Pi payment popup window"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[590px] max-h-[88vh] w-full max-w-[430px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between bg-[#4B2D7A] px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <PiLogo size={22} variant="gold" />
            <span className="font-display text-sm font-bold">Pi Payment</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment popup"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <iframe
          src={url}
          title="Pi payment confirmation"
          className="h-full w-full flex-1 border-0 bg-[#F5F2F9]"
        />
      </div>
    </div>
  );
}

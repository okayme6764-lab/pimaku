export function CustomerCareLinks({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const tileClass =
    variant === 'dark'
      ? 'inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#F4A623]'
      : 'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4DDEF] bg-white shadow-xs transition-transform hover:-translate-y-0.5 hover:border-[#593B8B]/40 focus:outline-none focus:ring-2 focus:ring-[#593B8B]';

  return (
    <div className="flex items-center gap-3">
      <a
        href="mailto:pimarketplacesupport1@gmail.com"
        aria-label="Contact Customer Care via Gmail"
        title="Gmail"
        className={tileClass}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M3.2 19.5h2.6V10.7L2 7.8v10.5c0 .66.54 1.2 1.2 1.2Z"
          />
          <path
            fill="#34A853"
            d="M18.2 19.5h2.6c.66 0 1.2-.54 1.2-1.2V7.8l-3.8 2.9v8.8Z"
          />
          <path
            fill="#FBBC04"
            d="M18.2 10.7V5.9l3.15-2.37c.38-.28.85-.01.65.44V7.8l-3.8 2.9Z"
          />
          <path
            fill="#EA4335"
            d="M5.8 10.7V5.9L12 10.55 18.2 5.9v4.8L12 15.35 5.8 10.7Z"
          />
          <path
            fill="#C5221F"
            d="M2 7.8V5.15c0-.98 1.1-1.55 1.88-.96L5.8 5.9v4.8L2 7.8Z"
          />
          <path
            fill="#FBBC04"
            d="M22 7.8V5.15c0-.98-1.1-1.55-1.88-.96L18.2 5.9v4.8L22 7.8Z"
          />
        </svg>
      </a>

      <a
        href="https://t.me/pi_moderator"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Customer Care via Telegram"
        title="Telegram"
        className={tileClass}
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#26A5E4" />
          <path
            fill="#FFFFFF"
            d="M17.2 7.55 6.35 11.73c-.74.3-.73.71-.14.9l2.78.87 6.44-4.06c.3-.19.58-.09.35.12l-5.22 4.71h-.01l.01.01-.19 2.86c.28 0 .41-.13.56-.28l1.36-1.32 2.82 2.08c.52.29.89.14 1.02-.48l1.85-8.71c.19-.76-.29-1.1-.78-.88Z"
          />
        </svg>
      </a>
    </div>
  );
}

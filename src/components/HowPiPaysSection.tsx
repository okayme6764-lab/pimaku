import { GCV_USD_PER_PI, formatUsd } from '../utils/gcv';
import { CustomerCareLinks } from './CustomerCareLinks';
import { PiLogo } from './PiLogo';

interface HowPiPaysSectionProps {
  onOpenDashboard: () => void;
}

const STEPS = [
  {
    number: '1',
    title: 'Pick your products',
    body: `Browse curated products priced in Pi at GCV (1 π = ${formatUsd(GCV_USD_PER_PI)}).`,
  },
  {
    number: '2',
    title: 'Add to cart & checkout',
    body: 'Enter your delivery address and review your order total in Pi and USD.',
  },
  {
    number: '3',
    title: 'Pay inside Pi popup',
    body: 'A secure Pi payment window opens so you can confirm your payment easily.',
  },
];

export function HowPiPaysSection({ onOpenDashboard }: HowPiPaysSectionProps) {
  return (
    <section
      id="how-pi-pays"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-10 pt-2 sm:px-6 lg:px-8"
    >
      <div className="rounded-xl border border-[#E4DDEF] bg-white p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#1A1426]">
            <PiLogo size={24} variant="purple" />
            <span>How Shopping with Pi Works</span>
          </h2>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="text-left text-xs font-semibold text-[#593B8B] hover:underline sm:text-right"
          >
            Track orders in Dashboard →
          </button>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFEAF6] font-mono text-sm font-bold text-[#593B8B]">
                {step.number}
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#1A1426]">
                  {step.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5E5470]">
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-[#E4DDEF] pt-4 text-xs text-[#5E5470]">
          <span className="font-semibold text-[#1A1426]">Customer Care:</span>
          <CustomerCareLinks variant="light" />
        </div>
      </div>
    </section>
  );
}

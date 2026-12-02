import React from 'react';

export type ActiveView = 'score-input' | 'explorer' | 'mock-board';

interface HeaderProps {
  activeView: ActiveView;
  hasConfirmedScores: boolean;
  appliedCount: number;
  onNavigate: (view: ActiveView) => void;
  onOpenSimulator: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  hasConfirmedScores,
  appliedCount,
  onNavigate,
  onOpenSimulator,
}) => {
  const ctaLabel = hasConfirmedScores
    ? '원서접수 시뮬레이션'
    : '백분위 입력 시작';

  const handleCtaClick = hasConfirmedScores
    ? onOpenSimulator
    : () => onNavigate('score-input');

  return (
    <header className="md:sticky md:top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 md:py-0 md:h-16 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-8">
        {/* Zone 1: Brand wordmark + Mobile CTA directly beneath it */}
        <div className="flex flex-col items-start gap-2 md:block shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('score-input')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            정시나침반
          </button>

          {/* Mobile-only CTA placed right below 정시나침반 */}
          <button
            type="button"
            onClick={handleCtaClick}
            className="md:hidden px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {ctaLabel}
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigate('score-input')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none ${
              activeView === 'score-input'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            성적 입력
          </button>

          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            disabled={!hasConfirmedScores}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none ${
              !hasConfirmedScores
                ? 'border-transparent text-slate-300 cursor-not-allowed'
                : activeView === 'explorer'
                  ? 'border-blue-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            권역별 대학 탐색
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mock-board')}
            disabled={!hasConfirmedScores}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none ${
              !hasConfirmedScores
                ? 'border-transparent text-slate-300 cursor-not-allowed'
                : activeView === 'mock-board'
                  ? 'border-blue-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            가·나·다군 모의지원 ({appliedCount}/3)
          </button>
        </nav>

        {/* Zone 3: Desktop primary action */}
        <div className="hidden md:block shrink-0">
          <button
            type="button"
            onClick={handleCtaClick}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </header>
  );
};

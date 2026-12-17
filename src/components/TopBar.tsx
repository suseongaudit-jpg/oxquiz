import type { AppView } from '../types/audit';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'quiz', label: '퀴즈 풀기' },
];

export function TopBar({ activeView, onNavigate }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F6F8FB]/95 backdrop-blur-sm border-b border-[#DCE3EC]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-editorial text-lg font-bold tracking-tight text-[#111C2D] whitespace-nowrap shrink-0 hover:text-[#13294B] transition-colors"
        >
          감사사례 OX
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="주요 메뉴"
          className="flex items-center gap-6 text-sm font-medium text-[#43536B]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-5 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#111C2D] font-semibold'
                    : 'text-[#43536B] hover:text-[#111C2D]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#13294B]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

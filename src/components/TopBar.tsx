import {Moon, Sun} from 'lucide-react';
import {type ActiveTab, type ThemeMode} from '../types/diary';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_ITEMS: {key: ActiveTab; label: string}[] = [
  {key: 'write', label: '오늘의 기록'},
  {key: 'archive', label: '지난 편지함'},
  {key: 'backup', label: '백업 및 관리'},
];

export function TopBar({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/90 backdrop-blur-md dark:border-stone-800/80 dark:bg-[#141312]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('write')}
          className="font-serif-editorial shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-stone-900 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D5A4C] dark:text-stone-100"
        >
          온기
        </button>

        <nav
          aria-label="주 메뉴"
          className="hidden items-center gap-7 sm:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D5A4C] ${
                  isActive
                    ? 'text-stone-900 dark:text-stone-100'
                    : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#2D5A4C] dark:bg-[#5E9F8A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '낮의 모드로 전환' : '밤의 모드로 전환'}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D5A4C] dark:border-stone-800 dark:bg-[#1C1B19] dark:text-stone-200 dark:hover:bg-stone-800"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>낮의 모드</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>밤의 모드</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation row */}
      <nav
        aria-label="모바일 메뉴"
        className="grid grid-cols-3 border-t border-stone-200/70 sm:hidden dark:border-stone-800/70"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectTab(item.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] whitespace-nowrap px-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-b-2 border-[#2D5A4C] text-stone-900 dark:border-[#5E9F8A] dark:text-stone-100'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

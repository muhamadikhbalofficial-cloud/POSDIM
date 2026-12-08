import React from 'react';
import { Moon, Search, Sun } from 'lucide-react';

export type ViewId =
  | 'home'
  | 'detail'
  | 'students'
  | 'insights'
  | 'guide'
  | 'notes'
  | 'faq';

interface HeaderProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  onOpenPalette: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExit: () => void;
}

const NAV_ITEMS: Array<{ id: Exclude<ViewId, 'detail'>; label: string }> = [
  { id: 'home', label: 'Beranda' },
  { id: 'students', label: 'Posisi Siswa' },
  { id: 'insights', label: 'Analitik' },
  { id: 'guide', label: 'Panduan' },
  { id: 'notes', label: 'Catatan' },
  { id: 'faq', label: 'FAQ' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  onOpenPalette,
  theme,
  onToggleTheme,
  onExit,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--posdim-line)] bg-[var(--posdim-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-left text-lg font-extrabold tracking-tight text-[var(--posdim-text)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--posdim-accent)]"
        >
          POSDIM
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id || (activeView === 'detail' && item.id === 'home');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[var(--posdim-accent)]'
                    : 'text-[var(--posdim-muted)] hover:text-[var(--posdim-text)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--posdim-accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Search Trigger + Compact Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Pencarian cepat (Ctrl+K)"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] px-3 text-xs font-semibold text-[var(--posdim-text)] hover:border-[var(--posdim-accent)] whitespace-nowrap shrink-0 transition-colors"
          >
            <Search className="h-3.5 w-3.5 text-[var(--posdim-muted)]" />
            <span>Cari</span>
            <kbd className="hidden sm:inline rounded border border-[var(--posdim-line)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--posdim-muted)]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] text-[var(--posdim-text)] hover:border-[var(--posdim-accent)] shrink-0 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex h-9 items-center rounded-lg border border-[var(--posdim-line)] bg-[var(--posdim-surface)] px-3 text-xs font-semibold text-[var(--posdim-muted)] hover:text-[var(--posdim-text)] hover:border-[var(--posdim-accent)] whitespace-nowrap shrink-0 transition-colors"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar keeping total sticky height compact */}
      <nav
        aria-label="Navigasi seluler"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[var(--posdim-line)] px-4 py-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            activeView === item.id || (activeView === 'detail' && item.id === 'home');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                isActive ? 'text-[var(--posdim-accent)] underline underline-offset-4' : 'text-[var(--posdim-muted)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};

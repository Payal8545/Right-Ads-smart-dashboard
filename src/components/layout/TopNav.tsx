import { useState } from 'react';
import LiveClock from '../common/LiveClock';

interface TopNavProps {
  pageName?: string;
  subtitle?: string;
  badge?: string;
}

export default function TopNav({ pageName, subtitle, badge }: TopNavProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="h-[72px] border-b border-border bg-navy-darkest/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40 shrink-0">
      <div className="flex items-center gap-4 min-w-0">
        <LiveClock />
        {(subtitle || badge) && (
          <div className="hidden sm:block h-8 w-px bg-border" />
        )}
        <div className="hidden sm:block min-w-0">
          {pageName && (
            <p className="section-label text-[10px] mb-0.5">{pageName}</p>
          )}
          {subtitle && (
            <p className="text-text-primary text-sm font-body truncate">{subtitle}</p>
          )}
          {badge && (
            <p className="text-text-secondary text-xs mt-0.5">{badge}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="w-9 h-9 rounded-lg bg-navy-card border border-border flex items-center justify-center text-text-secondary hover:border-accent-teal hover:text-accent-teal transition-colors"
          aria-label="Search"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </button>

        <button
          type="button"
          className="relative w-9 h-9 rounded-lg bg-navy-card border border-border flex items-center justify-center text-text-secondary hover:border-accent-teal hover:text-accent-teal transition-colors"
          aria-label="Notifications"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent-red rounded-full text-[10px] font-mono flex items-center justify-center text-text-primary">
            3
          </span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-card border border-border hover:border-accent-teal transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-accent-teal/20 border border-accent-teal flex items-center justify-center text-accent-teal text-xs font-display font-bold">
              RA
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8DA3BE" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-navy-card border border-border rounded-lg shadow-card py-2 animate-fade-in">
              <button type="button" className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-[rgba(0,229,176,0.08)]">
                Profile
              </button>
              <button type="button" className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-[rgba(0,229,176,0.08)]">
                Preferences
              </button>
              <hr className="border-border my-1" />
              <button type="button" className="w-full px-4 py-2 text-left text-sm text-accent-red hover:bg-[rgba(255,77,77,0.08)]">
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

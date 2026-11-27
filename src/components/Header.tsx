import React from 'react';
import { ScanLine } from 'lucide-react';

interface HeaderProps {
  onNewScan: () => void;
  onNavigateSection: (sectionId: string) => void;
  hasActiveResult: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onNewScan,
  onNavigateSection,
  hasActiveResult,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E2DA] bg-[#F7F6F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNewScan();
          }}
          className="flex items-center gap-2.5 text-[#14452F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14452F] rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M14 2.5L4.5 6.2V13.4C4.5 19.6 8.55 24.95 14 26.5C19.45 24.95 23.5 19.6 23.5 13.4V6.2L14 2.5Z"
              fill="#14452F"
            />
            <path
              d="M14 8.5C11.2 10.6 9.8 13.4 10.4 16.3C10.9 18.6 12.8 19.9 14 20.2C15.2 19.9 17.1 18.6 17.6 16.3C18.2 13.4 16.8 10.6 14 8.5Z"
              fill="#E8F3EC"
            />
            <path
              d="M14 11.2V20.2"
              stroke="#14452F"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-[#17231C]">
            CropGuard AI
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#47554D]"
        >
          <a
            href="#diagnose"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('diagnose');
            }}
            className="hover:text-[#14452F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Diagnose
          </a>
          <a
            href="#samples"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('samples');
            }}
            className="hover:text-[#14452F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sample Specimens
          </a>
          <a
            href="#field-guide"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('field-guide');
            }}
            className="hover:text-[#14452F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Photo Guide
          </a>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewScan}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#14452F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F3524] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            <span>{hasActiveResult ? 'Scan Another' : 'New Scan'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

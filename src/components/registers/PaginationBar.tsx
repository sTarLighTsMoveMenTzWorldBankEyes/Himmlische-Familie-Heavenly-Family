import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  pageSize: number | 'all';
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number | 'all') => void;
}

const SIZE_OPTIONS: Array<{ value: number | 'all'; label: string }> = [
  { value: 25, label: '25' },
  { value: 50, label: '50' },
  { value: 'all', label: 'Alle' },
];

export function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs text-[#b5b0a6]">
      <div className="tabular-nums">
        {totalItems === 0 ? (
          <span>0 Einträge</span>
        ) : (
          <span>
            Zeige <strong className="font-medium text-[#f4efe6]">{startIndex}–{endIndex}</strong> von{' '}
            <strong className="font-medium text-[#fae3ad]">{totalItems}</strong> Einträgen
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[#969188]">Pro Seite:</span>
          <div className="flex items-center rounded-md border border-white/12 bg-[#060a18] p-0.5">
            {SIZE_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => onPageSizeChange(opt.value)}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors tabular-nums ${
                  pageSize === opt.value
                    ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                    : 'text-[#a8a49a] hover:text-[#f4efe6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              aria-label="Vorherige Seite"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-[#060a18] text-[#e6e0d4] transition-colors hover:border-[#dfb86b]/45 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 tabular-nums text-[#e6e0d4]">
              Seite {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              aria-label="Nächste Seite"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-[#060a18] text-[#e6e0d4] transition-colors hover:border-[#dfb86b]/45 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

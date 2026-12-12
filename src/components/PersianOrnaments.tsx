/**
 * Subtle Iranian ornamental SVG motifs (Boteh Jegheh / Paisley & Shamseh)
 * used as tasteful architectural dividers and brand framing.
 */
export function PersianBotehDivider({ label }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-3 text-[#4A582C]/75"
      aria-hidden={!label}
    >
      <span className="h-px flex-1 bg-gradient-to-l from-[#4A582C]/30 to-transparent" />
      <svg
        viewBox="0 0 28 28"
        className="h-5 w-5 shrink-0 text-[#C4A259]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M15 4 C21 4 24 10 22 17 C20 22 14 25 10 22 C6 19 6 13 10 9 C12 7 13 5 12 4.2 C13 4 14 4 15 4 Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M14.5 9 C17.5 10 18.8 13.5 17.4 16.8 C16.3 19.1 13.8 20.1 12 18.8"
          stroke="#4A582C"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="14.5" cy="15.8" r="1.3" fill="currentColor" />
      </svg>
      {label && (
        <span className="text-xs font-medium text-[#4A582C] whitespace-nowrap">
          {label}
        </span>
      )}
      <svg
        viewBox="0 0 28 28"
        className="h-5 w-5 shrink-0 -scale-x-100 text-[#C4A259]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M15 4 C21 4 24 10 22 17 C20 22 14 25 10 22 C6 19 6 13 10 9 C12 7 13 5 12 4.2 C13 4 14 4 15 4 Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M14.5 9 C17.5 10 18.8 13.5 17.4 16.8 C16.3 19.1 13.8 20.1 12 18.8"
          stroke="#4A582C"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="14.5" cy="15.8" r="1.3" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-r from-[#4A582C]/30 to-transparent" />
    </div>
  );
}

export function PersianCornerOrnament({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 4 H40 C26 8 16 18 12 34 V4 Z"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
      <path
        d="M18 14 C26 14 31 20 28 28 C26 34 19 36 14 32 C10 29 11 22 15 18 C17 16 17 15 18 14 Z"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.25"
      />
      <circle cx="20" cy="25" r="2" fill="currentColor" fillOpacity="0.28" />
    </svg>
  );
}

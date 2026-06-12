import type { ReactNode } from 'react';

/** Minimal stroke icon set (lucide-flavored), 24×24, currentColor. */

const paths: Record<string, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  calculator: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <path d="M8 7.5h8" />
      <path d="M8.01 12h.01M12.01 12h.01M16.01 12h.01M8.01 16h.01M12.01 16h.01M16.01 16h.01" />
    </>
  ),
  ruler: (
    <>
      <path d="m3.5 14.5 11-11a2.1 2.1 0 0 1 3 0l3 3a2.1 2.1 0 0 1 0 3l-11 11a2.1 2.1 0 0 1-3 0l-3-3a2.1 2.1 0 0 1 0-3Z" />
      <path d="m8 10 1.7 1.7M11 7l1.7 1.7M14 4l1.7 1.7" />
    </>
  ),
  palette: (
    <>
      <path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2.2c-1.5 0-2.5 1.4-1.8 2.7.6 1.2.1 3.3-2 3.3Z" />
      <path d="M7.5 11h.01M10.5 7.5h.01M15 7.5h.01M17 11h.01" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 1.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  type: (
    <>
      <path d="M5 6V4.5h14V6" />
      <path d="M12 4.5v15M9 19.5h6" />
    </>
  ),
  dice: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="14" r="4.5" />
      <path d="m11.5 10.5 8-8M16 5l3 3M13.5 7.5l3 3" />
    </>
  ),
  hash: (
    <>
      <path d="M9.5 4 8 20M16 4l-1.5 16M4.5 9h16M3.5 15h16" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.4 3.8 5.6 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.6-3.8-9S9.5 5.4 12 3Z" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
    </>
  ),
  news: (
    <>
      <path d="M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V5Z" />
      <path d="M17 9h3v10a2 2 0 0 1-2 2M7.5 9h6M7.5 13h6M7.5 17h4" />
    </>
  ),
  dollar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9.5c-.4-1-1.5-1.6-3-1.6-1.8 0-3 .9-3 2.1 0 2.9 6 1.4 6 4.1 0 1.2-1.2 2.1-3 2.1-1.5 0-2.6-.6-3-1.6M12 6.5v11" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </>
  ),
  cloudsun: (
    <>
      <path d="M11 4V2.5M5.7 6.2 4.6 5.1M16.3 6.2l1.1-1.1M3.5 11H2" />
      <path d="M7.6 12.4a4 4 0 1 1 6.6-4" />
      <path d="M9 21h8.5a3.5 3.5 0 1 0-.6-6.9 5 5 0 0 0-9.6 1.7A2.8 2.8 0 0 0 9 21Z" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 19h10.5a4 4 0 1 0-.9-7.9 6 6 0 0 0-11.4 2.2A3.3 3.3 0 0 0 7 19Z" />
    </>
  ),
  rain: (
    <>
      <path d="M7 15h10.5a4 4 0 1 0-.9-7.9 6 6 0 0 0-11.4 2.2A3.3 3.3 0 0 0 7 15Z" />
      <path d="m8 18-1 3M12.5 18l-1 3M17 18l-1 3" />
    </>
  ),
  snow: (
    <>
      <path d="M7 15h10.5a4 4 0 1 0-.9-7.9 6 6 0 0 0-11.4 2.2A3.3 3.3 0 0 0 7 15Z" />
      <path d="M8 18.5h.01M12.5 20h.01M16.5 18.5h.01M10 21h.01M14.5 22h.01" />
    </>
  ),
  storm: (
    <>
      <path d="M7 14h10.5a4 4 0 1 0-.9-7.9 6 6 0 0 0-11.4 2.2A3.3 3.3 0 0 0 7 14Z" />
      <path d="m12.5 14-2 4h3l-2 4" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" />
    </>
  ),
  check: (
    <>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M4 12h16M13 5l7 7-7 7" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3.5 13.8 9 19.5 11l-5.7 2-1.8 5.5L10.2 13 4.5 11l5.7-2Z" />
      <path d="M19 3.5v3M20.5 5h-3" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5" />
      <path d="M3.5 4v4.5H8M12 8v4l2.8 1.6" />
    </>
  ),
  x: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8 13.5 5h-3L12 2.8ZM12 21.2 10.5 19h3L12 21.2ZM21.2 12 19 13.5v-3l2.2 1.5ZM2.8 12 5 10.5v3L2.8 12ZM18.5 5.5 18 8.1l-2.1-2.1 2.6-.5ZM5.5 18.5 6 15.9 8.1 18l-2.6.5ZM18.5 18.5 15.9 18l2.1-2.1.5 2.6ZM5.5 5.5 8.1 6 6 8.1l-.5-2.6Z" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.4-2h5l1.4 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-8Z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </>
  ),
  chevronLeft: (
    <>
      <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
    </>
  ),
  qr: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <path d="M13.5 13.5h3v3h-3zM17.5 17.5h3v3h-3z" />
    </>
  ),
  language: (
    <>
      <path d="M3.5 6h9M8 3.5V6M5 6c.6 3.4 2.7 6.4 6 8M11 6c-.6 3.4-2.7 6.4-6 8" />
      <path d="m12.5 20.5 4-9.5 4 9.5M13.8 17.5h5.4" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <path d="m7 9.5 3 2.7-3 2.8M12.5 15.5H17" />
    </>
  ),
  play: (
    <>
      <path d="M8 5.5v13l10-6.5L8 5.5Z" />
    </>
  ),
  stop: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
    </>
  ),
  flag: (
    <>
      <path d="M5 21V4M5 4.5c4-2 6 1.5 10 0v8c-4 2-6-1.5-10 0" />
    </>
  ),
};

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths[name] ?? paths.sparkle}
    </svg>
  );
}

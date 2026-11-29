import type { PlatformId } from "../types";

type IconProps = { size?: number };

export function Mark({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="7" fill="#ff5c6c" />
      <path d="M7 12h10M12 7v10" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function stroke(size: number) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function IconHome({ size = 18 }: IconProps) {
  return (
    <svg {...stroke(size)}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
    </svg>
  );
}

export function IconPen({ size = 18 }: IconProps) {
  return (
    <svg {...stroke(size)}>
      <path d="M4 20h4l10-10-4-4L4 16z" />
      <path d="m13 7 4 4" />
    </svg>
  );
}

export function IconCalendar({ size = 18 }: IconProps) {
  return (
    <svg {...stroke(size)}>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  );
}

export function IconInbox({ size = 18 }: IconProps) {
  return (
    <svg {...stroke(size)}>
      <path d="M4 13h4l2 3h4l2-3h4v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
      <path d="M4 13 7 4h10l3 9" />
    </svg>
  );
}

export function IconBook({ size = 18 }: IconProps) {
  return (
    <svg {...stroke(size)}>
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5z" />
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 8H20" />
    </svg>
  );
}

export function IconUser({ size = 18 }: IconProps) {
  return (
    <svg {...stroke(size)}>
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19c1.5-3 3.8-4.5 7-4.5S17.5 16 19 19" />
    </svg>
  );
}

export function PlatformIcon({ id, size = 28 }: { id: PlatformId; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 32 32", "aria-hidden": true as const };
  switch (id) {
    case "instagram":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#e1306c" />
          <rect x="8" y="8" width="16" height="16" rx="5" stroke="white" strokeWidth="1.8" fill="none" />
          <circle cx="16" cy="16" r="3.5" stroke="white" strokeWidth="1.8" fill="none" />
          <circle cx="21.5" cy="10.5" r="1" fill="white" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#ff0033" />
          <path d="M13 12.5v7l6-3.5z" fill="white" />
        </svg>
      );
    case "telegram":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#2aa2de" />
          <path d="M8 16.2 22.5 10 19 23l-4.2-3.6-3.3 2.2z" fill="white" />
        </svg>
      );
    case "threads":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#f2f2f2" />
          <text x="16" y="21" textAnchor="middle" fontSize="15" fontFamily="sans-serif" fill="#111">
            @
          </text>
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#111" />
          <path d="M18 8c.6 2.4 2.2 4 4.6 4.4v2.4c-1.6 0-3.1-.5-4.4-1.4v6.4c0 3.2-2.4 5.4-5.4 5.4S7.4 23 7.4 19.8 9.8 14.4 12.8 14.4c.4 0 .8 0 1.2.1v2.6c-.4-.2-.8-.3-1.2-.3-1.4 0-2.4 1.1-2.4 2.6s1 2.6 2.4 2.6 2.4-1.2 2.4-2.8V8z" fill="white" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#1877f2" />
          <path d="M18 25v-7h2.4l.4-2.6H18v-1.7c0-.8.2-1.3 1.4-1.3H21V10.1c-.4 0-1.2-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2h-2.3V18H15.4v7z" fill="white" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#0a66c2" />
          <path d="M9 13h3v10H9zM10.5 8.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM15 13h2.9v1.4h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.6V23H21v-4.4c0-1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3V23H15z" fill="white" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#eceae4" />
          <path d="M9 9.5h3.2l3.1 4.2 3.6-4.2H22l-5.2 6 5.6 7.5h-3.2l-3.5-4.7-4 4.7H8.5l5.6-6.5z" fill="#111" />
        </svg>
      );
    case "bluesky":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#1185fe" />
          <path d="M10 11c2.2 1.7 4.6 5 6 6.8 1.4-1.8 3.8-5.1 6-6.8 1.6-1.2 4.2-2.1 4.2.8 0 .6-.3 4.8-.6 5.5-.8 2.6-3.6 3.3-6.1 2.9 4.4.7 5.5 3.2 3.1 5.6-4.6 4.6-6.6-1.2-7.1-2.7-.1-.3-.1-.3-.2 0-.5 1.5-2.5 7.3-7.1 2.7-2.4-2.4-1.3-4.9 3.1-5.6-2.5.4-5.3-.3-6.1-2.9-.3-.7-.6-4.9-.6-5.5 0-2.9 2.6-2 4.2-.8z" fill="white" />
        </svg>
      );
    case "mastodon":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#6364ff" />
          <path d="M16.2 9c3.6 0 4.8 2.2 5.1 6.4l.2 4.2h-2.2v-3.8c0-1.5-.6-2.3-1.9-2.3-1.4 0-2.1.9-2.1 2.7V18h-2.1v-2.8c0-1.8-.7-2.7-2.1-2.7-1.3 0-1.9.8-1.9 2.3v3.8H9l.2-4.2C9.5 11.2 10.7 9 14.3 9h1.9z" fill="white" />
        </svg>
      );
    case "pinterest":
      return (
        <svg {...common}>
          <rect width="32" height="32" rx="8" fill="#e60023" />
          <path d="M16 8.5a7.5 7.5 0 0 0-2.7 14.5c-.1-.6-.2-1.6 0-2.3l1.2-5.1s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.6 1.3 1.4 0 .9-.6 2.2-.8 3.4-.2.9.5 1.7 1.4 1.7 1.7 0 2.8-2.2 2.8-4.8 0-2-1.3-3.4-3.7-3.4-2.7 0-4.3 2-4.3 4.2 0 .8.2 1.3.6 1.7l.2.2-.2.8c-.1.3-.2.4-.5.3-1.4-.6-2-2.2-2-4 0-3 2.5-6.6 7.5-6.6 4 0 6.6 2.9 6.6 6 0 4.1-2.3 7.2-5.6 7.2-1.1 0-2.2-.6-2.5-1.3l-.7 2.6c-.2.9-.8 1.8-1.2 2.5A7.5 7.5 0 1 0 16 8.5z" fill="white" />
        </svg>
      );
  }
}

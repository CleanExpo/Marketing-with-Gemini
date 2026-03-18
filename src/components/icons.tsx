"use client";

import React from "react";

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

const defaults = (size = 16): IconProps => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

/* ─── Brand ─── */
export function IconBanana({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M4 13c3.5-2 8-2 10 1s3.5 6 6 7c-4.5.5-9-1-11-4S4 13 4 13z" />
      <path d="M5.14 17.86a5 5 0 0 1 0-7.78" />
    </svg>
  );
}

/* ─── Platform Icons ─── */
export function IconCamera({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

export function IconMusic({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

export function IconBriefcase({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}

export function IconTwitterX({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M4 4l7.07 9.27L4 20h1.6l5.88-5.62L16 20h4l-7.4-9.7L19.6 4H18l-5.5 5.25L8 4H4z" />
    </svg>
  );
}

export function IconFacebook({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

/* ─── Navigation Icons ─── */
export function IconSparkles({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
      <path d="M18 14l.75 2.25L21 17l-2.25.75L18 20l-.75-2.25L15 17l2.25-.75L18 14z" />
    </svg>
  );
}

export function IconCalendar({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

export function IconChart({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <line x1="18" x2="18" y1="20" y2="10" />
      <line x1="12" x2="12" y1="20" y2="4" />
      <line x1="6" x2="6" y1="20" y2="14" />
    </svg>
  );
}

export function IconTrend({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

export function IconFilm({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18M17 3v18M3 7.5h4M17 7.5h4M3 12h18M3 16.5h4M17 16.5h4" />
    </svg>
  );
}

export function IconPalette({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
      <circle cx="6.5" cy="12" r="0.5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.75 1.5-1.62 0-.42-.15-.8-.44-1.08a1.54 1.54 0 0 1-.43-1.08c0-.93.75-1.72 1.68-1.72H16c3.31 0 6-2.69 6-6 0-5.17-4.48-8.5-10-8.5z" />
    </svg>
  );
}

/* ─── Action Icons ─── */
export function IconThumbUp({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M7 10v12M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z" />
    </svg>
  );
}

export function IconThumbDown({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M17 14V2M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88z" />
    </svg>
  );
}

export function IconRefresh({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

export function IconSun({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" x2="12" y1="1" y2="3" />
      <line x1="12" x2="12" y1="21" y2="23" />
      <line x1="4.22" x2="5.64" y1="4.22" y2="5.64" />
      <line x1="18.36" x2="19.78" y1="18.36" y2="19.78" />
      <line x1="1" x2="3" y1="12" y2="12" />
      <line x1="21" x2="23" y1="12" y2="12" />
      <line x1="4.22" x2="5.64" y1="19.78" y2="18.36" />
      <line x1="18.36" x2="19.78" y1="5.64" y2="4.22" />
    </svg>
  );
}

export function IconMoon({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function IconToggleOn({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <rect width="20" height="12" x="2" y="6" rx="6" />
      <circle cx="16" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

export function IconToggleOff({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <rect width="20" height="12" x="2" y="6" rx="6" />
      <circle cx="8" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

export function IconCheck({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function IconCopy({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

export function IconArrowLeft({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <line x1="19" x2="5" y1="12" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

export function IconArrowRight({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <line x1="5" x2="19" y1="12" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export function IconRocket({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

export function IconUpload({ size, ...p }: IconProps) {
  return (
    <svg {...defaults(size)} {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

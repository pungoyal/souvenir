// Furniture shared across pages, so the same thing looks the same everywhere.

import Link from "next/link";

export function tone(deltaC: number): string {
  return deltaC > 0 ? "text-up" : deltaC < 0 ? "text-no-deep" : "text-soft";
}

export function EmptyState({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="card px-6 py-8 text-center">
      <p className="display text-xl font-semibold">{title}</p>
      {sub && <p className="mt-1 text-sm text-soft">{sub}</p>}
    </div>
  );
}

export function StatTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="card px-3.5 py-3">
      <p className="eyebrow">{label}</p>
      <p className="mono mt-1 truncate text-xl font-bold sm:text-2xl">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-soft">{sub}</p>}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-soft hover:text-ink"
    >
      <span aria-hidden>←</span> {children}
    </Link>
  );
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function Chevron({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      {...stroke}
      className="shrink-0"
      width="16"
      height="16"
      viewBox="0 0 18 18"
    >
      <path d={down ? "M5 7l4 4 4-4" : "M7 4l5 5-5 5"} />
    </svg>
  );
}

export function MicIcon({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" {...stroke} width={size} height={size} viewBox="0 0 20 20">
      <rect x="7" y="2" width="6" height="10" rx="3" />
      <path d="M4 10a6 6 0 0012 0M10 16v2" />
    </svg>
  );
}

export function LockIcon({ size = 11 }: { size?: number }) {
  return (
    <svg aria-hidden="true" {...stroke} width={size} height={size} viewBox="0 0 16 16">
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 015 0v2" />
    </svg>
  );
}

export function TodayIcon({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" {...stroke} width={size} height={size} viewBox="0 0 20 20">
      <rect x="3" y="4" width="14" height="13" rx="2" />
      <path d="M6.5 2.5v3M13.5 2.5v3M3 8.5h14" />
    </svg>
  );
}

export function CallsIcon({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" {...stroke} width={size} height={size} viewBox="0 0 20 20">
      <path d="M4 11.5V8.5l8.5-4v11L4 11.5z" />
      <path d="M12.5 7.5a3.2 3.2 0 010 5M6 12.5l1.2 4" />
    </svg>
  );
}

export function MoneyIcon({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" {...stroke} width={size} height={size} viewBox="0 0 20 20">
      <rect x="2.5" y="5" width="15" height="10" rx="2" />
      <circle cx="10" cy="10" r="2.25" />
      <path d="M5.5 10h.01M14.5 10h.01" />
    </svg>
  );
}

export function GroupIcon({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" {...stroke} width={size} height={size} viewBox="0 0 20 20">
      <circle cx="7.5" cy="7" r="2.75" />
      <path d="M2.5 16.5c.6-2.7 2.5-4 5-4s4.4 1.3 5 4" />
      <circle cx="13.5" cy="7.5" r="2.1" />
      <path d="M14.2 12.6c1.6.4 2.8 1.5 3.3 3.9" />
    </svg>
  );
}

export function PlayTriangle({ size = 10 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 12 12" fill="currentColor">
      <path d="M2.5 1.5v9l8-4.5z" />
    </svg>
  );
}

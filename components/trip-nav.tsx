"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/lib/routes";
import { CallsIcon, GroupIcon, MoneyIcon, TodayIcon } from "./ui";

export function TripNav({
  tripId,
  waiting,
  openCalls = 0,
  rosterCount = 0,
  variant = "dock",
}: {
  tripId: string;
  waiting: number;
  openCalls?: number;
  rosterCount?: number;
  variant?: "dock" | "rail";
}) {
  const pathname = usePathname();
  const home = routes.trip(tripId);
  const under = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const calls =
    under(routes.calls(tripId)) || under(`${home}/p`) || under(routes.newMarket(tripId));
  const money = under(routes.bills(tripId));
  const group =
    under(routes.members(tripId)) ||
    under(`${home}/member`) ||
    under(routes.recap(tripId)) ||
    under(routes.settings(tripId));
  const today = !calls && !money && !group;

  const items = [
    {
      href: home,
      label: "Today",
      active: today,
      badge: waiting,
      accent: true,
      icon: <TodayIcon />,
    },
    {
      href: routes.calls(tripId),
      label: "Calls",
      active: calls,
      badge: openCalls,
      accent: false,
      icon: <CallsIcon />,
    },
    {
      href: routes.bills(tripId),
      label: "Money",
      active: money,
      badge: 0,
      accent: false,
      icon: <MoneyIcon />,
    },
    {
      href: routes.members(tripId),
      label: "Group",
      active: group,
      badge: rosterCount,
      accent: false,
      icon: <GroupIcon />,
    },
  ];

  if (variant === "rail") {
    return (
      <nav aria-label="Trip" className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              item.active
                ? "border border-yes/35 bg-yes-tint text-yes-deep"
                : "border border-transparent text-soft hover:bg-surface hover:text-ink"
            }`}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            {item.badge > 0 && (
              <span
                className={`mono rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  item.accent
                    ? "bg-no text-on-no"
                    : item.active
                      ? "bg-yes/15 text-yes-deep"
                      : "bg-well text-soft"
                }`}
              >
                {item.badge}
                {item.accent && <span className="sr-only"> waiting on you</span>}
              </span>
            )}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav
      data-trip-nav
      aria-label="Trip"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 rounded-full border border-line/80 bg-surface/90 p-1.5 shadow-xl backdrop-blur-xl">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors ${
              item.active ? "bg-yes text-on-yes shadow-sm" : "text-soft hover:text-ink"
            }`}
          >
            <span className="relative">
              {item.icon}
              {item.accent && item.badge > 0 && (
                <span className="mono absolute -right-2.5 -top-1.5 min-w-[17px] rounded-full bg-no px-1 text-center text-[10px] font-bold leading-[17px] text-on-no">
                  {item.badge}
                  <span className="sr-only"> waiting on you</span>
                </span>
              )}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

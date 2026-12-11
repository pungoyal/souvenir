"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/lib/routes";
import { CallsIcon, GroupIcon, MoneyIcon, TodayIcon } from "./ui";

/** Balanced 4-tab trip spine — identical whether domestic or international. */
export function TripNav({ tripId, waiting }: { tripId: string; waiting: number }) {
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

  return (
    <nav
      data-trip-nav
      aria-label="Trip"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-4 px-2 text-[11px] font-semibold">
        <Tab href={home} label="Today" active={today} badge={waiting} icon={<TodayIcon />} />
        <Tab href={routes.calls(tripId)} label="Calls" active={calls} icon={<CallsIcon />} />
        <Tab href={routes.bills(tripId)} label="Money" active={money} icon={<MoneyIcon />} />
        <Tab href={routes.members(tripId)} label="Group" active={group} icon={<GroupIcon />} />
      </div>
    </nav>
  );
}

function Tab({
  href,
  label,
  active,
  badge = 0,
  icon,
}: {
  href: string;
  label: string;
  active: boolean;
  badge?: number;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 pt-1.5 pb-1 transition-colors ${
        active ? "text-ink" : "text-soft hover:text-ink"
      }`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-3 top-0 h-[2px] ${active ? "bg-tab-active" : "bg-transparent"}`}
      />
      <span className="relative">
        {icon}
        {badge > 0 && (
          <span className="mono absolute -right-2.5 -top-1.5 min-w-[17px] rounded-full bg-no px-1 text-center text-[10px] font-bold leading-[17px] text-on-no">
            {badge}
            <span className="sr-only"> waiting on you</span>
          </span>
        )}
      </span>
      <span>{label}</span>
    </Link>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/lib/routes";
import { Logo } from "./logo";

/** Steps aside inside a trip, which has its own header; only the client knows the pathname. */
export function AppBar({ signedIn, children }: { signedIn: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/t/")) {
    return <div className="pt-[env(safe-area-inset-top)]" />;
  }
  const onLanding = !signedIn && pathname === "/";

  return (
    <header className="pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 pt-4 sm:px-6">
        <Link
          href={signedIn ? routes.trips : routes.home}
          className="flex min-h-11 items-center gap-2.5"
        >
          <Logo size={32} className="rounded-[22%]" />
          <span className="display text-[22px] font-bold tracking-tight">Souvenir</span>
        </Link>

        {onLanding && (
          <nav
            aria-label="Sections"
            className="mx-auto hidden items-center gap-6 text-sm font-medium text-soft md:flex"
          >
            <a href="#calls" className="transition-colors hover:text-ink">
              Calls
            </a>
            <a href="#split" className="transition-colors hover:text-ink">
              Split
            </a>
            <a href="#interpreter" className="transition-colors hover:text-ink">
              Interpreter
            </a>
            <a href="#vault" className="transition-colors hover:text-ink">
              Privacy
            </a>
          </nav>
        )}

        <div className={`${onLanding ? "ml-auto md:ml-0" : "ml-auto"} flex items-center gap-2`}>
          {children}
          {onLanding && (
            <a
              href="#start"
              className="btn btn-no hidden min-h-10 px-4 text-sm font-bold sm:inline-flex"
            >
              Open a trip →
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

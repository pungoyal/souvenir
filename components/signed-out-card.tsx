import Link from "next/link";
import { Logo } from "@/components/logo";
import { routes } from "@/lib/routes";

export function SignedOutCard({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card mx-auto mt-6 max-w-md overflow-hidden text-center">
      <div className="p-6 sm:p-7">
        <Logo size={48} className="mx-auto rounded-xl" />
        <p className="eyebrow mt-4">{eyebrow}</p>
        <p className="display mt-1 text-3xl font-semibold leading-none">Souvenir</p>
        {children}
      </div>
    </div>
  );
}

export function SignedOutNotice({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <SignedOutCard eyebrow={eyebrow}>
      <p className="mt-4 rounded-[10px] border border-no/30 bg-no-tint px-3 py-2 text-sm font-semibold text-no-deep">
        {children}
      </p>
      <Link
        href={routes.home}
        className="mt-3 block text-sm font-semibold text-link hover:underline"
      >
        Go home
      </Link>
    </SignedOutCard>
  );
}

export function deadLink(state: string | null, what = "link", expiredHint = ""): string {
  if (state === "used") return `That ${what} has already been used.`;
  if (state === "expired")
    return `That ${what} has expired.${expiredHint ? ` ${expiredHint}` : ""}`;
  return `That ${what} isn't valid.`;
}

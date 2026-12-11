import Link from "next/link";
import { JoinAsMember } from "@/components/join-as-member";
import { JoinForm } from "@/components/join-form";
import { JoinPreview } from "@/components/join-preview";
import { Postmark } from "@/components/postmark";
import { deadLink, SignedOutCard, SignedOutNotice } from "@/components/signed-out-card";
import { SignInKeepingSecret } from "@/components/take-key";
import { findInvite, tripFor, tripPreview } from "@/lib/data";
import { inviteState } from "@/lib/invites";
import { routes, signInThen } from "@/lib/routes";
import { currentMember } from "@/lib/session";
import { DESTINATIONS } from "@/lib/talk";

// Signed-out reachable: the code is a bearer token, hence short-lived and revocable
// (lib/invites.ts). The preview and the trip's key ride in the fragment.
export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [invite, me] = await Promise.all([findInvite(code), currentMember()]);

  const state = invite && inviteState(invite, new Date());
  if (!invite || state !== "live") {
    return (
      <SignedOutNotice eyebrow="You've been invited">{deadLink(state || null)}</SignedOutNotice>
    );
  }

  const preview = await tripPreview(invite.tripId);
  if (!preview) {
    return <SignedOutNotice eyebrow="You've been invited">That trip is gone.</SignedOutNotice>;
  }
  const there = DESTINATIONS[preview.trip.destination];
  const place = there?.place ?? preview.trip.destination;
  const year = (preview.trip.startsOn ?? String(new Date().getFullYear())).slice(0, 4);
  const seated = me ? await tripFor(me.id, invite.tripId) : null;

  return (
    <SignedOutCard eyebrow="You're invited to a sealed trip">
      <div className="mt-4 rounded-[14px] border border-line bg-paper p-4 text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="eyebrow">
              {there?.flag} {place}
            </p>
            <p className="mt-1 text-xs text-soft">
              {preview.organiser ? `${preview.organiser.name} saved you a seat · ` : ""}
              {preview.memberCount} at the table
              {preview.names.length > 0 && `: ${preview.names.join(", ")}`}
              {preview.memberCount > preview.names.length && "…"}
            </p>
          </div>
          <Postmark place={place} year={year} top="Seat" size={58} className="text-sun-deep" />
        </div>
        <JoinPreview code={code} sealed={invite.preview} />
      </div>

      {me && seated ? (
        <>
          <p className="mt-4 text-sm text-soft">You&apos;re already on this trip.</p>
          <JoinAsMember code={code} name={me.name} tripName={place} seated />
          <Link
            href={routes.trip(invite.tripId)}
            className="mt-2 block text-sm font-semibold text-link hover:underline"
          >
            Open the trip →
          </Link>
        </>
      ) : me ? (
        <JoinAsMember code={code} name={me.name} tripName={place} />
      ) : (
        <>
          <JoinForm code={code} label={invite.label} />
          <p className="mt-4 text-xs text-soft">
            Already on another trip?{" "}
            <SignInKeepingSecret
              code={code}
              href={signInThen(routes.join(code))}
              className="text-link hover:underline"
            >
              Sign in
            </SignInKeepingSecret>{" "}
            and this link will seat you.
          </p>
        </>
      )}

      <p className="mono mt-4 text-[11px] text-soft">
        Free · Passkey sign-in · Readable only by your group
      </p>
    </SignedOutCard>
  );
}

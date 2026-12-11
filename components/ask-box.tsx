import { routes } from "@/lib/routes";

/** A plain GET form into the new-prediction page, so it works before hydration. */
export function AskBox({ tripId, placeholder }: { tripId: string; placeholder: string }) {
  return (
    <form action={routes.newMarket(tripId)} className="card flex items-center gap-2 p-2 pl-3.5">
      <label htmlFor="ask" className="sr-only">
        Ask the group
      </label>
      <input
        id="ask"
        name="q"
        type="text"
        required
        maxLength={200}
        autoComplete="off"
        placeholder={placeholder}
        className="min-h-10 min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-soft focus:outline-none"
      />
      <button type="submit" className="btn btn-ink min-h-10 shrink-0 px-3.5 text-sm">
        + Ask
      </button>
    </form>
  );
}

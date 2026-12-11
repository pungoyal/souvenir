import { Bills } from "@/components/bills";
import { Sealed } from "@/components/sealed";
import { FX_SURCHARGE_BPS } from "@/lib/fx";
import { lingoOf } from "@/lib/lingo";
import { tripRate } from "@/lib/rates";
import { requireTrip } from "@/lib/session";
import { CURRENCY_SYMBOL } from "@/lib/split";
import { currencyName, isDomestic, tripCurrencies } from "@/lib/trips";

export default async function BillsPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { me, trip } = await requireTrip(tripId);
  const t = lingoOf(me.lingo);
  const currencies = tripCurrencies(trip);
  // The rate is public and names only the pair; the bills stay on the phone.
  const rate = await tripRate(currencies);

  const note = isDomestic(trip)
    ? `Everything in ${currencyName(currencies[0])}.`
    : rate
      ? `${currencyName(currencies[0])} there, ${currencyName(currencies[1])} at home, settled together in ${currencyName(currencies[1])} at the day's rate plus ${FX_SURCHARGE_BPS / 100}% to cover the exchange.`
      : `${currencyName(currencies[0])} there, ${currencyName(currencies[1])} at home. Each settles on its own.`;

  const pairPill =
    currencies.length > 1
      ? `${currencies[0].toUpperCase()} ${CURRENCY_SYMBOL[currencies[0]]} → ${currencies[1].toUpperCase()} ${CURRENCY_SYMBOL[currencies[1]]}`
      : `${currencies[0].toUpperCase()} ${CURRENCY_SYMBOL[currencies[0]]}`;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="display text-[30px] font-semibold leading-tight">{t.billsTitle}</h1>
        <span className="mono shrink-0 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-semibold tracking-wider text-soft">
          {pairPill}
        </span>
      </div>
      <Sealed>
        <Bills currencies={currencies} rate={rate} note={note} />
      </Sealed>
    </div>
  );
}

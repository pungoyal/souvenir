import { useId } from "react";

/** Archival dashed passport postmark stamp; everything it says is also said in words beside it. */
export function Postmark({
  place,
  year,
  top,
  bottom,
  size = 82,
  className = "",
}: {
  place: string;
  year: string;
  top: string;
  bottom?: string;
  size?: number;
  className?: string;
}) {
  const id = useId();
  const once = `${place} · ${year} · `.toUpperCase();
  const rim = (once.length < 18 ? once + once : once).trimEnd();
  return (
    <svg
      role="img"
      aria-label={`Postmark: ${place}, ${year}`}
      width={size}
      height={size}
      viewBox="0 0 84 84"
      className={`shrink-0 -rotate-12 ${className}`}
    >
      <defs>
        <path id={id} d="M42 42 m-30 0 a30 30 0 1 1 60 0 a30 30 0 1 1 -60 0" />
      </defs>
      <circle
        cx="42"
        cy="42"
        r="39"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <circle
        cx="42"
        cy="42"
        r="22.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="2 3"
        opacity="0.55"
      />
      <text fontFamily="var(--font-mono)" fontSize="7.5" fontWeight="600" fill="currentColor">
        <textPath href={`#${id}`} textLength="182" lengthAdjust="spacing">
          {rim}
        </textPath>
      </text>
      <text
        x="42"
        y={bottom ? 41 : 45}
        textAnchor="middle"
        fontFamily="var(--font-mono)"
        fontSize={top.length > 5 ? 9 : 11}
        fontWeight="700"
        letterSpacing="0.8"
        fill="currentColor"
      >
        {top.toUpperCase()}
      </text>
      {bottom && (
        <text
          x="42"
          y="52"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="8"
          fontWeight="600"
          letterSpacing="1"
          fill="currentColor"
          opacity="0.85"
        >
          {bottom.toUpperCase()}
        </text>
      )}
    </svg>
  );
}

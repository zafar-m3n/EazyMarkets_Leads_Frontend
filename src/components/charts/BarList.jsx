import React, { useRef } from "react";
import { gsap, seconds, useGSAP } from "@/lib/motion";

export const BarsSkeleton = () => (
  <div className="space-y-4 py-1" role="status" aria-label="Loading">
    {Array.from({ length: 6 }, (_, i) => (
      <span key={i} className="skeleton block h-4" />
    ))}
  </div>
);

// Horizontal bars with the name and number written out, so colour is never needed to read them.
// rows: { key, label, count, barClass }
const BarList = ({ rows, onSelect, unit = "leads" }) => {
  const ref = useRef(null);
  const max = Math.max(1, ...rows.map((row) => row.count));

  useGSAP(
    () => {
      gsap.from(".bar", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: seconds(0.6),
        stagger: seconds(0.03),
      });
    },
    { scope: ref },
  );

  const Row = onSelect ? "button" : "div";

  return (
    <ul ref={ref} className="-mx-2 space-y-0.5">
      {rows.map((row) => (
        <li key={row.key}>
          <Row
            type={onSelect ? "button" : undefined}
            onClick={onSelect && (() => onSelect(row))}
            aria-label={`${row.label}: ${row.count} ${unit}`}
            className={`grid w-full grid-cols-[minmax(6rem,9rem)_1fr_3rem] items-center gap-3 rounded-lg px-2 py-1.5 text-left ${
              onSelect ? "transition-colors hover:bg-hover" : ""
            }`}
          >
            <span className="truncate text-[13px] text-muted">{row.label}</span>
            <span className="h-2 rounded-full bg-raised">
              <span
                className={`bar block h-full rounded-full ${row.barClass}`}
                style={{
                  width: row.count ? `max(4px, ${(row.count / max) * 100}%)` : 0,
                }}
              />
            </span>
            <span className="text-right text-[13px] font-semibold tabular-nums">{row.count.toLocaleString()}</span>
          </Row>
        </li>
      ))}
    </ul>
  );
};

export default BarList;

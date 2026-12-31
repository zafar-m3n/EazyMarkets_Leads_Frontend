import React, { useRef } from "react";
import Tooltip from "@/components/ui/Tooltip";
import { gsap, seconds, useGSAP } from "@/lib/motion";

// Leads per day for the last days, as columns. days: { day: "YYYY-MM-DD", count }
const DailyColumns = ({ days }) => {
  const ref = useRef(null);
  const max = Math.max(1, ...days.map((d) => d.count));
  const label = (day, options) => new Date(`${day}T12:00`).toLocaleDateString(undefined, options);

  useGSAP(
    () => {
      gsap.from(".column", {
        scaleY: 0,
        transformOrigin: "bottom center",
        duration: seconds(0.6),
        stagger: seconds(0.025),
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <div className="flex h-36 items-end gap-1.5 border-b border-line">
        {days.map(({ day, count }) => (
          <Tooltip key={day} content={`${label(day, { day: "numeric", month: "short" })}: ${count} leads`}>
            <div
              tabIndex={0}
              aria-label={`${label(day, { day: "numeric", month: "long" })}: ${count} leads`}
              className="group flex h-full flex-1 items-end rounded-t-md hover:bg-raised focus-visible:bg-raised"
            >
              <span
                className="column block w-full rounded-t-[4px] bg-accent group-hover:bg-accent-hover"
                style={{
                  height: count ? `max(3px, ${(count / max) * 100}%)` : 0,
                }}
              />
            </div>
          </Tooltip>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-faint">
        <span>{label(days[0].day, { day: "numeric", month: "short" })}</span>
        <span>Today</span>
      </div>
    </div>
  );
};

export default DailyColumns;

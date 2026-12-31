import React, { useRef } from "react";
import Icon from "@/components/ui/Icon";
import { gsap, seconds, useGSAP } from "@/lib/motion";

// Counts up to the value. Only the animation writes the text, so React never shows a stale number.
const CountUp = ({ value, decimals }) => {
  const ref = useRef(null);
  const shown = useRef(0);

  useGSAP(
    () => {
      const counter = { n: shown.current };
      gsap.to(counter, {
        n: value,
        duration: seconds(0.7),
        ease: "power2.out",
        onUpdate: () => {
          shown.current = counter.n;
          ref.current.textContent = (decimals ? counter.n : Math.round(counter.n)).toLocaleString(undefined, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          });
        },
      });
    },
    { dependencies: [value, decimals] },
  );

  return <span ref={ref} />;
};

// A number on a dashboard. With onClick it opens the leads it counts.
const StatCard = ({ label, value, hint, decimals = 0, onClick }) => {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`card group relative flex flex-col justify-start p-5 text-left ${onClick ? "transition-colors hover:border-line-strong hover:bg-raised" : ""}`}
    >
      <span className="block text-[13px] text-muted">{label}</span>
      <span className="mt-2 block font-display text-3xl leading-none font-semibold tabular-nums">
        {value == null ? <span className="skeleton block h-8 w-16" /> : <CountUp value={value} decimals={decimals} />}
      </span>
      {hint && <span className="mt-2 block text-[13px] text-faint">{hint}</span>}
      {onClick && (
        <Icon
          icon="lucide:arrow-up-right"
          width={16}
          className="absolute top-4 right-4 text-faint opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        />
      )}
    </Tag>
  );
};

export default StatCard;

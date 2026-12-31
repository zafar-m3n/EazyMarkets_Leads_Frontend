import React, { useRef } from "react";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import { gsap, seconds, useGSAP } from "@/lib/motion";

const ACTIONS = [
  { key: "assign", label: "Assign", icon: "lucide:user-round-check" },
  { key: "status", label: "Status", icon: "lucide:tag" },
  { key: "source", label: "Source", icon: "lucide:megaphone" },
  { key: "delete", label: "Delete", icon: "lucide:trash-2" },
];

const BulkBar = ({ count, onAction, onClear }) => {
  const barRef = useRef(null);

  useGSAP(() => {
    gsap.from(barRef.current, { y: 24, opacity: 0, duration: seconds(0.22) });
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-3">
      <div
        ref={barRef}
        role="toolbar"
        aria-label="Actions for the selected leads"
        className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-line bg-surface p-2 shadow-float"
      >
        <span className="px-2 text-[13px] font-semibold whitespace-nowrap tabular-nums sm:px-3">{count} selected</span>
        {ACTIONS.map((action) => (
          <Button
            key={action.key}
            variant="ghost"
            size="sm"
            icon={action.icon}
            onClick={() => onAction(action.key)}
            aria-label={action.label}
            className={`!px-2.5 ${action.key === "delete" ? "!text-danger-ink hover:!bg-danger-soft" : ""}`}
          >
            <span className="hidden sm:inline">{action.label}</span>
          </Button>
        ))}
        <IconButton icon="lucide:x" label="Clear selection" onClick={onClear} />
      </div>
    </div>
  );
};

export default BulkBar;

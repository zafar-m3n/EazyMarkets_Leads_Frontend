import React from "react";
import { TONES } from "@/utils/leadColors";

const Badge = ({ text, color = "gray", children }) => (
  <span
    className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONES[color].badge}`}
  >
    <span className={`size-1.5 shrink-0 rounded-full ${TONES[color].bar}`} />
    <span className="truncate">{text}</span>
    {children}
  </span>
);

export default Badge;

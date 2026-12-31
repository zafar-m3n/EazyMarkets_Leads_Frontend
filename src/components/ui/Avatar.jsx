import React from "react";
import { initialsFromName } from "@/utils/initials";

const SIZES = {
  sm: "size-7 text-[11px]",
  md: "size-9 text-xs",
  lg: "size-12 text-base",
};

const Avatar = ({ name, size = "md" }) => (
  <span
    aria-hidden="true"
    className={`inline-flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent-ink ${SIZES[size]}`}
  >
    {initialsFromName(name)}
  </span>
);

export default Avatar;

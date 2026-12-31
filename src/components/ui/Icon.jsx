import React from "react";
import { Icon as Iconify } from "@iconify/react";

// The box keeps its size while the icon loads, so nothing jumps.
const Icon = ({ icon, width = 18, className = "" }) => (
  <span className={`inline-flex shrink-0 ${className}`} style={{ width, height: width }} aria-hidden="true">
    <Iconify icon={icon} width={width} height={width} />
  </span>
);

export default Icon;

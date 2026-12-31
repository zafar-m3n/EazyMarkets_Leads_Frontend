import React from "react";

const Logo = ({ markOnly = false }) => (
  <img
    src={markOnly ? "/favicon.png" : "/logo.png"}
    alt="EazyMarkets"
    className={markOnly ? "size-8 shrink-0 object-contain" : "h-9 w-auto shrink-0"}
  />
);

export default Logo;

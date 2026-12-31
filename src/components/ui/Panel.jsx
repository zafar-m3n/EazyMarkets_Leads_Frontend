import React from "react";

const Panel = ({ title, action, className = "", children }) => (
  <section className={`card flex min-w-0 flex-col ${className}`}>
    <div className="flex min-h-12 items-center justify-between gap-4 px-5 pt-4 pb-2">
      <h2 className="font-display text-base font-semibold">{title}</h2>
      {action}
    </div>
    <div className="flex-1 px-5 pb-5">{children}</div>
  </section>
);

export default Panel;

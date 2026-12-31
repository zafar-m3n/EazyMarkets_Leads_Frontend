import React from "react";
import Icon from "@/components/ui/Icon";

const Spinner = ({ message }) => (
  <div role="status" className="flex flex-col items-center gap-3 py-6 text-center text-muted">
    <Icon icon="lucide:loader-circle" width={28} className="animate-spin text-accent-ink" />
    {message}
  </div>
);

export default Spinner;

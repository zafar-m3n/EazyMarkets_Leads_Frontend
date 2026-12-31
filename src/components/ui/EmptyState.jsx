import React from "react";
import Icon from "@/components/ui/Icon";

const EmptyState = ({ icon = "lucide:inbox", title, children }) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-raised text-faint">
      <Icon icon={icon} width={22} />
    </span>
    <p className="font-medium">{title}</p>
    {children && <div className="mt-1 max-w-sm text-muted">{children}</div>}
  </div>
);

export default EmptyState;

import React, { useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { askForPopups, popupPermission } from "@/utils/popups";

const PopupPrompt = ({ className = "" }) => {
  const [permission, setPermission] = useState(popupPermission);
  if (permission !== "default" && permission !== "denied") return null;

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-warning-ink ${className}`}>
      <Icon icon="lucide:bell-off" width={16} />
      {permission === "default" ? (
        <>
          <span className="min-w-0 flex-1">Computer pop-ups are off.</span>
          <Button variant="secondary" size="sm" onClick={async () => setPermission(await askForPopups())}>
            Turn on
          </Button>
        </>
      ) : (
        <span className="min-w-0 flex-1">
          Computer pop-ups are blocked. Click the icon beside the web address and allow notifications.
        </span>
      )}
    </div>
  );
};

export default PopupPrompt;

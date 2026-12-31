import React from "react";
import { Link } from "react-router-dom";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import token from "@/lib/utilities";

const ACCOUNT_LINKS = {
  admin: {
    to: "/change-password",
    label: "Change password",
    icon: "lucide:key-round",
  },
  manager: {
    to: "/manager/profile",
    label: "My profile",
    icon: "lucide:circle-user-round",
  },
  sales_rep: {
    to: "/profile",
    label: "My profile",
    icon: "lucide:circle-user-round",
  },
};

const ITEM_CLASS =
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 font-medium text-muted hover:bg-hover hover:text-ink";

const ProfileMenu = ({ collapsed = false }) => {
  const user = token.getUserData();
  const accountLink = ACCOUNT_LINKS[user?.role?.value];

  return (
    <Popover className="border-t border-line p-3">
      <PopoverButton
        aria-label="Your account"
        className={`flex w-full items-center gap-3 overflow-hidden rounded-lg p-2 text-left transition-colors hover:bg-hover ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <Avatar name={user?.full_name} size={collapsed ? "sm" : "md"} />
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{user?.full_name}</span>
              <span className="block truncate text-xs text-muted">{user?.role?.label}</span>
            </span>
            <Icon icon="lucide:chevrons-up-down" width={16} className="text-faint" />
          </>
        )}
      </PopoverButton>

      <PopoverPanel
        anchor={{ to: "top start", gap: 8 }}
        transition
        className="z-50 w-72 rounded-xl border border-line bg-surface p-2 shadow-float transition duration-150 data-closed:translate-y-1 data-closed:opacity-0"
      >
        <p className="truncate px-3 pt-2 pb-3 text-[13px] text-muted">{user?.email}</p>
        {accountLink && (
          <Link to={accountLink.to} className={ITEM_CLASS}>
            <Icon icon={accountLink.icon} />
            {accountLink.label}
          </Link>
        )}
        {/* Logging out also opens the login page, see AppShell */}
        <button type="button" onClick={() => token.logout({ expired: false })} className={ITEM_CLASS}>
          <Icon icon="lucide:log-out" />
          Log out
        </button>
      </PopoverPanel>
    </Popover>
  );
};

export default ProfileMenu;

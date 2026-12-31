import React from "react";
import { Link, useLocation } from "react-router-dom";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import token from "@/lib/utilities";

const MENU_ITEMS = {
  admin: [
    {
      label: "Dashboard",
      icon: "lucide:layout-dashboard",
      path: "/admin/dashboard",
    },
    { label: "Leads", icon: "lucide:contact", path: "/admin/leads" },
    { label: "Reports", icon: "lucide:chart-column", path: "/admin/reports" },
    { label: "Export", icon: "lucide:download", path: "/admin/leads/export" },
    { label: "Users", icon: "lucide:user-round-cog", path: "/admin/users" },
    { label: "Teams", icon: "lucide:users-round", path: "/admin/teams" },
    { label: "Settings", icon: "lucide:settings", path: "/admin/settings" },
  ],
  manager: [
    {
      label: "Dashboard",
      icon: "lucide:layout-dashboard",
      path: "/manager/dashboard",
    },
    { label: "Team leads", icon: "lucide:contact", path: "/manager/leads" },
    { label: "My team", icon: "lucide:users-round", path: "/manager/team" },
  ],
  sales_rep: [
    { label: "Dashboard", icon: "lucide:layout-dashboard", path: "/dashboard" },
    { label: "My leads", icon: "lucide:contact", path: "/leads" },
  ],
};

const SidebarMenu = ({ collapsed = false }) => {
  const { pathname } = useLocation();
  const items = MENU_ITEMS[token.getUserData()?.role?.value] || [];

  // Pages inside a section keep it marked: importing is part of Leads, but Export has its own item.
  const activePath = items
    .map((item) => item.path)
    .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <nav aria-label="Main menu" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {items.map((item) => {
        const isActive = item.path === activePath;
        const link = (
          <Link
            key={item.path}
            to={item.path}
            aria-current={isActive ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            className={`flex h-10 items-center gap-3 overflow-hidden rounded-lg px-3 font-medium whitespace-nowrap transition-colors ${
              isActive ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-hover hover:text-ink"
            }`}
          >
            <Icon icon={item.icon} width={19} />
            {!collapsed && item.label}
          </Link>
        );

        return collapsed ? (
          <Tooltip key={item.path} content={item.label} placement="right">
            {link}
          </Tooltip>
        ) : (
          link
        );
      })}
    </nav>
  );
};

export default SidebarMenu;

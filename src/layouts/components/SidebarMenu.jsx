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
    { label: "Reminders", icon: "lucide:alarm-clock", path: "/admin/reminders" },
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
    { label: "Reminders", icon: "lucide:alarm-clock", path: "/manager/reminders" },
    { label: "My team", icon: "lucide:users-round", path: "/manager/team" },
  ],
  sales_rep: [
    { label: "Dashboard", icon: "lucide:layout-dashboard", path: "/dashboard" },
    { label: "My leads", icon: "lucide:contact", path: "/leads" },
    { label: "Reminders", icon: "lucide:alarm-clock", path: "/reminders" },
  ],
};

// What is overdue or still to come today. In the narrow menu only a dot fits.
const ReminderCount = ({ reminders, collapsed }) => {
  const count = reminders.overdue + reminders.today;
  if (count === 0) return null;

  const color = reminders.overdue > 0 ? "bg-danger text-white" : "bg-accent-soft text-accent-ink";
  return collapsed ? (
    <span
      className={`absolute top-2 right-2 size-2 rounded-full ${reminders.overdue > 0 ? "bg-danger" : "bg-accent"}`}
    />
  ) : (
    <span
      className={`ml-auto min-w-5 rounded-full px-1.5 py-0.5 text-center text-xs leading-4 font-semibold tabular-nums ${color}`}
      aria-label={reminders.overdue > 0 ? `${count} today, ${reminders.overdue} overdue` : `${count} today`}
    >
      {count}
    </span>
  );
};

const SidebarMenu = ({ collapsed = false, reminders }) => {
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
            className={`relative flex h-10 items-center gap-3 overflow-hidden rounded-lg px-3 font-medium whitespace-nowrap transition-colors ${
              isActive ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-hover hover:text-ink"
            }`}
          >
            <Icon icon={item.icon} width={19} />
            {!collapsed && item.label}
            {item.label === "Reminders" && reminders && <ReminderCount reminders={reminders} collapsed={collapsed} />}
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

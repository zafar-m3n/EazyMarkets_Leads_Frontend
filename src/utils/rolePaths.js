const DASHBOARD_PATHS = {
  admin: "/admin/dashboard",
  manager: "/manager/dashboard",
};
const LEADS_PATHS = { admin: "/admin/leads", manager: "/manager/leads" };
const REMINDERS_PATHS = { admin: "/admin/reminders", manager: "/manager/reminders" };

export const dashboardPath = (role) => DASHBOARD_PATHS[role] || "/dashboard";
export const leadsPath = (role) => LEADS_PATHS[role] || "/leads";
export const remindersPath = (role) => REMINDERS_PATHS[role] || "/reminders";

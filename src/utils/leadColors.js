// The full class names must stay written out, or Tailwind leaves them out of the build.
export const TONES = {
  blue: {
    bar: "bg-blue-500",
    badge: "bg-blue-500/12 text-blue-800",
  },
  yellow: {
    bar: "bg-yellow-500",
    badge: "bg-yellow-500/15 text-yellow-800",
  },
  indigo: {
    bar: "bg-indigo-500",
    badge: "bg-indigo-500/12 text-indigo-800",
  },
  purple: {
    bar: "bg-purple-500",
    badge: "bg-purple-500/12 text-purple-800",
  },
  orange: {
    bar: "bg-orange-500",
    badge: "bg-orange-500/12 text-orange-800",
  },
  red: {
    bar: "bg-red-500",
    badge: "bg-red-500/12 text-red-800",
  },
  pink: {
    bar: "bg-pink-500",
    badge: "bg-pink-500/12 text-pink-800",
  },
  teal: {
    bar: "bg-teal-500",
    badge: "bg-teal-500/12 text-teal-800",
  },
  green: { bar: "bg-accent", badge: "bg-accent-soft text-accent-ink" },
  gray: { bar: "bg-faint", badge: "bg-hover text-muted" },
};

const STATUS_COLORS = {
  new: "blue",
  call_back: "yellow",
  follow_up: "indigo",
  language_barrier: "purple",
  no_answer: "orange",
  not_interested: "red",
  wrong_number: "pink",
  user_busy: "teal",
  not_reachable: "gray",
  customer: "green",
};

export const getStatusColor = (statusValue = "") => STATUS_COLORS[String(statusValue).toLowerCase()] || "gray";

// Status counts from the dashboard API as rows for a bar chart, each in its status colour
export const statusBars = (rows = []) =>
  rows.map((row) => ({
    key: row.status_id,
    label: row.LeadStatus?.label || "No status",
    count: Number(row.count) || 0,
    barClass: TONES[getStatusColor(row.LeadStatus?.value)].bar,
  }));

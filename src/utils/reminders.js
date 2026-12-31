import { useEffect, useRef } from "react";

// Working hours, by the clock of the user's computer. Reminders only repeat inside them.
const WORK_DAYS = [1, 2, 3, 4, 5]; // Monday to Friday, Sunday is 0
const WORK_STARTS = 9;
const WORK_ENDS = 18;

const CHANGED_EVENT = "leadhive:reminders";

export const isWorkingTime = (time = Date.now()) => {
  const date = new Date(time);
  return WORK_DAYS.includes(date.getDay()) && date.getHours() >= WORK_STARTS && date.getHours() < WORK_ENDS;
};

const minutesFromNow = (minutes) => new Date(Date.now() + minutes * 60 * 1000);

const tenOClock = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(10, 0, 0, 0);
  return date;
};

const inAnHour = () => ({ label: "In 1 hour", at: minutesFromNow(60) });
const tomorrow = () => ({ label: "Tomorrow, 10 AM", at: tenOClock(1) });

export const reminderTimes = () => [
  inAnHour(),
  tomorrow(),
  { label: "Next Monday, 10 AM", at: tenOClock((8 - new Date().getDay()) % 7 || 7) },
];

export const snoozeTimes = () => [{ label: "15 minutes", at: minutesFromNow(15) }, inAnHour(), tomorrow()];

export const isDue = (lead) => !!lead?.remind_at && new Date(lead.remind_at).getTime() <= Date.now();

// "Today, 10:00 AM", "Tomorrow, 10:00 AM" or "Mon, 28 Dec, 10:00 AM"
export const formatReminder = (value) => {
  const date = new Date(value);
  const midnight = (day) => new Date(day).setHours(0, 0, 0, 0);
  const daysAway = Math.round((midnight(date) - midnight(Date.now())) / (24 * 60 * 60 * 1000));
  const sameYear = date.getFullYear() === new Date().getFullYear();

  const day =
    { "-1": "Yesterday", 0: "Today", 1: "Tomorrow" }[daysAway] ||
    date.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: sameYear ? undefined : "numeric",
    });
  return `${day}, ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

// A reminder can change from the pop-up, a lead or the Reminders page, and the others must follow.
export const remindersChanged = () => window.dispatchEvent(new Event(CHANGED_EVENT));

export const useRemindersChanged = (callback) => {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });
  useEffect(() => {
    const handleChange = () => latest.current();
    window.addEventListener(CHANGED_EVENT, handleChange);
    return () => window.removeEventListener(CHANGED_EVENT, handleChange);
  }, []);
};

import { useCallback, useEffect, useRef, useState } from "react";
import API from "@/services/index";
import { remindersChanged, useRemindersChanged } from "@/utils/reminders";

const CHECK_EVERY_MS = 60 * 1000;

// The user's own reminders: { due, overdue, today }, checked every minute. null until the first answer.
export const useDueReminders = () => {
  const [reminders, setReminders] = useState(null);
  const lastDue = useRef(null);
  const fetchGuard = useRef(0);

  const check = useCallback(async () => {
    const fetchId = ++fetchGuard.current;
    try {
      const res = await API.private.getMyReminders();
      if (fetchId !== fetchGuard.current || res.data?.code !== "OK") return;

      setReminders(res.data.data);

      // Lists on the page sort by overdue and today, so they need to know when one comes due.
      const due = res.data.data.due.map((lead) => `${lead.id}|${lead.remind_at}`).join();
      const isNews = lastDue.current !== null && lastDue.current !== due;
      lastDue.current = due;
      if (isNews) remindersChanged();
    } catch {
      // No message: it tries again in a minute, and one every minute would only be noise.
    }
  }, []);

  useRemindersChanged(check);

  useEffect(() => {
    const checkIfVisible = () => document.visibilityState === "visible" && check();

    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    // Browsers slow down or stop timers in tabs nobody looks at.
    document.addEventListener("visibilitychange", checkIfVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkIfVisible);
    };
  }, [check]);

  return reminders;
};

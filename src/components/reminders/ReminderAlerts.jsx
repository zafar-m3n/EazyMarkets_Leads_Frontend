import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import IconButton from "@/components/ui/IconButton";
import token from "@/lib/utilities";
import { leadName } from "@/utils/leadText";
import { showPopup } from "@/utils/popups";
import { formatReminder, isWorkingTime } from "@/utils/reminders";
import { leadsPath, remindersPath } from "@/utils/rolePaths";
import PopupPrompt from "./PopupPrompt";
import ReminderRow from "./ReminderRow";

const REPEAT_MS = 15 * 60 * 1000;
const ALERTS_KEY = "leadhive.reminderAlerts";

const keyOf = (lead) => `${lead.id}|${lead.remind_at}`;

// Shared by every tab: { [key]: { closedAt, notifiedAt } }
const readAlerts = () => {
  try {
    return JSON.parse(localStorage.getItem(ALERTS_KEY)) || {};
  } catch {
    return {};
  }
};
const writeAlerts = (alerts) => localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));

// The first time counts always, because someone chose it. Repeats wait for working hours.
const isTime = (last, now) => !last || (now - last >= REPEAT_MS && isWorkingTime(now));

// The card for reminders that are due. It stays until each one is handled, or comes back 15 minutes after
// it was closed. due is a new list after every check, so this runs once a minute.
const ReminderAlerts = ({ due }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState([]);

  const update = useCallback(() => {
    const now = Date.now();
    const saved = readAlerts();
    const alerts = {}; // only what is still due, so the list never grows
    const toNotify = [];

    for (const lead of due) {
      const { closedAt, notifiedAt } = saved[keyOf(lead)] || {};
      const isOpen = isTime(closedAt, now);
      const notify = isOpen && isTime(notifiedAt, now);
      if (notify) toNotify.push(lead);
      alerts[keyOf(lead)] = { closedAt: isOpen ? undefined : closedAt, notifiedAt: notify ? now : notifiedAt };
    }

    writeAlerts(alerts);
    setOpen(due.filter((lead) => !alerts[keyOf(lead)].closedAt));

    if (toNotify.length === 0) return;
    const role = token.getUserData()?.role?.value;
    const [first] = toNotify;
    showPopup(
      toNotify.length === 1
        ? {
            title: `Reminder: ${leadName(first)}`,
            body: [first.reminder_note, formatReminder(first.remind_at)].filter(Boolean).join("\n"),
            onClick: () => navigate(`${leadsPath(role)}?lead=${first.id}`),
          }
        : {
            title: `${toNotify.length} reminders are due`,
            body: toNotify.slice(0, 4).map(leadName).join(", "),
            onClick: () => navigate(remindersPath(role)),
          },
    );
  }, [due, navigate]);

  useEffect(() => {
    update();
  }, [update]);

  // Closed in another tab
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key !== ALERTS_KEY) return;
      const alerts = readAlerts();
      setOpen(due.filter((lead) => !alerts[keyOf(lead)]?.closedAt));
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [due]);

  const handleClose = () => {
    const alerts = readAlerts();
    for (const lead of open) alerts[keyOf(lead)] = { ...alerts[keyOf(lead)], closedAt: Date.now() };
    writeAlerts(alerts);
    setOpen([]);
  };

  if (open.length === 0) return null;

  // Straight in the body: an open lead or window blocks clicks on the rest of the page, but not here.
  // It moves to the left corner then, so it does not cover the lead.
  return createPortal(
    <section
      role="alertdialog"
      aria-label={open.length === 1 ? "Reminder due" : `${open.length} reminders due`}
      className="fixed inset-x-3 bottom-3 z-60 flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-line border-t-4 border-t-accent bg-surface shadow-float sm:left-auto sm:right-4 sm:bottom-4 sm:w-[30rem] [body:has([role=toolbar])_&]:bottom-24 sm:[body:has([id^=headlessui-dialog])_&]:right-auto sm:[body:has([id^=headlessui-dialog])_&]:left-4"
    >
      <div className="flex shrink-0 items-center justify-between py-2 pr-2 pl-5">
        <h2 className="font-display text-base font-semibold">
          {open.length === 1 ? "Reminder" : `${open.length} reminders are due`}
        </h2>
        <IconButton icon="lucide:x" label="Close for 15 minutes" onClick={handleClose} />
      </div>
      <ul className="divide-y divide-line overflow-y-auto px-5 pt-1 pb-5 app-scrollbar">
        {open.map((lead) => (
          <ReminderRow key={lead.id} lead={lead} />
        ))}
      </ul>
      <PopupPrompt className="shrink-0 border-t border-line bg-warning-soft px-5 py-2.5" />
    </section>,
    document.body,
  );
};

export default ReminderAlerts;

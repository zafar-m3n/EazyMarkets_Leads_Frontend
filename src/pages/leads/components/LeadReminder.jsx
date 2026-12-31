import React from "react";
import ReminderActions from "@/components/reminders/ReminderActions";
import ReminderForm from "@/components/reminders/ReminderForm";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { formatReminder, isDue } from "@/utils/reminders";

// The lead's one reminder. isAdding is held by the panel, because a status change can open the form too.
const LeadReminder = ({ lead, isAdding, onAddingChange }) => {
  if (!lead.assignee) return null; // nobody would be reminded

  if (!lead.remind_at) {
    return isAdding ? (
      <div className="rounded-xl border border-line p-4">
        <h3 className="mb-3 font-medium">When should we remind {lead.assignee.full_name || "them"}?</h3>
        <ReminderForm lead={lead} onClose={() => onAddingChange(false)} />
      </div>
    ) : (
      <Button
        variant="secondary"
        icon="lucide:alarm-clock-plus"
        className="w-full"
        onClick={() => onAddingChange(true)}
      >
        Set a reminder
      </Button>
    );
  }

  const due = isDue(lead);
  return (
    <div className={`rounded-xl p-4 ${due ? "bg-danger-soft" : "bg-accent-soft"}`}>
      <p className={`flex items-center gap-2 font-semibold ${due ? "text-danger-ink" : "text-accent-ink"}`}>
        <Icon icon="lucide:alarm-clock" />
        {due && "Due: "}
        {formatReminder(lead.remind_at)}
      </p>
      {lead.reminder_note && <p className="mt-1 break-words">{lead.reminder_note}</p>}
      <div className="mt-3">
        <ReminderActions key={lead.remind_at} lead={lead} />
      </div>
    </div>
  );
};

export default LeadReminder;

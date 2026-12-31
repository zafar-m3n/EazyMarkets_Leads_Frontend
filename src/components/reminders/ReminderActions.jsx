import React, { useState } from "react";
import API from "@/services/index";
import TextArea from "@/components/form/TextArea";
import Button from "@/components/ui/Button";
import Notification from "@/components/ui/Notification";
import { isDue, remindersChanged, snoozeTimes } from "@/utils/reminders";
import { saveReminder } from "@/utils/saveReminder";
import ReminderForm from "./ReminderForm";

const DoneForm = ({ lead, onClose }) => {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!note.trim() || saving) return;

    setSaving(true);
    try {
      await API.private.updateLead(lead.id, { notes: note.trim(), completes_reminder: lead.remind_at });
      Notification.success("Reminder done, note saved");
      onClose();
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to mark the reminder as done");
      setSaving(false);
      if (err.response?.status !== 409) return; // 409: it changed somewhere else, so load it again
    }
    remindersChanged();
  };

  return (
    <div className="space-y-2">
      <TextArea
        aria-label="What happened"
        placeholder="What happened?"
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSave();
        }}
        autoFocus
      />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave} loading={saving} disabled={!note.trim()}>
          Save and finish
        </Button>
      </div>
    </div>
  );
};

const SnoozeChoices = ({ lead, onClose, onOwnTime }) => {
  const [times] = useState(snoozeTimes);
  const [saving, setSaving] = useState(false);

  const handleSnooze = async (at) => {
    setSaving(true);
    if (await saveReminder(lead.id, { at, note: lead.reminder_note })) onClose();
    else setSaving(false);
  };

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Snooze for">
      {times.map((time) => (
        <Button key={time.label} variant="secondary" size="sm" disabled={saving} onClick={() => handleSnooze(time.at)}>
          {time.label}
        </Button>
      ))}
      <Button variant="secondary" size="sm" disabled={saving} onClick={onOwnTime}>
        Pick a time
      </Button>
      <Button variant="ghost" size="sm" disabled={saving} onClick={onClose}>
        Cancel
      </Button>
    </div>
  );
};

// The buttons for one reminder. Each opens in place, so they also work inside the pop-up card.
const ReminderActions = ({ lead }) => {
  const [open, setOpen] = useState(null); // "done", "snooze" or "change"
  const [removing, setRemoving] = useState(false);
  const close = () => setOpen(null);
  const due = isDue(lead);

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await API.private.removeReminder(lead.id);
      Notification.success("Reminder removed");
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to remove the reminder");
    } finally {
      setRemoving(false);
      remindersChanged();
    }
  };

  if (open === "done") return <DoneForm lead={lead} onClose={close} />;
  if (open === "snooze") return <SnoozeChoices lead={lead} onClose={close} onOwnTime={() => setOpen("change")} />;
  if (open === "change") return <ReminderForm lead={lead} onClose={close} />;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="secondary" icon="lucide:check" onClick={() => setOpen("done")}>
        Done
      </Button>
      {due ? (
        <Button size="sm" variant="secondary" icon="lucide:alarm-clock" onClick={() => setOpen("snooze")}>
          Snooze
        </Button>
      ) : (
        <Button size="sm" variant="secondary" icon="lucide:pencil" onClick={() => setOpen("change")}>
          Change
        </Button>
      )}
      {!due && (
        <Button size="sm" variant="ghost" loading={removing} onClick={handleRemove}>
          Remove
        </Button>
      )}
    </div>
  );
};

export default ReminderActions;

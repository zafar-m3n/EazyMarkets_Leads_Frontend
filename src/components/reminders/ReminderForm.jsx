import React, { useState } from "react";
import Button from "@/components/ui/Button";
import { askForPopups } from "@/utils/popups";
import { saveReminder } from "@/utils/saveReminder";
import ReminderFields from "./ReminderFields";

const ReminderForm = ({ lead, onClose }) => {
  const [value, setValue] = useState({
    at: lead.remind_at && new Date(lead.remind_at) > new Date() ? new Date(lead.remind_at) : null,
    note: lead.reminder_note || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.at) return;

    askForPopups(); // while the click still counts; the answer can come later
    setSaving(true);
    if (await saveReminder(lead.id, value)) onClose();
    else setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <ReminderFields value={value} onChange={setValue} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={saving} disabled={!value.at}>
          Save reminder
        </Button>
      </div>
    </form>
  );
};

export default ReminderForm;

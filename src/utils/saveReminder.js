import API from "@/services/index";
import Notification from "@/components/ui/Notification";
import { formatReminder, remindersChanged } from "./reminders";

// Saves a reminder and tells everyone. Returns false when it failed.
export const saveReminder = async (leadId, { at, note }) => {
  try {
    await API.private.setReminder(leadId, { at: at.toISOString(), note });
    Notification.success(`Reminder set for ${formatReminder(at)}`);
    remindersChanged();
    return true;
  } catch (err) {
    Notification.error(err.response?.data?.error || "Failed to set the reminder");
    return false;
  }
};

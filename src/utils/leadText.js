import { formatDate } from "@/utils/formatDate";

export const leadName = (lead) => [lead?.first_name, lead?.last_name].filter(Boolean).join(" ") || "Unnamed lead";

// A lead counts as contacted once something changed after it was created.
export const lastContact = (lead) =>
  new Date(lead.created_at).getTime() === new Date(lead.updated_at).getTime()
    ? "Not contacted"
    : formatDate(lead.updated_at);

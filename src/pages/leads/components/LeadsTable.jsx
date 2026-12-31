import React from "react";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import IconButton from "@/components/ui/IconButton";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { formatDate, formatDateTime } from "@/utils/formatDate";
import { lastContact, leadName } from "@/utils/leadText";
import { hasPhone } from "@/utils/phone";
import { formatReminder, isDue } from "@/utils/reminders";
import AssigneePicker from "./AssigneePicker";
import StatusSelect from "./StatusSelect";

const SortHeader = ({ field, filters, onSort, className = "", children }) => {
  const active = filters.orderBy === field;
  const direction = filters.orderDir === "DESC" ? "descending" : "ascending";

  return (
    <th className={`px-3 py-3 font-medium ${className}`} aria-sort={active ? direction : undefined}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`group inline-flex items-center gap-1 transition-colors hover:text-ink ${active ? "text-ink" : ""}`}
      >
        {children}
        <Icon
          icon={
            active ? (direction === "descending" ? "lucide:arrow-down" : "lucide:arrow-up") : "lucide:arrow-up-down"
          }
          width={13}
          className={active ? "" : "opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60"}
        />
      </button>
    </th>
  );
};

const ReminderBell = ({ lead }) =>
  lead.remind_at && (
    <span
      title={`Reminder: ${formatReminder(lead.remind_at)}${lead.reminder_note ? `, ${lead.reminder_note}` : ""}`}
      className={`flex shrink-0 ${isDue(lead) ? "text-danger-ink" : "text-accent-ink"}`}
    >
      <Icon icon="lucide:alarm-clock" width={15} />
      <span className="sr-only">
        {isDue(lead) ? "Reminder due" : "Reminder"} {formatReminder(lead.remind_at)}
      </span>
    </span>
  );

// Clicking anywhere on a lead opens it, except on the controls inside it.
const openOnClick = (lead, onOpen) => (e) => {
  if (e.currentTarget.contains(e.target) && !e.target.closest("button, a, input, label")) onOpen(lead);
};

const LeadsTable = ({
  leads,
  filters,
  onSort,
  onOpen,
  activeId,
  statuses,
  onStatusChange,
  canManage,
  assignableUsers,
  onAssign,
  onDelete,
  selectedIds,
  onSelectionChange,
}) => {
  const isDesktop = useIsDesktop();

  const allSelected = leads.length > 0 && selectedIds.length === leads.length;
  const toggle = (id) =>
    onSelectionChange(selectedIds.includes(id) ? selectedIds.filter((other) => other !== id) : [...selectedIds, id]);

  const checkbox = (lead) => (
    <input
      type="checkbox"
      checked={selectedIds.includes(lead.id)}
      onChange={() => toggle(lead.id)}
      aria-label={`Select ${leadName(lead)}`}
    />
  );
  const statusSelect = (lead) => (
    <StatusSelect status={lead.LeadStatus} options={statuses} onChange={(status) => onStatusChange(lead, status)} />
  );
  const assigneePicker = (lead) => (
    <AssigneePicker assignee={lead.assignee} users={assignableUsers} onPick={(user) => onAssign(lead, user)} />
  );
  const deleteButton = (lead) => (
    <IconButton
      icon="lucide:trash-2"
      label="Delete lead"
      onClick={() => onDelete(lead)}
      className="hover:!bg-danger-soft hover:!text-danger-ink"
    />
  );

  if (!isDesktop) {
    return (
      <ul className="divide-y divide-line">
        {leads.map((lead) => (
          <li key={lead.id} onClick={openOnClick(lead, onOpen)} className="cursor-pointer p-4 active:bg-hover">
            <div className="flex items-start gap-3">
              {canManage && <label className="-m-2 p-2 pt-2.5">{checkbox(lead)}</label>}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => onOpen(lead)} className="min-w-0 truncate font-semibold">
                    {leadName(lead)}
                  </button>
                  <ReminderBell lead={lead} />
                </div>
                <p className="mt-0.5 truncate text-[13px] text-muted">
                  {hasPhone(lead.phone) ? lead.phone : lead.email || lead.company || "No contact details"}
                </p>
              </div>
              {statusSelect(lead)}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-[13px] text-muted">
              {canManage ? assigneePicker(lead) : <span>{lead.LeadSource?.label || "No source"}</span>}
              <span className="flex shrink-0 items-center">
                {lastContact(lead)}
                {canManage && <span className="-my-2 -mr-2 ml-1">{deleteButton(lead)}</span>}
              </span>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="relative overflow-x-auto app-scrollbar">
      <table className="w-full table-fixed">
        <thead>
          <tr className="border-b border-line text-left text-[13px] text-muted">
            {canManage && (
              <th className="w-11 py-3 pl-5">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = selectedIds.length > 0 && !allSelected;
                  }}
                  onChange={() => onSelectionChange(allSelected ? [] : leads.map((lead) => lead.id))}
                  aria-label="Select every lead on this page"
                />
              </th>
            )}
            <SortHeader field="first_name" filters={filters} onSort={onSort} className="!pl-5">
              Lead
            </SortHeader>
            <th className="hidden w-40 px-3 py-3 font-medium xl:table-cell">Phone</th>
            <th className="w-44 px-3 py-3 font-medium">Status</th>
            <th className="hidden w-28 px-3 py-3 font-medium 2xl:table-cell">Source</th>
            {canManage && <th className="w-48 px-3 py-3 font-medium">Assigned to</th>}
            <SortHeader field="updated_at" filters={filters} onSort={onSort} className="w-36">
              Last contact
            </SortHeader>
            <SortHeader field="created_at" filters={filters} onSort={onSort} className="hidden w-36 2xl:table-cell">
              Created
            </SortHeader>
            {canManage && (
              <th className="w-14">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {leads.map((lead) => (
            <tr
              key={lead.id}
              onClick={openOnClick(lead, onOpen)}
              className={`cursor-pointer transition-colors ${
                lead.id === activeId || selectedIds.includes(lead.id) ? "bg-accent-soft/50" : "hover:bg-raised"
              }`}
            >
              {canManage && <td className="pl-5">{checkbox(lead)}</td>}
              <td className="py-2.5 pr-3 pl-5">
                <div className="flex items-center gap-3">
                  <Avatar name={leadName(lead)} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpen(lead)}
                        className="min-w-0 truncate rounded font-semibold"
                      >
                        {leadName(lead)}
                      </button>
                      <ReminderBell lead={lead} />
                    </div>
                    <p className="truncate text-[13px] text-muted">{lead.email || lead.company || "No email"}</p>
                  </div>
                </div>
              </td>
              <td className="hidden truncate px-3 tabular-nums xl:table-cell">
                {hasPhone(lead.phone) ? lead.phone : "–"}
              </td>
              <td className="px-3">{statusSelect(lead)}</td>
              <td className="hidden truncate px-3 text-muted 2xl:table-cell">{lead.LeadSource?.label || "–"}</td>
              {canManage && <td className="px-3">{assigneePicker(lead)}</td>}
              <td className="truncate px-3 text-muted" title={formatDateTime(lead.updated_at)}>
                {lastContact(lead)}
              </td>
              <td className="hidden truncate px-3 text-muted 2xl:table-cell" title={formatDateTime(lead.created_at)}>
                {formatDate(lead.created_at)}
              </td>
              {canManage && <td className="pr-3 text-right">{deleteButton(lead)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeadsTable;

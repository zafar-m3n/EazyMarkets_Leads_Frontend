import React, { useCallback, useEffect, useRef, useState } from "react";
import API from "@/services/index";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import IconButton from "@/components/ui/IconButton";
import Notification from "@/components/ui/Notification";
import Sheet from "@/components/ui/Sheet";
import { formatDateTime } from "@/utils/formatDate";
import { lastContact, leadName } from "@/utils/leadText";
import { hasPhone } from "@/utils/phone";
import { useRemindersChanged } from "@/utils/reminders";
import LeadFormModal from "./LeadFormModal";
import LeadNotes from "./LeadNotes";
import LeadReminder from "./LeadReminder";
import StatusSelect from "./StatusSelect";

// Changing a lead to one of these usually means there is a next call to plan.
const PLAN_NEXT_CALL = ["call_back", "follow_up"];

const Detail = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-[13px] text-muted">{label}</dt>
    <dd className="mt-0.5 font-medium break-words">{children || <span className="font-normal text-faint">–</span>}</dd>
  </div>
);

const PanelSkeleton = () => (
  <div className="space-y-6 p-6" role="status" aria-label="Loading lead">
    <div className="flex items-center gap-4">
      <span className="skeleton size-12 !rounded-full" />
      <span className="skeleton h-6 w-44" />
    </div>
    <span className="skeleton block h-10" />
    <span className="skeleton block h-40" />
    <span className="skeleton block h-28" />
  </div>
);

const LeadPanel = ({ leadId, leadIds, onOpen, onClose, statuses, sources, canManage, onChanged }) => {
  const [lead, setLead] = useState(null);
  const [failed, setFailed] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [saving, setSaving] = useState(false);
  const wantedId = useRef(null);

  const fetchLead = useCallback(async (id) => {
    wantedId.current = id;
    try {
      const res = await API.private.getLeadById(id);
      // Someone may already have moved on to the next lead.
      if (wantedId.current === id && res.data?.code === "OK") setLead(res.data.data);
    } catch (err) {
      if (wantedId.current !== id) return;
      setFailed(true);
      Notification.error(err.response?.data?.error || "Failed to fetch lead");
    }
  }, []);

  useEffect(() => {
    if (!leadId) return; // keep the lead on show while the panel slides out
    setLead(null);
    setFailed(false);
    setIsEditOpen(false);
    setIsAddingReminder(false);
    fetchLead(leadId);
  }, [leadId, fetchLead]);

  useRemindersChanged(() => leadId && fetchLead(leadId));

  const refresh = () => Promise.all([fetchLead(lead.id), onChanged()]);

  const save = async (data, message) => {
    setSaving(true);
    try {
      await API.private.updateLead(lead.id, data);
      Notification.success(message);
      setIsEditOpen(false);
      await refresh();
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to update lead");
    } finally {
      setSaving(false);
    }
  };

  const index = leadIds.indexOf(leadId);
  const previousId = leadIds[index - 1];
  const nextId = index >= 0 ? leadIds[index + 1] : undefined;

  return (
    <Sheet isOpen={!!leadId} onClose={onClose} label="Lead details" className="w-full max-w-xl">
      <div className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-3">
        <IconButton
          icon="lucide:chevron-up"
          label="Previous lead"
          disabled={!previousId}
          onClick={() => onOpen(previousId)}
        />
        <IconButton icon="lucide:chevron-down" label="Next lead" disabled={!nextId} onClick={() => onOpen(nextId)} />
        <span className="ml-1 text-[13px] text-muted tabular-nums">{lead && `Lead #${lead.id}`}</span>
        <div className="ml-auto flex gap-1">
          {canManage && lead && (
            <IconButton icon="lucide:pencil" label="Edit lead" onClick={() => setIsEditOpen(true)} />
          )}
          <IconButton icon="lucide:x" label="Close" onClick={onClose} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto app-scrollbar">
        {failed ? (
          <EmptyState icon="lucide:circle-alert" title="This lead could not be loaded">
            It may have been deleted, or given to someone else.
          </EmptyState>
        ) : !lead ? (
          <PanelSkeleton />
        ) : (
          <>
            <div className="space-y-5 p-5 md:p-6">
              <div className="flex items-center gap-4">
                <Avatar name={leadName(lead)} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl leading-tight font-semibold break-words">{leadName(lead)}</h2>
                  {lead.company && <p className="mt-0.5 truncate text-muted">{lead.company}</p>}
                </div>
                <StatusSelect
                  status={lead.LeadStatus}
                  options={statuses}
                  align="end"
                  onChange={(status) => {
                    save({ status_id: status.value }, "Status updated");
                    if (PLAN_NEXT_CALL.includes(status.code) && !lead.remind_at) setIsAddingReminder(true);
                  }}
                />
              </div>

              <LeadReminder lead={lead} isAdding={isAddingReminder} onAddingChange={setIsAddingReminder} />

              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-raised p-4">
                <Detail label="Phone">
                  {hasPhone(lead.phone) && <span className="tabular-nums">{lead.phone}</span>}
                </Detail>
                <Detail label="Email">{lead.email}</Detail>
                <Detail label="Assigned to">{lead.assignee?.full_name || lead.assignee?.email}</Detail>
                <Detail label="Source">{lead.LeadSource?.label}</Detail>
                <Detail label="Country">{lead.country}</Detail>
                <Detail label="Last contact">{lastContact(lead)}</Detail>
                <Detail label="Created">{formatDateTime(lead.created_at)}</Detail>
              </dl>
            </div>

            <LeadNotes key={lead.id} lead={lead} canManage={canManage} onChanged={refresh} />
          </>
        )}
      </div>

      <LeadFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={(data) => save(data, "Lead updated")}
        editingLead={lead}
        statuses={statuses}
        sources={sources}
        loading={saving}
      />
    </Sheet>
  );
};

export default LeadPanel;

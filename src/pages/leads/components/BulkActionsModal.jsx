import React, { useState } from "react";
import API from "@/services/index";
import Select from "@/components/form/Select";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Notification from "@/components/ui/Notification";

const TITLES = {
  assign: "Assign leads",
  status: "Change status",
  source: "Change source",
  delete: "Delete leads",
};

const BulkActionsForm = ({ action, leadIds, users, statuses, sources, submitting, onSubmit, onClose }) => {
  const [assigneeId, setAssigneeId] = useState("");
  const [overwrite, setOverwrite] = useState(false);
  const [statusId, setStatusId] = useState("");
  const [sourceId, setSourceId] = useState("");

  const leadsText = `${leadIds.length} lead${leadIds.length === 1 ? "" : "s"}`;

  const requests = {
    assign: {
      ready: assigneeId,
      text: `Assign ${leadsText}`,
      done: "Leads assigned",
      send: () =>
        API.private.bulkAssignLeads({
          lead_ids: leadIds,
          assignee_id: assigneeId,
          overwrite,
          status_id: statusId || null,
        }),
    },
    status: {
      ready: statusId,
      text: `Update ${leadsText}`,
      done: "Status updated",
      send: () =>
        API.private.bulkUpdateLeadStatus({
          lead_ids: leadIds,
          status_id: statusId,
        }),
    },
    source: {
      ready: sourceId,
      text: `Update ${leadsText}`,
      done: "Source updated",
      send: () =>
        API.private.bulkUpdateLeadSource({
          lead_ids: leadIds,
          source_id: sourceId,
        }),
    },
    delete: {
      ready: true,
      text: `Delete ${leadsText}`,
      done: "Leads deleted",
      send: () => API.private.bulkDeleteLeads(leadIds),
    },
  };
  const request = requests[action];

  return (
    <div className="space-y-4">
      {action === "assign" && (
        <>
          <Select
            label="Assign to"
            value={assigneeId}
            onChange={setAssigneeId}
            options={users}
            placeholder="Choose a person"
          />
          <Select
            label="Also set the status (optional)"
            value={statusId}
            onChange={setStatusId}
            options={statuses}
            placeholder="Keep the current status"
            isClearable
          />
          <label className="flex cursor-pointer items-start gap-2.5 text-muted">
            <input
              type="checkbox"
              className="mt-px"
              checked={overwrite}
              onChange={(e) => setOverwrite(e.target.checked)}
            />
            Also move leads that already belong to someone. Otherwise they are skipped.
          </label>
        </>
      )}

      {action === "status" && (
        <Select
          label="New status"
          value={statusId}
          onChange={setStatusId}
          options={statuses}
          placeholder="Choose a status"
        />
      )}

      {action === "source" && (
        <Select
          label="New source"
          value={sourceId}
          onChange={setSourceId}
          options={sources}
          placeholder="Choose a source"
        />
      )}

      {action === "delete" && (
        <p className="leading-relaxed text-muted">
          This permanently deletes <strong className="text-ink">{leadsText}</strong>. You cannot undo it.
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant={action === "delete" ? "danger" : "primary"}
          onClick={() => onSubmit(request)}
          disabled={!request.ready}
          loading={submitting}
        >
          {request.text}
        </Button>
      </div>
    </div>
  );
};

const BulkActionsModal = ({ action, onClose, onDone, ...formProps }) => {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (request) => {
    setSubmitting(true);
    try {
      await request.send();
      Notification.success(request.done);
      onClose();
      await onDone();
    } catch (err) {
      Notification.error(err.response?.data?.error || "The change could not be saved");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={!!action} onClose={submitting ? () => {} : onClose} title={TITLES[action]} size="sm">
      {action && (
        <BulkActionsForm
          action={action}
          submitting={submitting}
          onSubmit={handleSubmit}
          onClose={onClose}
          {...formProps}
        />
      )}
    </Modal>
  );
};

export default BulkActionsModal;

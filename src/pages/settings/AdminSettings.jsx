import React, { useCallback, useEffect, useState } from "react";
import API from "@/services/index";
import TextInput from "@/components/form/TextInput";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import IconButton from "@/components/ui/IconButton";
import Modal from "@/components/ui/Modal";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Segmented from "@/components/ui/Segmented";
import Table from "@/components/ui/Table";
import { getStatusColor } from "@/utils/leadColors";

const KINDS = {
  sources: {
    noun: "source",
    example: "e.g., LinkedIn",
    list: API.private.listAdminLeadSources,
    create: API.private.createAdminLeadSource,
    update: API.private.updateAdminLeadSource,
    remove: API.private.deleteAdminLeadSource,
  },
  statuses: {
    noun: "status",
    example: "e.g., Meeting booked",
    list: API.private.listAdminLeadStatuses,
    create: API.private.createAdminLeadStatus,
    update: API.private.updateAdminLeadStatus,
    remove: API.private.deleteAdminLeadStatus,
  },
};

const TABS = [
  { value: "sources", label: "Lead sources" },
  { value: "statuses", label: "Lead statuses" },
];

const COLUMNS = [
  { key: "label", label: "Name" },
  { key: "value", label: "Code" },
  { key: "actions", label: "Actions" },
];

const isOK = (res) => res?.data?.code === "OK";

const LabelFormModal = ({ isOpen, onClose, onSubmit, editing, noun, example, loading }) => {
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (isOpen) setLabel(editing?.label || "");
  }, [isOpen, editing]);

  const submit = (e) => {
    e.preventDefault();
    if (!label.trim()) {
      Notification.error("Name is required");
      return;
    }
    onSubmit(label.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${editing ? "Edit" : "Add"} ${noun}`} size="sm">
      <form onSubmit={submit} className="space-y-4">
        <TextInput
          label="Name"
          placeholder={example}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          autoFocus
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editing ? "Save changes" : `Add ${noun}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const LabelList = ({ kind }) => {
  const { noun, example, list, create, update, remove } = KINDS[kind];
  const [rows, setRows] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchRows = useCallback(async () => {
    try {
      const res = await list({ page, limit: 10 });
      if (!isOK(res)) throw new Error(res?.data?.error);
      const { items, pages } = res.data.data;
      setRows(items);
      setTotalPages(pages || 1);
      setPage((p) => Math.min(p, pages || 1));
    } catch (err) {
      Notification.error(err.response?.data?.error || err.message || `Failed to fetch lead ${kind}`);
      setRows((current) => current ?? []);
    }
  }, [list, page, kind]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const openForm = (row) => {
    setEditing(row);
    setFormOpen(true);
  };

  const handleSave = async (label) => {
    setSaving(true);
    try {
      const res = editing ? await update(editing.id, { label }) : await create({ label });
      if (!isOK(res)) throw new Error(res?.data?.error);
      Notification.success(`Lead ${noun} ${editing ? "updated" : "added"}`);
      setFormOpen(false);
      await fetchRows();
    } catch (err) {
      Notification.error(err.response?.data?.error || err.message || `Failed to save lead ${noun}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await remove(toDelete.id);
      if (!isOK(res)) throw new Error(res?.data?.error);
      Notification.success(`Lead ${noun} deleted`);
      await fetchRows();
    } catch (err) {
      // 409 when leads still use it
      Notification.error(err.response?.data?.error || err.message || `Failed to delete lead ${noun}`);
    } finally {
      setToDelete(null);
    }
  };

  const renderCell = (row, col) => {
    switch (col.key) {
      case "label":
        return kind === "statuses" ? (
          <Badge text={row.label} color={getStatusColor(row.value)} />
        ) : (
          <span className="font-medium">{row.label}</span>
        );
      case "value":
        return <span className="text-muted">{row.value}</span>;
      case "actions":
        return (
          <div className="flex justify-end gap-1">
            <IconButton icon="lucide:pencil" label={`Edit ${row.label}`} onClick={() => openForm(row)} />
            <IconButton
              icon="lucide:trash-2"
              label={`Delete ${row.label}`}
              onClick={() => setToDelete(row)}
              className="hover:!bg-danger-soft hover:!text-danger-ink"
            />
          </div>
        );
      default:
        return row[col.key] || "–";
    }
  };

  return (
    <>
      <div className="card">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <p className="text-muted">
            {kind === "statuses"
              ? "The steps a lead goes through. Reports count “Customer” as a sale."
              : "Where leads come from."}
          </p>
          <Button size="sm" icon="lucide:plus" onClick={() => openForm(null)}>
            Add {noun}
          </Button>
        </div>
        <Table
          columns={COLUMNS}
          data={rows || []}
          loading={!rows}
          renderCell={renderCell}
          emptyMessage={`No lead ${kind} yet.`}
        />
        {totalPages > 1 && (
          <Pagination
            className="border-t border-line px-4 py-3 md:px-5"
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <LabelFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        editing={editing}
        noun={noun}
        example={example}
        loading={saving}
      />

      <ConfirmModal
        isOpen={!!toDelete}
        title={`Delete ${noun}`}
        confirmText="Delete"
        danger
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      >
        Delete <strong className="text-ink">{toDelete?.label}</strong>? This only works while no lead uses it.
      </ConfirmModal>
    </>
  );
};

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("sources");

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="The choices people see when they work on a lead." />
      <Segmented label="Settings" value={activeTab} onChange={setActiveTab} options={TABS} />
      <LabelList key={activeTab} kind={activeTab} />
    </div>
  );
};

export default AdminSettings;

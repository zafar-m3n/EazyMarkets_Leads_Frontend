import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import API from "@/services/index";
import Button from "@/components/ui/Button";
import { buttonClass } from "@/components/ui/buttonClass";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import token from "@/lib/utilities";
import { leadName } from "@/utils/leadText";
import { useRemindersChanged } from "@/utils/reminders";
import BulkActionsModal from "./components/BulkActionsModal";
import BulkBar from "./components/BulkBar";
import LeadFormModal from "./components/LeadFormModal";
import LeadPanel from "./components/LeadPanel";
import LeadsFilters from "./components/LeadsFilters";
import LeadsTable from "./components/LeadsTable";
import { useLeadsList } from "./useLeadsList";

const TITLES = { admin: "Leads", manager: "Team leads", sales_rep: "My leads" };

const toOption = (item) => ({
  value: item.id,
  label: item.label,
  code: item.value,
});
const toUserOption = (user) => ({
  value: user.id,
  label: user.full_name || user.email,
});

const TableSkeleton = () => (
  <div className="divide-y divide-line" role="status" aria-label="Loading leads">
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} className="flex items-center gap-4 px-5 py-3.5">
        <span className="skeleton size-9 !rounded-full" />
        <span className="skeleton h-4 w-40" />
        <span className="skeleton ml-auto h-4 w-24 md:ml-16" />
        <span className="skeleton hidden h-4 flex-1 md:block" />
      </div>
    ))}
  </div>
);

const LeadsPage = () => {
  const role = token.getUserData()?.role?.value;
  const isAdmin = role === "admin";
  const canManage = isAdmin || role === "manager";

  const { filters, changeFilters, leads, pagination, loading, fetchLeads, changeStatus } = useLeadsList();

  useRemindersChanged(fetchLeads);

  // The open lead is part of the address, so Back closes it and a link can open it.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = Number(searchParams.get("lead")) || null;
  const openLead = (id) => setSearchParams({ lead: id }, { replace: !!activeId });
  const closeLead = () => setSearchParams({}, { replace: true });

  const [statuses, setStatuses] = useState([]);
  const [sources, setSources] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [bulkTargets, setBulkTargets] = useState([]);
  const [managers, setManagers] = useState([]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [assignment, setAssignment] = useState(null); // { lead, user }
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState(null);

  const leadIds = useMemo(() => (leads || []).map((lead) => lead.id), [leads]);

  useEffect(() => {
    setSelectedIds([]);
  }, [leads]);

  useEffect(() => {
    const load = async (request, onData, failure) => {
      try {
        const res = await request();
        if (res.data?.code === "OK") onData(res.data.data);
      } catch {
        if (failure) Notification.error(failure);
      }
    };

    load(API.private.getLeadStatuses, (data) => setStatuses(data.map(toOption)), "Failed to fetch lead statuses");
    load(API.private.getLeadSources, (data) => setSources(data.map(toOption)), "Failed to fetch lead sources");

    if (!canManage) {
      load(API.private.getMyManager, (data) => setManagers(Array.isArray(data) ? data : []));
      return;
    }

    load(
      API.private.getAssignees,
      (users) => {
        const options = users.map(toUserOption);
        setAssignees(isAdmin ? [{ value: "unassigned", label: "Nobody yet" }, ...options] : options);
        if (isAdmin) setAssignableUsers(users);
      },
      "Failed to fetch assignees",
    );
    if (!isAdmin) {
      load(API.private.getAssignableUsersForManager, setAssignableUsers, "Failed to fetch assignable users");
    }
    load(
      API.private.getBulkAssignableTargets,
      (data) => setBulkTargets((data?.targets || []).map(toUserOption)),
      "Failed to fetch bulk assignees",
    );
  }, [isAdmin, canManage]);

  // A saved filter may name someone who is no longer in the list.
  useEffect(() => {
    if (assignees.length === 0) return;
    const listed = filters.assigneeIds.filter((id) => assignees.some((option) => option.value === id));
    if (listed.length !== filters.assigneeIds.length) changeFilters({ assigneeIds: listed });
  }, [assignees, filters.assigneeIds, changeFilters]);

  const handleSort = useCallback(
    (field) =>
      changeFilters({
        orderBy: field,
        orderDir: filters.orderBy === field && filters.orderDir === "ASC" ? "DESC" : "ASC",
      }),
    [filters.orderBy, filters.orderDir, changeFilters],
  );

  const handleAdd = async (data) => {
    setAdding(true);
    try {
      await API.private.createLead(data);
      Notification.success("Lead added");
      setIsAddOpen(false);
      await fetchLeads();
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to add lead");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async () => {
    try {
      await API.private.deleteLead(leadToDelete.id);
      Notification.success("Lead deleted");
      await fetchLeads();
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to delete lead");
    } finally {
      setLeadToDelete(null);
    }
  };

  const handleAssign = async () => {
    try {
      await API.private.assignLead(assignment.lead.id, {
        assignee_id: assignment.user.id,
      });
      Notification.success(`Assigned to ${assignment.user.full_name}`);
      await fetchLeads();
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to assign lead");
    } finally {
      setAssignment(null);
    }
  };

  const managerNames = managers.map((manager) => manager.full_name || manager.email).join(", ");
  const addButton = (
    <Button icon="lucide:plus" onClick={() => setIsAddOpen(true)}>
      Add lead
    </Button>
  );

  return (
    <div className={`space-y-5 ${selectedIds.length > 0 ? "pb-20" : ""}`}>
      <PageHeader
        title={TITLES[role]}
        description={managerNames && `Your manager${managers.length > 1 ? "s" : ""}: ${managerNames}`}
      >
        {isAdmin && (
          <Link to="/admin/leads/import" className={buttonClass("secondary")}>
            <Icon icon="lucide:upload" />
            Import
          </Link>
        )}
        {canManage && addButton}
      </PageHeader>

      <div className="card">
        <LeadsFilters
          filters={filters}
          onChange={changeFilters}
          statuses={statuses}
          sources={sources}
          assignees={canManage ? assignees : null}
        />

        {!leads ? (
          <TableSkeleton />
        ) : leads.length === 0 ? (
          <EmptyState icon="lucide:search-x" title="No leads found">
            {canManage
              ? "Change or clear the filters, or add a new lead."
              : "Change or clear the filters. New leads appear here once they are assigned to you."}
          </EmptyState>
        ) : (
          <div className={`transition-opacity duration-150 ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
            <LeadsTable
              leads={leads}
              filters={filters}
              onSort={handleSort}
              onOpen={(lead) => openLead(lead.id)}
              activeId={activeId}
              statuses={statuses}
              onStatusChange={changeStatus}
              canManage={canManage}
              assignableUsers={assignableUsers}
              onAssign={(lead, user) => setAssignment({ lead, user })}
              onDelete={setLeadToDelete}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
            />
          </div>
        )}

        {leads && (
          <Pagination
            className="border-t border-line px-4 py-3 md:px-5"
            currentPage={filters.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={filters.limit}
            onLimitChange={(limit) => changeFilters({ limit })}
            onPageChange={(page) => changeFilters({ page })}
          />
        )}
      </div>

      {selectedIds.length > 0 && (
        <BulkBar count={selectedIds.length} onAction={setBulkAction} onClear={() => setSelectedIds([])} />
      )}

      <BulkActionsModal
        action={bulkAction}
        leadIds={selectedIds}
        users={bulkTargets}
        statuses={statuses}
        sources={sources}
        onClose={() => setBulkAction(null)}
        onDone={fetchLeads}
      />

      <LeadFormModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAdd}
        statuses={statuses}
        sources={sources}
        loading={adding}
      />

      <ConfirmModal
        isOpen={!!leadToDelete}
        title="Delete lead"
        confirmText="Delete"
        danger
        onCancel={() => setLeadToDelete(null)}
        onConfirm={handleDelete}
      >
        This permanently deletes <strong className="text-ink">{leadName(leadToDelete)}</strong> and their notes.
      </ConfirmModal>

      <ConfirmModal
        isOpen={!!assignment}
        title="Assign lead"
        confirmText="Assign"
        onCancel={() => setAssignment(null)}
        onConfirm={handleAssign}
      >
        Give <strong className="text-ink">{leadName(assignment?.lead)}</strong> to{" "}
        <strong className="text-ink">{assignment?.user.full_name}</strong>?
      </ConfirmModal>

      <LeadPanel
        leadId={activeId}
        leadIds={leadIds}
        onOpen={openLead}
        onClose={closeLead}
        statuses={statuses}
        sources={sources}
        canManage={canManage}
        onChanged={fetchLeads}
      />
    </div>
  );
};

export default LeadsPage;

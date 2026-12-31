import { useCallback, useEffect, useRef, useState } from "react";
import API from "@/services/index";
import Notification from "@/components/ui/Notification";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import token from "@/lib/utilities";
import { leadsPath } from "@/utils/rolePaths";

export const DEFAULT_FILTERS = {
  search: "",
  statusIds: [],
  sourceIds: [],
  assigneeIds: [],
  orderBy: "",
  orderDir: "ASC",
  assignedFrom: "",
  assignedTo: "",
  limit: 25,
  page: 1,
};

const joinIds = (ids) => (ids.length ? ids.join(",") : undefined);

// The filters, and the page of leads they lead to
export const useLeadsList = () => {
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    ...token.getPersistedLeadsFilters(),
  }));
  const [leads, setLeads] = useState(null); // null until the first answer
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const fetchGuard = useRef(0);

  const { statusIds, sourceIds, assigneeIds, orderBy, orderDir, assignedFrom, assignedTo, limit, page } = filters;
  const search = useDebouncedValue(filters.search);

  // Any change except turning the page goes back to page 1.
  const changeFilters = useCallback((patch) => setFilters((current) => ({ ...current, page: 1, ...patch })), []);

  const fetchLeads = useCallback(async () => {
    const fetchId = ++fetchGuard.current;
    setLoading(true);

    try {
      const res = await API.private.getLeads({
        page,
        limit,
        status_ids: joinIds(statusIds),
        source_ids: joinIds(sourceIds),
        assignee_ids: joinIds(assigneeIds),
        orderBy: orderBy || undefined,
        orderDir,
        search: search || undefined,
        assigned_from: assignedFrom || undefined,
        assigned_to: assignedTo || undefined,
      });
      if (fetchId !== fetchGuard.current) return;

      if (res.data?.code === "OK") {
        const { leads: rows, pagination: paging } = res.data.data;
        setLeads(rows);
        setPagination(paging);
        // The last page can disappear, for example after a delete.
        if (page > Math.max(1, paging.totalPages)) changeFilters({ page: Math.max(1, paging.totalPages) });
      }
    } catch (err) {
      if (fetchId === fetchGuard.current) {
        Notification.error(err.response?.data?.error || "Failed to fetch leads");
        setLeads((current) => current ?? []);
      }
    } finally {
      if (fetchId === fetchGuard.current) setLoading(false);
    }
  }, [
    page,
    limit,
    statusIds,
    sourceIds,
    assigneeIds,
    orderBy,
    orderDir,
    search,
    assignedFrom,
    assignedTo,
    changeFilters,
  ]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    token.setPersistedLeadsFilters({ ...filters, search: undefined });
  }, [filters]);

  const changeStatus = async (lead, status) => {
    const previous = leads;
    setLeads((rows) =>
      rows.map((row) =>
        row.id === lead.id
          ? {
              ...row,
              LeadStatus: {
                id: status.value,
                value: status.code,
                label: status.label,
              },
            }
          : row,
      ),
    );

    try {
      await API.private.updateLead(lead.id, { status_id: status.value });
      Notification.success("Status updated");
      await fetchLeads();
    } catch (err) {
      setLeads(previous);
      Notification.error(err.response?.data?.error || "Failed to update status");
    }
  };

  return {
    filters,
    changeFilters,
    leads,
    pagination,
    loading,
    fetchLeads,
    changeStatus,
  };
};

// Opens the leads page with only these filters, for the numbers on the dashboards.
export const showLeads = (navigate, patch = {}) => {
  const { limit = DEFAULT_FILTERS.limit } = token.getPersistedLeadsFilters();
  token.setPersistedLeadsFilters({ ...DEFAULT_FILTERS, limit, ...patch });
  navigate(leadsPath(token.getUserData()?.role?.value));
};

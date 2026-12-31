import React, { useEffect, useState } from "react";
import API from "@/services/index";
import MultiSelect from "@/components/form/MultiSelect";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const toOption = (item) => ({ value: item.id, label: item.label });
const joinIds = (ids) => (ids.length ? ids.join(",") : undefined);

const LeadExport = () => {
  const [statuses, setStatuses] = useState([]);
  const [sources, setSources] = useState([]);
  const [agents, setAgents] = useState([]);

  const [filters, setFilters] = useState({
    statusIds: [],
    sourceIds: [],
    assigneeIds: [],
  });
  const debounced = useDebouncedValue(filters, 400);

  const [count, setCount] = useState(null); // null while counting
  const [countError, setCountError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const toRequest = ({ statusIds, sourceIds, assigneeIds }) => ({
    status_ids: joinIds(statusIds),
    source_ids: joinIds(sourceIds),
    assignee_ids: joinIds(assigneeIds),
  });

  useEffect(() => {
    const load = (request, onData, failure) =>
      request()
        .then((res) => res.data?.code === "OK" && onData(res.data.data))
        .catch(() => Notification.error(failure));

    load(API.private.getLeadStatuses, (data) => setStatuses(data.map(toOption)), "Failed to load statuses");
    load(API.private.getLeadSources, (data) => setSources(data.map(toOption)), "Failed to load sources");
    load(
      API.private.getAssignees,
      (data) => setAgents(data.map((u) => ({ value: u.id, label: u.full_name || u.email }))),
      "Failed to load agents",
    );
  }, []);

  // Counts straight away, and again whenever the filters settle.
  useEffect(() => {
    let live = true;
    setCount(null);
    setCountError(null);

    API.private
      .getLeadsExportCount(toRequest(debounced))
      .then((res) => {
        if (!live) return;
        if (res.data?.code === "OK") setCount(res.data.data.count ?? 0);
        else setCountError(res.data?.error || "Failed to count the leads");
      })
      .catch((err) => live && setCountError(err?.response?.data?.error || "Failed to count the leads"));

    return () => {
      live = false;
    };
  }, [debounced]);

  const doDownload = async () => {
    try {
      const res = await API.private.downloadLeadsExport(toRequest(filters));
      const blob = new Blob([res.data], {
        type: res.headers["content-type"] || "text/csv;charset=utf-8",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const disp = res.headers["content-disposition"] || "";
      const match = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(disp);
      a.download = match?.[1] ? decodeURIComponent(match[1].replace(/"/g, "")) : "leads_export.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      Notification.success("Export ready. Your download has started.");
    } catch (err) {
      Notification.error(err?.response?.data?.error || "Failed to export leads");
    } finally {
      setConfirmOpen(false);
    }
  };

  const change = (patch) => setFilters((current) => ({ ...current, ...patch }));
  const hasFilters = filters.statusIds.length + filters.sourceIds.length + filters.assigneeIds.length > 0;
  const counting = count === null || debounced !== filters;
  const leadsText = (n) => `${n.toLocaleString()} lead${n === 1 ? "" : "s"}`;

  return (
    <div className="space-y-5">
      <PageHeader title="Export leads" description="Download leads as a CSV file that opens in Excel." />

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Which leads?</h2>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilters({ statusIds: [], sourceIds: [], assigneeIds: [] })}
              >
                Clear filters
              </Button>
            )}
          </div>
          <p className="text-muted">Leave a filter empty to include everything.</p>
          <MultiSelect
            label="Status"
            placeholder="Any status"
            options={statuses}
            value={filters.statusIds}
            onChange={(ids) => change({ statusIds: ids })}
          />
          <MultiSelect
            label="Source"
            placeholder="Any source"
            options={sources}
            value={filters.sourceIds}
            onChange={(ids) => change({ sourceIds: ids })}
          />
          <MultiSelect
            label="Assigned to"
            placeholder="Anyone"
            options={agents}
            value={filters.assigneeIds}
            onChange={(ids) => change({ assigneeIds: ids })}
          />
        </section>

        <section className="card p-5 lg:sticky lg:top-8" aria-live="polite">
          <p className="text-[13px] text-muted">Leads in this export</p>
          <p className="mt-2 font-display text-4xl leading-none font-semibold tabular-nums">
            {countError ? "–" : counting ? <span className="skeleton inline-block h-9 w-20" /> : count.toLocaleString()}
          </p>
          {countError && <p className="mt-3 text-[13px] text-danger-ink">{countError}</p>}
          <Button
            icon="lucide:download"
            className="mt-5 w-full"
            disabled={counting || !count}
            onClick={() => setConfirmOpen(true)}
          >
            {!counting && count === 0 ? "No leads match" : `Export ${counting ? "leads" : leadsText(count)}`}
          </Button>
        </section>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Export leads"
        confirmText={`Export ${leadsText(count || 0)}`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={doDownload}
      >
        This downloads {leadsText(count || 0)} with their names, phone numbers and emails. Keep the file somewhere safe.
      </ConfirmModal>
    </div>
  );
};

export default LeadExport;

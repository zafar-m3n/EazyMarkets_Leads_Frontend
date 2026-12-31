import React, { useEffect, useRef, useState } from "react";
import API from "@/services/index";
import BarList, { BarsSkeleton } from "@/components/charts/BarList";
import DateInput from "@/components/form/DateInput";
import Select from "@/components/form/Select";
import Avatar from "@/components/ui/Avatar";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import Segmented from "@/components/ui/Segmented";
import StatCard from "@/components/ui/StatCard";
import Table from "@/components/ui/Table";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatDay, toISODate } from "@/utils/formatDate";

const FIRST_YEAR = 2025;

const REPORT_TYPES = [
  { value: "monthly", label: "Month" },
  { value: "daily", label: "Day" },
  { value: "custom_range", label: "Date range" },
];

const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: new Date(2000, i, 1).toLocaleDateString(undefined, { month: "long" }),
}));

const now = new Date();
const TODAY = toISODate(now);
const YEARS = Array.from({ length: Math.max(1, now.getFullYear() - FIRST_YEAR + 1) }, (_, i) => ({
  value: FIRST_YEAR + i,
  label: String(FIRST_YEAR + i),
}));

const INITIAL = {
  report_type: "monthly",
  year: Math.max(FIRST_YEAR, now.getFullYear()),
  month: now.getMonth() + 1,
  date: TODAY,
  from_date: TODAY,
  to_date: TODAY,
  agent_id: "all",
};

// Only the fields the chosen report type needs
const toParams = ({ report_type, year, month, date, from_date, to_date, agent_id }) => ({
  report_type,
  agent_id,
  ...(report_type === "monthly" && { year, month }),
  ...(report_type === "daily" && { date }),
  ...(report_type === "custom_range" && { from_date, to_date }),
});

const periodText = (f) => {
  if (f.report_type === "monthly") return `${MONTHS[f.month - 1].label} ${f.year}`;
  if (f.report_type === "daily") return formatDay(f.date);
  return `${formatDay(f.from_date)} to ${formatDay(f.to_date)}`;
};

const AgentName = ({ agent }) => (
  <div className="flex items-center gap-3 text-left">
    <Avatar name={agent.full_name} size="sm" />
    <div className="min-w-0">
      <p className="truncate font-medium">{agent.full_name || "Unknown user"}</p>
      <p className="truncate text-[13px] text-muted">{agent.email}</p>
    </div>
  </div>
);

const countIn = (list, match) => Number(list?.find(match)?.count) || 0;

const AdminReports = () => {
  const [filters, setFilters] = useState(INITIAL);
  const [agentOptions, setAgentOptions] = useState([{ value: "all", label: "Everyone" }]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetchGuard = useRef(0);

  const change = (patch) => setFilters((current) => ({ ...current, ...patch }));
  const settled = useDebouncedValue(filters, 250);
  const rangeInvalid = settled.report_type === "custom_range" && settled.from_date > settled.to_date;

  useEffect(() => {
    API.private
      .getReportAgents()
      .then((res) => {
        const agents = res?.data?.data?.agents || [];
        setAgentOptions([
          { value: "all", label: "Everyone" },
          ...agents.map((agent) => ({
            value: String(agent.id),
            label: agent.full_name || agent.email,
          })),
        ]);
      })
      .catch(() => setError("The list of agents could not be loaded."));
  }, []);

  // The report loads as soon as the page opens, and again whenever a filter changes.
  useEffect(() => {
    if (rangeInvalid) return;
    const fetchId = ++fetchGuard.current;
    setLoading(true);
    setError("");

    API.private
      .getReports(toParams(settled))
      .then((res) => {
        if (fetchId !== fetchGuard.current) return;
        if (res?.data?.code === "OK") setReport(res.data.data);
        else setError("The report could not be loaded for these filters.");
      })
      .catch(() => fetchId === fetchGuard.current && setError("Something went wrong while loading the report."))
      .finally(() => fetchId === fetchGuard.current && setLoading(false));
  }, [settled, rangeInvalid]);

  const cards = report?.cards;
  const agents = cards?.agentPerformance?.agents || [];
  const statuses = cards?.agentPerformance?.statuses || [];
  const sources = cards?.agentPerformance?.sources || [];
  const totalCalls = Number(cards?.callStatistics?.totalCalls) || 0;
  const totalCustomers = Number(cards?.salesFromCalls?.totalCustomers) || 0;

  const statusColumns = statuses
    .filter((status) => String(status.value).toLowerCase() !== "customer")
    .filter((status) => agents.some((agent) => countIn(agent.status_counts, (s) => s.status_id === status.id) > 0))
    .map((status) => ({
      key: `status_${status.id}`,
      label: status.label,
      statusId: status.id,
    }));

  const sourceColumns = sources
    .filter((source) =>
      agents.some((agent) => countIn(agent.source_counts, (s) => Number(s.source_id) === source.id) > 0),
    )
    .map((source) => ({
      key: `source_${source.id}`,
      label: source.label || source.value,
      sourceId: source.id,
    }));

  const performanceColumns = [
    { key: "agent", label: "Agent" },
    { key: "calls", label: "Calls" },
    { key: "customers", label: "Customers" },
    { key: "rate", label: "Conversion" },
    ...statusColumns,
  ];

  const renderPerformance = (row, col) => {
    if (col.key === "agent") return <AgentName agent={row} />;
    if (col.key === "calls") return Number(row.calls_this_period) || 0;
    if (col.key === "customers") return Number(row.conversions_this_period) || 0;
    if (col.key === "rate") {
      const rate = Number(row.conversion_rate) || 0;
      return Number(row.calls_this_period) && rate ? `${(rate * 100).toFixed(1)}%` : "–";
    }
    return countIn(row.status_counts, (s) => s.status_id === col.statusId);
  };

  const renderSources = (row, col) =>
    col.key === "agent" ? (
      <AgentName agent={row} />
    ) : (
      countIn(row.source_counts, (s) => Number(s.source_id) === col.sourceId)
    );

  const sourceBars = (rows, countKey) =>
    (rows || []).map((row) => ({
      key: row.source_id,
      label: row.label || row.value || "No source",
      count: Number(row[countKey]) || 0,
      barClass: "bg-accent",
    }));

  const firstLoad = !report && !error;

  return (
    <div className="space-y-5">
      <PageHeader title="Reports" description="Calls and sales, counted from the notes agents write on leads." />

      <section className="card flex flex-wrap items-end gap-3 p-4">
        <Segmented
          label="Report period"
          value={filters.report_type}
          onChange={(value) => change({ report_type: value })}
          options={REPORT_TYPES}
          className="h-10 items-center"
        />
        {filters.report_type === "monthly" && (
          <>
            <div className="w-28">
              <Select
                label="Year"
                value={filters.year}
                onChange={(year) => change({ year })}
                options={YEARS}
                isSearchable={false}
              />
            </div>
            <div className="w-40">
              <Select
                label="Month"
                value={filters.month}
                onChange={(month) => change({ month })}
                options={MONTHS}
                isSearchable={false}
              />
            </div>
          </>
        )}
        {filters.report_type === "daily" && (
          <div className="w-44">
            <DateInput label="Day" value={filters.date} onChange={(date) => date && change({ date })} />
          </div>
        )}
        {filters.report_type === "custom_range" && (
          <>
            <div className="w-44">
              <DateInput
                label="From"
                value={filters.from_date}
                max={filters.to_date}
                onChange={(from_date) => from_date && change({ from_date })}
              />
            </div>
            <div className="w-44">
              <DateInput
                label="Until"
                value={filters.to_date}
                min={filters.from_date}
                onChange={(to_date) => to_date && change({ to_date })}
              />
            </div>
          </>
        )}
        <div className="w-full sm:w-60">
          <Select
            label="Agent"
            value={filters.agent_id}
            onChange={(agent_id) => change({ agent_id })}
            options={agentOptions}
          />
        </div>
      </section>

      {rangeInvalid && <p className="text-danger-ink">The start date must be before the end date.</p>}
      {error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-danger-ink">
          {error}
        </p>
      )}

      <div
        className={`space-y-5 transition-opacity duration-150 ${loading && report ? "opacity-60" : ""}`}
        aria-busy={loading}
      >
        {report && (
          <p className="text-muted">
            {periodText(settled)}, {agentOptions.find((o) => o.value === settled.agent_id)?.label.toLowerCase()}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
          <StatCard label="Calls" value={firstLoad ? null : totalCalls} hint="Notes added to leads" />
          <StatCard label="Sales" value={firstLoad ? null : totalCustomers} hint="Leads that became customers" />
          <StatCard
            label="Agents who called"
            value={firstLoad ? null : agents.filter((agent) => Number(agent.calls_this_period) > 0).length}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Calls by source">
            {firstLoad ? (
              <BarsSkeleton />
            ) : cards?.callsBySource?.length ? (
              <BarList rows={sourceBars(cards.callsBySource, "call_count")} unit="calls" />
            ) : (
              <p className="py-6 text-center text-muted">No calls in this period.</p>
            )}
          </Panel>
          <Panel title="Sales by source">
            {firstLoad ? (
              <BarsSkeleton />
            ) : cards?.salesFromCalls?.bySource?.length ? (
              <BarList rows={sourceBars(cards.salesFromCalls.bySource, "count")} unit="sales" />
            ) : (
              <p className="py-6 text-center text-muted">No sales in this period yet.</p>
            )}
          </Panel>
        </div>

        <Panel title="Agent performance">
          <div className="-mx-5 -mb-5 border-t border-line">
            <Table
              columns={performanceColumns}
              data={agents}
              loading={firstLoad}
              renderCell={renderPerformance}
              emptyMessage="No agent activity in this period."
            />
          </div>
        </Panel>

        <Panel title="Leads per source and agent">
          <div className="-mx-5 -mb-5 border-t border-line">
            <Table
              columns={[{ key: "agent", label: "Agent" }, ...sourceColumns]}
              data={agents}
              loading={firstLoad}
              renderCell={renderSources}
              emptyMessage="No leads were assigned in this period."
            />
          </div>
        </Panel>
      </div>
    </div>
  );
};

export default AdminReports;

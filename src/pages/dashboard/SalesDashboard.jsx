import React from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "@/services/index";
import BarList, { BarsSkeleton } from "@/components/charts/BarList";
import DailyColumns from "@/components/charts/DailyColumns";
import ReminderGroup from "@/components/reminders/ReminderGroup";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import StatCard from "@/components/ui/StatCard";
import { useLoad } from "@/hooks/useLoad";
import token from "@/lib/utilities";
import { formatDate } from "@/utils/formatDate";
import { statusBars } from "@/utils/leadColors";
import { lastContact } from "@/utils/leadText";
import { showLeads } from "@/pages/leads/useLeadsList";
import LeadList from "./LeadList";

const WAITING = { orderBy: "updated_at", orderDir: "ASC" };

// The last 14 days, with days that had no leads filled in. Days are counted in UTC, like the server.
const lastFourteenDays = (rows) => {
  const counts = new Map(rows.map((row) => [row.day, Number(row.count) || 0]));
  return Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 13 + i);
    const day = date.toLocaleDateString("en-CA", { timeZone: "UTC" });
    return { day, count: counts.get(day) ?? 0 };
  });
};

const SalesDashboard = () => {
  const navigate = useNavigate();
  const me = token.getUserData();
  const firstName = me?.full_name?.split(" ")[0];

  const { data } = useLoad(
    () => API.private.getSalesRepDashboardSummary({ recentLimit: 6 }),
    "Failed to load the dashboard",
  );
  const { data: waiting } = useLoad(
    () => API.private.getLeads({ ...WAITING, page: 1, limit: 6 }),
    "Failed to load the leads waiting for a call",
  );

  const newStatus = data?.byStatus.find((row) => row.LeadStatus?.value === "new");

  return (
    <div className="space-y-6">
      <PageHeader title={firstName ? `Hello, ${firstName}` : "Dashboard"} description="Your leads at a glance." />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard label="My leads" value={data?.totals.assigned} onClick={() => showLeads(navigate)} />
        <StatCard
          label="Still new"
          value={data?.totals.inboxNew}
          hint="Not called yet"
          onClick={newStatus && (() => showLeads(navigate, { statusIds: [newStatus.status_id] }))}
        />
        <StatCard label="Added this week" value={data?.totals.newThisWeek} hint="In the last 7 days" />
        <StatCard label="Average lead age" value={data?.totals.avgAgeDays} decimals={1} hint="Days since added" />
      </div>

      <ReminderGroup
        title="Reminders for today"
        group="until_today"
        assigneeId={me.id}
        pageSize={4}
        empty="Nothing planned for today. Open a lead and set a reminder, so no call is forgotten."
        action={
          <Link to="/reminders" className="text-[13px] font-medium text-accent-ink hover:underline">
            See all
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Call next"
          action={
            <button
              type="button"
              onClick={() => showLeads(navigate, WAITING)}
              className="text-[13px] font-medium text-accent-ink hover:underline"
            >
              See all
            </button>
          }
        >
          <LeadList
            leads={waiting?.leads}
            note={(lead) => `Last contact: ${lastContact(lead).toLowerCase()}`}
            empty="You have no leads yet."
          />
        </Panel>
        <Panel title="Newly assigned to you">
          <LeadList
            leads={data?.recentAssigned.map((row) => row.Lead)}
            note={(lead) => `Assigned ${formatDate(lead.assigned_at).toLowerCase()}`}
            empty="New leads appear here as soon as they are given to you."
          />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="My leads by status">
          {data ? (
            <BarList
              rows={statusBars(data.byStatus)}
              onSelect={(row) => showLeads(navigate, { statusIds: [row.key] })}
            />
          ) : (
            <BarsSkeleton />
          )}
        </Panel>
        <Panel title="Leads added, last 14 days">
          {!data ? (
            <BarsSkeleton />
          ) : data.dailyIntakeLast14.some((row) => Number(row.count) > 0) ? (
            <DailyColumns days={lastFourteenDays(data.dailyIntakeLast14)} />
          ) : (
            <p className="py-6 text-center text-muted">No new leads in the last 14 days.</p>
          )}
        </Panel>
      </div>
    </div>
  );
};

export default SalesDashboard;

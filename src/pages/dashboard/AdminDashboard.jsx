import React from "react";
import { useNavigate } from "react-router-dom";
import API from "@/services/index";
import BarList, { BarsSkeleton } from "@/components/charts/BarList";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import StatCard from "@/components/ui/StatCard";
import { useLoad } from "@/hooks/useLoad";
import { statusBars } from "@/utils/leadColors";
import { formatDate } from "@/utils/formatDate";
import { showLeads } from "@/pages/leads/useLeadsList";
import LeadList from "./LeadList";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { data } = useLoad(
    () => API.private.getAdminDashboardSummary({ recentLimit: 6 }),
    "Failed to load the dashboard",
  );

  const statuses = data && statusBars(data.leadsByStatus);
  const customers = data?.leadsByStatus.find((row) => row.LeadStatus?.value === "customer");
  const sources = data?.leadsBySource.map((row) => ({
    key: row.source_id,
    label: row.LeadSource?.label,
    count: Number(row.count) || 0,
    barClass: "bg-accent",
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Every lead in LeadHive. Click a number to see those leads." />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-5">
        <StatCard label="All leads" value={data?.totalLeads} onClick={() => showLeads(navigate)} />
        <StatCard
          label="Unassigned"
          value={data?.unassignedLeads}
          hint="Nobody is working on these"
          onClick={() => showLeads(navigate, { assigneeIds: ["unassigned"] })}
        />
        <StatCard
          label="Overdue reminders"
          value={data?.overdueReminders}
          hint="Across every team"
          onClick={() => navigate("/admin/reminders?view=team")}
        />
        <StatCard label="Added this week" value={data?.newThisWeek} hint="In the last 7 days" />
        {customers ? (
          <StatCard
            label={customers.LeadStatus.label}
            value={customers.count}
            onClick={() => showLeads(navigate, { statusIds: [customers.status_id] })}
          />
        ) : (
          <StatCard label="Customers" value={data && 0} />
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Leads by status">
          {statuses ? (
            <BarList rows={statuses} onSelect={(row) => showLeads(navigate, { statusIds: [row.key] })} />
          ) : (
            <BarsSkeleton />
          )}
        </Panel>
        <Panel title="Leads by source">
          {sources ? (
            <BarList rows={sources} onSelect={(row) => showLeads(navigate, { sourceIds: [row.key] })} />
          ) : (
            <BarsSkeleton />
          )}
        </Panel>
      </div>

      <Panel title="Newest leads">
        <LeadList
          leads={data?.recentLeads}
          note={(lead) =>
            [lead.company, `added ${formatDate(lead.created_at).toLowerCase()}`].filter(Boolean).join(", ")
          }
          empty="No leads yet. Add one or import a file from the Leads page."
        />
      </Panel>
    </div>
  );
};

export default AdminDashboard;

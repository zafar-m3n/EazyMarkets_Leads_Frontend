import React from "react";
import { useNavigate } from "react-router-dom";
import API from "@/services/index";
import BarList, { BarsSkeleton } from "@/components/charts/BarList";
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

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const me = token.getUserData();

  const { data } = useLoad(
    () => API.private.getManagerDashboardSummary({ recentLimit: 6 }),
    "Failed to load the dashboard",
  );
  const { data: waiting } = useLoad(
    () => API.private.getLeads({ ...WAITING, page: 1, limit: 6 }),
    "Failed to load the leads waiting for a call",
  );

  const people = data?.leads_by_member.map((row) => ({
    key: row.assignee_id,
    label: row.assignee.full_name || row.assignee.email,
    count: row.count,
    barClass: "bg-accent",
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Your team's leads. Click a number to see those leads." />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard label="Team leads" value={data?.team_leads} onClick={() => showLeads(navigate)} />
        <StatCard
          label="With you"
          value={data?.self_leads}
          hint="Not given to a rep yet"
          onClick={() => showLeads(navigate, { assigneeIds: [me.id] })}
        />
        <StatCard
          label="Overdue reminders"
          value={data?.overdue_reminders}
          hint="Yours and your team's"
          onClick={() => navigate("/manager/reminders?view=team")}
        />
        <StatCard label="People in your team" value={data && Math.max(0, data.leads_by_member.length - 1)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Leads by status">
          {data ? (
            <BarList
              rows={statusBars(data.leads_by_status)}
              onSelect={(row) => showLeads(navigate, { statusIds: [row.key] })}
            />
          ) : (
            <BarsSkeleton />
          )}
        </Panel>
        <Panel title="Leads per person">
          {people ? (
            <BarList rows={people} onSelect={(row) => showLeads(navigate, { assigneeIds: [row.key] })} />
          ) : (
            <BarsSkeleton />
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Waiting longest for a call"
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
            note={(lead) =>
              `${lead.assignee?.full_name || "Unassigned"}, last contact: ${lastContact(lead).toLowerCase()}`
            }
            empty="Every lead has been contacted recently."
          />
        </Panel>
        <Panel title="Newest team leads">
          <LeadList
            leads={data?.recent_team_leads}
            note={(lead) => `Added ${formatDate(lead.created_at).toLowerCase()}`}
            empty="Your team has no leads yet."
          />
        </Panel>
      </div>
    </div>
  );
};

export default ManagerDashboard;

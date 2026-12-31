import React from "react";
import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import token from "@/lib/utilities";
import { getStatusColor } from "@/utils/leadColors";
import { leadName } from "@/utils/leadText";
import { leadsPath } from "@/utils/rolePaths";

// A short list of leads. Each one opens in the lead panel on the leads page.
// note(lead) gives the grey text on the right, such as when it was assigned.
const LeadList = ({ leads, note, empty }) => {
  const path = leadsPath(token.getUserData()?.role?.value);

  if (!leads) {
    return (
      <div className="space-y-4 py-1" role="status" aria-label="Loading">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="skeleton size-9 !rounded-full" />
            <span className="skeleton h-4 flex-1" />
          </div>
        ))}
      </div>
    );
  }

  if (leads.length === 0) return <p className="py-6 text-center text-muted">{empty}</p>;

  return (
    <ul className="-mx-2">
      {leads.map((lead) => (
        <li key={lead.id}>
          <Link
            to={`${path}?lead=${lead.id}`}
            className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-hover"
          >
            <Avatar name={leadName(lead)} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{leadName(lead)}</span>
              <span className="block truncate text-[13px] text-muted">{note(lead)}</span>
            </span>
            {lead.LeadStatus && (
              <span className="hidden shrink-0 sm:block">
                <Badge text={lead.LeadStatus.label} color={getStatusColor(lead.LeadStatus.value)} />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default LeadList;

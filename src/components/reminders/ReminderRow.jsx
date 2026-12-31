import React from "react";
import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import token from "@/lib/utilities";
import { leadName } from "@/utils/leadText";
import { formatReminder, isDue } from "@/utils/reminders";
import { leadsPath } from "@/utils/rolePaths";
import ReminderActions from "./ReminderActions";

const ReminderRow = ({ lead, showPerson = false }) => (
  <li className="py-4 first:pt-0 last:pb-0">
    <div className="flex items-start gap-3">
      <Avatar name={leadName(lead)} />
      <div className="min-w-0 flex-1">
        <Link
          to={`${leadsPath(token.getUserData()?.role?.value)}?lead=${lead.id}`}
          className="block truncate rounded font-semibold hover:underline"
        >
          {leadName(lead)}
        </Link>
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px]">
          <span
            className={`inline-flex items-center gap-1 font-medium ${isDue(lead) ? "text-danger-ink" : "text-muted"}`}
          >
            <Icon icon="lucide:alarm-clock" width={14} />
            {formatReminder(lead.remind_at)}
          </span>
          {showPerson && <span className="text-muted">for {lead.assignee?.full_name || "nobody"}</span>}
        </p>
        {lead.reminder_note && <p className="mt-1 break-words">{lead.reminder_note}</p>}
        <div className="mt-2.5">
          {/* A new time closes whatever was open for the old one */}
          <ReminderActions key={lead.remind_at} lead={lead} />
        </div>
      </div>
    </div>
  </li>
);

export default ReminderRow;

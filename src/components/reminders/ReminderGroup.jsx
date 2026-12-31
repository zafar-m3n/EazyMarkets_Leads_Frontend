import React, { useCallback, useEffect, useRef, useState } from "react";
import API from "@/services/index";
import Button from "@/components/ui/Button";
import Notification from "@/components/ui/Notification";
import Panel from "@/components/ui/Panel";
import { useRemindersChanged } from "@/utils/reminders";
import ReminderRow from "./ReminderRow";

// One card of reminders, soonest first. group is what the leads list calls "reminder", such as "overdue".
// Without assigneeId it shows everyone the user may see.
const ReminderGroup = ({
  title,
  group,
  assigneeId,
  empty,
  pageSize = 25,
  action,
  showPerson = false,
  isUrgent = false,
}) => {
  const [limit, setLimit] = useState(pageSize);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const fetchGuard = useRef(0);

  const load = useCallback(async () => {
    const fetchId = ++fetchGuard.current;
    try {
      const res = await API.private.getLeads({
        reminder: group,
        assignee_ids: assigneeId,
        orderBy: "remind_at",
        page: 1,
        limit,
      });
      if (fetchId !== fetchGuard.current || res.data?.code !== "OK") return;
      setData(res.data.data);
      setFailed(false);
    } catch (err) {
      if (fetchId !== fetchGuard.current) return;
      setFailed(true);
      Notification.error(err.response?.data?.error || "Failed to load the reminders");
    }
  }, [group, assigneeId, limit]);

  useEffect(() => {
    load();
  }, [load]);
  useRemindersChanged(load);

  const total = data?.pagination.total;

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          {title}
          {total > 0 && (
            <span
              className={`rounded-full px-2 py-0.5 font-sans text-xs font-semibold tabular-nums ${
                isUrgent ? "bg-danger-soft text-danger-ink" : "bg-raised text-muted"
              }`}
            >
              {total}
            </span>
          )}
        </span>
      }
      action={action}
    >
      {!data ? (
        failed ? (
          <p className="py-4 text-muted">These could not be loaded. Refresh the page to try again.</p>
        ) : (
          <div className="space-y-3 py-1" role="status" aria-label="Loading reminders">
            <span className="skeleton block h-4 w-2/3" />
            <span className="skeleton block h-4 w-1/2" />
          </div>
        )
      ) : total === 0 ? (
        <p className="py-4 text-muted">{empty}</p>
      ) : (
        <>
          <ul className="divide-y divide-line pt-1">
            {data.leads.map((lead) => (
              <ReminderRow key={lead.id} lead={lead} showPerson={showPerson} />
            ))}
          </ul>
          {!action && total > data.leads.length && limit < 200 && (
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => setLimit(200)}>
              Show more
            </Button>
          )}
        </>
      )}
    </Panel>
  );
};

export default ReminderGroup;

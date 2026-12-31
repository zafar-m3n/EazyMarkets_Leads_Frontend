import React from "react";
import { useSearchParams } from "react-router-dom";
import PopupPrompt from "@/components/reminders/PopupPrompt";
import ReminderGroup from "@/components/reminders/ReminderGroup";
import PageHeader from "@/components/ui/PageHeader";
import Segmented from "@/components/ui/Segmented";
import token from "@/lib/utilities";

const RemindersPage = () => {
  const user = token.getUserData();
  const role = user?.role?.value;
  const [searchParams, setSearchParams] = useSearchParams();

  // Reps only ever see their own.
  const isTeam = role !== "sales_rep" && searchParams.get("view") === "team";
  const scope = { assigneeId: isTeam ? undefined : user.id, showPerson: isTeam };
  const view = isTeam ? "team" : "mine";

  return (
    <div className="space-y-5">
      <PageHeader title="Reminders" description="Calls and follow-ups you planned. Open a lead to add one.">
        {role !== "sales_rep" && (
          <Segmented
            label="Whose reminders"
            value={view}
            onChange={(next) => setSearchParams(next === "team" ? { view: next } : {}, { replace: true })}
            options={[
              { value: "mine", label: "Mine" },
              { value: "team", label: role === "admin" ? "Everyone" : "My team" },
            ]}
          />
        )}
      </PageHeader>

      <PopupPrompt className="rounded-xl bg-warning-soft px-4 py-3" />

      <ReminderGroup
        key={`overdue-${view}`}
        title="Overdue"
        group="overdue"
        empty="Nothing is overdue."
        isUrgent
        {...scope}
      />
      <ReminderGroup key={`today-${view}`} title="Later today" group="today" empty="Nothing else today." {...scope} />
      <ReminderGroup
        key={`upcoming-${view}`}
        title="Upcoming"
        group="upcoming"
        empty="Nothing planned after today."
        {...scope}
      />
    </div>
  );
};

export default RemindersPage;

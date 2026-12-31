import React, { useState } from "react";
import DatePicker from "react-datepicker";
import TextInput from "@/components/form/TextInput";
import Icon from "@/components/ui/Icon";
import { formatReminder, reminderTimes } from "@/utils/reminders";

const CHOICE_CLASS =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium whitespace-nowrap transition-colors";
const choiceClass = (chosen) =>
  `${CHOICE_CLASS} ${
    chosen
      ? "border-accent bg-accent-soft text-accent-ink"
      : "border-line-strong bg-surface text-muted hover:bg-hover hover:text-ink"
  }`;

const OwnTimeButton = ({ chosen, value, onClick, ref }) => (
  <button ref={ref} type="button" onClick={onClick} aria-pressed={chosen} className={choiceClass(chosen)}>
    <Icon icon="lucide:calendar-clock" width={15} />
    {chosen ? formatReminder(value) : "Pick a time"}
  </button>
);

// value is { at: Date or null, note }
const ReminderFields = ({ value, onChange }) => {
  const [times] = useState(reminderTimes);
  const isOwnTime = !!value.at && !times.some((time) => time.at.getTime() === value.at.getTime());

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="When to remind">
        {times.map((time) => {
          const chosen = value.at?.getTime() === time.at.getTime();
          return (
            <button
              key={time.label}
              type="button"
              aria-pressed={chosen}
              onClick={() => onChange({ ...value, at: time.at })}
              className={choiceClass(chosen)}
            >
              {time.label}
            </button>
          );
        })}
        <DatePicker
          selected={value.at}
          onChange={(at) => at && onChange({ ...value, at })}
          showTimeSelect
          timeIntervals={15}
          minDate={new Date()}
          filterTime={(time) => time.getTime() > Date.now()}
          customInput={<OwnTimeButton chosen={isOwnTime} />}
          value={value.at?.toISOString()}
          popperPlacement="bottom-end"
          popperProps={{ strategy: "fixed" }}
        />
      </div>
      <TextInput
        aria-label="What to remember"
        placeholder="What to remember (optional)"
        maxLength={255}
        value={value.note}
        onChange={(e) => onChange({ ...value, note: e.target.value })}
      />
    </div>
  );
};

export default ReminderFields;

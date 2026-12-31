import React, { useState } from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Popover,
  PopoverButton,
  PopoverPanel,
} from "@headlessui/react";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";

const UserList = ({ assignee, users, onPick }) => {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = users.filter((user) => `${user.full_name} ${user.email}`.toLowerCase().includes(needle));

  return (
    <Combobox onChange={onPick}>
      <div className="border-b border-line p-2">
        <ComboboxInput
          autoFocus
          aria-label="Search people"
          placeholder="Search people"
          onChange={(e) => setQuery(e.target.value)}
          className="field !min-h-9 !py-1.5"
        />
      </div>
      <ComboboxOptions static className="max-h-60 overflow-y-auto p-1 app-scrollbar">
        {matches.map((user) => (
          <ComboboxOption
            key={user.id}
            value={user}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 data-focus:bg-hover"
          >
            <Avatar name={user.full_name} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium">{user.full_name}</span>
              <span className="block truncate text-xs text-muted">{user.email}</span>
            </span>
            {user.id === assignee?.id && <Icon icon="lucide:check" width={15} className="text-accent-ink" />}
          </ComboboxOption>
        ))}
        {matches.length === 0 && <p className="px-3 py-4 text-center text-[13px] text-muted">Nobody found</p>}
      </ComboboxOptions>
    </Combobox>
  );
};

const AssigneePicker = ({ assignee, users, onPick }) => (
  <Popover>
    <PopoverButton
      aria-label={`Assigned to ${assignee?.full_name || "nobody"}. Change`}
      className="group flex max-w-full items-center gap-2 rounded-lg text-left"
    >
      {assignee && <Avatar name={assignee.full_name} size="sm" />}
      <span className={`truncate ${assignee ? "" : "text-faint"}`}>{assignee?.full_name || "Unassigned"}</span>
      <Icon icon="lucide:chevron-down" width={13} className="opacity-50 group-hover:opacity-100" />
    </PopoverButton>
    <PopoverPanel
      anchor={{ to: "bottom start", gap: 6, padding: 12 }}
      className="z-50 w-72 rounded-xl border border-line bg-surface shadow-float"
    >
      {({ close }) => (
        <UserList
          assignee={assignee}
          users={users}
          onPick={(user) => {
            close();
            if (user && user.id !== assignee?.id) onPick(user);
          }}
        />
      )}
    </PopoverPanel>
  </Popover>
);

export default AssigneePicker;

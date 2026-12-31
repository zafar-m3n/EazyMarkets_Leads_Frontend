import React from "react";
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import Badge from "@/components/ui/Badge";
import Icon from "@/components/ui/Icon";
import { TONES, getStatusColor } from "@/utils/leadColors";

const StatusSelect = ({ status, options, onChange, align = "start" }) => (
  <Listbox
    value={status?.id ?? null}
    onChange={(id) => id !== status?.id && onChange(options.find((option) => option.value === id))}
  >
    <ListboxButton
      aria-label={`Status: ${status?.label || "none"}. Change status`}
      className="group inline-flex max-w-full rounded-full"
    >
      <Badge text={status?.label || "No status"} color={getStatusColor(status?.value)}>
        <Icon icon="lucide:chevron-down" width={13} className="opacity-60 group-hover:opacity-100" />
      </Badge>
    </ListboxButton>
    <ListboxOptions
      anchor={{ to: `bottom ${align}`, gap: 6, padding: 12 }}
      transition
      className="z-50 w-52 rounded-xl border border-line bg-surface p-1 shadow-float transition duration-100 app-scrollbar [--anchor-max-height:20rem] focus:outline-none data-closed:opacity-0"
    >
      {options.map((option) => (
        <ListboxOption
          key={option.value}
          value={option.value}
          className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] data-focus:bg-hover"
        >
          <span className={`size-2 shrink-0 rounded-full ${TONES[getStatusColor(option.code)].bar}`} />
          <span className="flex-1 truncate">{option.label}</span>
          <Icon icon="lucide:check" width={15} className="invisible text-accent-ink group-data-selected:visible" />
        </ListboxOption>
      ))}
    </ListboxOptions>
  </Listbox>
);

export default StatusSelect;

import React, { useRef, useState } from "react";
import DateInput from "@/components/form/DateInput";
import MultiSelect from "@/components/form/MultiSelect";
import Select from "@/components/form/Select";
import TextInput from "@/components/form/TextInput";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { gsap, seconds, useGSAP } from "@/lib/motion";
import { formatDay } from "@/utils/formatDate";
import { DEFAULT_FILTERS } from "../useLeadsList";

const SORT_FIELDS = [
  { value: "", label: "Oldest lead" },
  { value: "first_name", label: "First name" },
  { value: "last_name", label: "Last name" },
  { value: "email", label: "Email" },
  { value: "company", label: "Company" },
  { value: "created_at", label: "Created" },
  { value: "updated_at", label: "Last contact" },
  { value: "assigned_at", label: "Assigned" },
];

const SORT_DIRECTIONS = [
  { value: "ASC", label: "Lowest or oldest first" },
  { value: "DESC", label: "Highest or newest first" },
];

const LeadsFilters = ({ filters, onChange, statuses, sources, assignees }) => {
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const panelRef = useRef(null);
  const { search, statusIds, sourceIds, assigneeIds, orderBy, orderDir, assignedFrom, assignedTo } = filters;

  useGSAP(
    () => {
      if (open)
        gsap.from(panelRef.current, {
          height: 0,
          opacity: 0,
          duration: seconds(0.22),
          clearProps: "all",
        });
    },
    { dependencies: [open] },
  );

  const chipsFor = (name, key, ids, options) =>
    ids.map((id) => ({
      key: `${key}-${id}`,
      label: `${name}: ${options.find((option) => option.value === id)?.label ?? "…"}`,
      patch: { [key]: ids.filter((other) => other !== id) },
    }));

  const chips = [
    ...chipsFor("Status", "statusIds", statusIds, statuses),
    ...chipsFor("Source", "sourceIds", sourceIds, sources),
    ...(assignees ? chipsFor("Assigned to", "assigneeIds", assigneeIds, assignees) : []),
    assignedFrom && {
      key: "from",
      label: `Assigned from ${formatDay(assignedFrom)}`,
      patch: { assignedFrom: "" },
    },
    assignedTo && {
      key: "to",
      label: `Assigned until ${formatDay(assignedTo)}`,
      patch: { assignedTo: "" },
    },
  ].filter(Boolean);

  const handleClear = () => onChange({ ...DEFAULT_FILTERS, limit: filters.limit });

  return (
    <div className="border-b border-line p-3 md:p-4">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1 md:max-w-md">
          <TextInput
            type="search"
            icon="lucide:search"
            aria-label="Search leads"
            placeholder={isDesktop ? "Name, phone or email" : "Name or phone"} // the longer one is cut off on a phone
            value={search}
            onChange={(e) => onChange({ search: e.target.value })}
          />
        </div>
        <Button
          variant="secondary"
          icon="lucide:sliders-horizontal"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          Filters
          {chips.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs text-on-accent">
              {chips.length}
            </span>
          )}
        </Button>
      </div>

      {open && (
        <div ref={panelRef}>
          <div className="grid gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <MultiSelect
              label="Status"
              value={statusIds}
              onChange={(ids) => onChange({ statusIds: ids })}
              options={statuses}
              placeholder="Any status"
            />
            <MultiSelect
              label="Source"
              value={sourceIds}
              onChange={(ids) => onChange({ sourceIds: ids })}
              options={sources}
              placeholder="Any source"
            />
            {assignees && (
              <MultiSelect
                label="Assigned to"
                value={assigneeIds}
                onChange={(ids) => onChange({ assigneeIds: ids })}
                options={assignees}
                placeholder="Anyone"
              />
            )}
            <DateInput
              label="Assigned from"
              placeholder="Any date"
              value={assignedFrom}
              onChange={(day) => onChange({ assignedFrom: day })}
              max={assignedTo}
              isClearable
            />
            <DateInput
              label="Assigned until"
              placeholder="Any date"
              value={assignedTo}
              onChange={(day) => onChange({ assignedTo: day })}
              min={assignedFrom}
              isClearable
            />
            <Select
              label="Sort by"
              value={orderBy}
              onChange={(field) => onChange({ orderBy: field })}
              options={SORT_FIELDS}
              isSearchable={false}
            />
            {orderBy && (
              <Select
                label="Order"
                value={orderDir}
                onChange={(direction) => onChange({ orderDir: direction })}
                options={SORT_DIRECTIONS}
                isSearchable={false}
              />
            )}
          </div>
        </div>
      )}

      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => onChange(chip.patch)}
              aria-label={`Remove filter ${chip.label}`}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line-strong py-1 pr-2 pl-3 text-[13px] transition-colors hover:bg-hover"
            >
              <span className="truncate">{chip.label}</span>
              <Icon icon="lucide:x" width={14} className="text-faint" />
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
};

export default LeadsFilters;

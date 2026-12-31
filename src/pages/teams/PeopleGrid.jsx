import React from "react";
import Avatar from "@/components/ui/Avatar";

const PeopleGrid = ({ people = [], empty, children }) =>
  people.length === 0 ? (
    <p className="text-muted">{empty}</p>
  ) : (
    <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {people.map((person) => (
        <li key={person.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
          <Avatar name={person.full_name} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{person.full_name}</p>
            <p className="truncate text-[13px] text-muted">{person.email}</p>
          </div>
          {children?.(person)}
        </li>
      ))}
    </ul>
  );

export default PeopleGrid;

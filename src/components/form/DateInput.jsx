import React, { useId } from "react";
import DatePicker from "react-datepicker";
import Field from "./Field";
import { toISODate } from "@/utils/formatDate";

const toDate = (iso) => (iso ? new Date(`${iso}T00:00`) : null);
const EARLIEST = "2020-01-01";

// Dates go in and out as YYYY-MM-DD text.
const DateInput = ({
  label,
  value,
  onChange,
  min = EARLIEST,
  max,
  isClearable = false,
  placeholder = "DD-MM-YYYY",
}) => {
  const id = useId();

  return (
    <Field id={id} label={label}>
      <DatePicker
        id={id}
        selected={toDate(value)}
        onChange={(date) => onChange(toISODate(date))}
        minDate={toDate(min || EARLIEST)}
        maxDate={toDate(max) || new Date()}
        isClearable={isClearable}
        dateFormat="dd-MM-yyyy"
        placeholderText={placeholder}
        autoComplete="off"
        className="field"
        popperProps={{ strategy: "fixed" }}
      />
    </Field>
  );
};

export default DateInput;

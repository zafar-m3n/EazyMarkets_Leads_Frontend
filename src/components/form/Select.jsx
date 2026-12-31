import React, { useId } from "react";
import SelectLib from "react-select";
import Field from "./Field";
import { getSelectProps } from "./selectStyles";

const Select = ({ value, onChange, options = [], placeholder = "Select", error, label, ...rest }) => {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <SelectLib
        inputId={id}
        options={options}
        value={options.find((opt) => opt.value === value) || null}
        onChange={(selected) => onChange(selected?.value ?? "")}
        placeholder={placeholder}
        {...getSelectProps(error)}
        {...rest}
      />
    </Field>
  );
};

export default Select;

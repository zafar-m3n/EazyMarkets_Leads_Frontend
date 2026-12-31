import React, { useId } from "react";
import SelectLib from "react-select";
import Field from "./Field";
import { getSelectProps } from "./selectStyles";

const MultiSelect = ({ value = [], onChange, options = [], placeholder = "Select", error, label, ...rest }) => {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <SelectLib
        inputId={id}
        isMulti
        options={options}
        value={options.filter((opt) => value.includes(opt.value))}
        onChange={(selected) => onChange(selected.map((s) => s.value))}
        placeholder={placeholder}
        closeMenuOnSelect={false}
        {...getSelectProps(error)}
        {...rest}
      />
    </Field>
  );
};

export default MultiSelect;

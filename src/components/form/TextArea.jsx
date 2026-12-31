import React, { useId } from "react";
import Field from "./Field";

const TextArea = ({ label, error, className = "", ...rest }) => {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <textarea id={id} rows={3} className={`field block resize-y ${className}`} {...rest} />
    </Field>
  );
};

export default TextArea;

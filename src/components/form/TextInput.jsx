import React, { useId, useState } from "react";
import Icon from "@/components/ui/Icon";
import Field from "./Field";

const TextInput = ({ label, type = "text", error, icon, className = "", ...rest }) => {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <Field id={id} label={label} error={error}>
      <div className="relative">
        {icon && <Icon icon={icon} className="absolute top-1/2 left-3 -translate-y-1/2 text-faint" />}
        <input
          id={id}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={!!error}
          className={`field ${icon ? "pl-10" : ""} ${isPassword ? "pr-11" : ""} ${error ? "!border-danger" : ""} ${className}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-faint hover:text-ink"
          >
            <Icon icon={showPassword ? "lucide:eye-off" : "lucide:eye"} />
          </button>
        )}
      </div>
    </Field>
  );
};

export default TextInput;

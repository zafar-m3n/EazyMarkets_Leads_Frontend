import React from "react";
import Icon from "@/components/ui/Icon";
import { buttonClass } from "./buttonClass";

const Button = ({
  variant,
  size,
  icon,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}) => (
  <button type={type} disabled={disabled || loading} className={`${buttonClass(variant, size)} ${className}`} {...rest}>
    {loading ? <Icon icon="lucide:loader-circle" className="animate-spin" /> : icon && <Icon icon={icon} />}
    {children}
  </button>
);

export default Button;

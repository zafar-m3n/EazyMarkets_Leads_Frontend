import React from "react";
import Button from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";

const IconButton = ({ label, variant = "ghost", ...rest }) => (
  <Tooltip content={label}>
    <Button variant={variant} size="icon" aria-label={label} {...rest} />
  </Tooltip>
);

export default IconButton;

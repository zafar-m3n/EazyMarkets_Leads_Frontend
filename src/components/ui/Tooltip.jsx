import React from "react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

const Tooltip = ({ children, content, placement = "top" }) => (
  <Tippy content={content} placement={placement} arrow={false} delay={[300, 0]} duration={120}>
    {children}
  </Tippy>
);

export default Tooltip;

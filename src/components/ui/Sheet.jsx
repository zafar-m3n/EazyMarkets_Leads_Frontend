import React from "react";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";

const SIDES = {
  left: "left-0 data-closed:-translate-x-full",
  right: "right-0 data-closed:translate-x-full",
};

// A panel from the side of the screen. It slides with CSS, so pages without GSAP stay light.
const Sheet = ({ isOpen, onClose, label, side = "right", className = "", children }) => (
  <Dialog open={isOpen} onClose={onClose} aria-label={label} className="relative z-40">
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-backdrop transition-opacity duration-300 data-closed:opacity-0 data-leave:duration-200"
    />
    <DialogPanel
      transition
      className={`fixed inset-y-0 flex flex-col bg-surface shadow-float transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-leave:duration-200 data-leave:ease-in ${SIDES[side]} ${className}`}
    >
      {children}
    </DialogPanel>
  </Dialog>
);

export default Sheet;

import React from "react";
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import Button from "@/components/ui/Button";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-3xl",
};

const Modal = ({ isOpen, onClose, title, children, size = "md", closeButton = true }) => (
  <Dialog open={isOpen} onClose={onClose} className="relative z-50">
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-backdrop transition-opacity duration-150 data-closed:opacity-0"
    />

    <div className="fixed inset-0 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <DialogPanel
          transition
          className={`w-full rounded-2xl bg-surface shadow-float transition duration-150 ease-out data-closed:scale-[0.97] data-closed:opacity-0 ${SIZES[size]}`}
        >
          <div className="flex items-center justify-between gap-4 px-6 pt-5">
            <DialogTitle className="font-display text-lg font-semibold">{title}</DialogTitle>
            {closeButton && (
              <Button
                variant="ghost"
                size="icon"
                icon="lucide:x"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2"
              />
            )}
          </div>
          <div className="px-6 pt-3 pb-6">{children}</div>
        </DialogPanel>
      </div>
    </div>
  </Dialog>
);

export default Modal;

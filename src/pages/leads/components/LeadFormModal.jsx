import React, { useEffect, useMemo } from "react";
import Modal from "@/components/ui/Modal";
import TextArea from "@/components/form/TextArea";
import TextInput from "@/components/form/TextInput";
import PhoneInput from "@/components/form/PhoneInput";
import Select from "@/components/form/Select";
import Button from "@/components/ui/Button";

import countryList from "react-select-country-list";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

const schema = Yup.object().shape({
  status_id: Yup.string().required("Status is required"),
  email: Yup.string().nullable().email("Invalid email"),
});

const LeadFormModal = ({ isOpen, onClose, onSubmit, editingLead, statuses, sources, loading }) => {
  const countryOptions = useMemo(() => countryList().getData(), []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { ...editingLead },
  });

  // Also when it opens again, so the last lead's details never end up in a new one.
  useEffect(() => {
    if (isOpen) reset(editingLead || {});
  }, [isOpen, editingLead, reset]);

  const submitHandler = (data) => {
    onSubmit({
      ...data,
      phone: data.phone || null,
      notes: editingLead ? undefined : data.notes?.trim() || undefined,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingLead ? "Edit lead" : "Add lead"} size="lg">
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="First name" placeholder="e.g., Maria" autoFocus {...register("first_name")} />
          <TextInput label="Last name" placeholder="e.g., Costa" {...register("last_name")} />
          <PhoneInput
            label="Phone"
            placeholder="e.g., +1 201 555 0123"
            value={watch("phone") || ""}
            onChange={(val) => setValue("phone", val)}
            error={errors.phone?.message}
          />
          <TextInput
            label="Email"
            type="email"
            placeholder="name@example.com"
            {...register("email")}
            error={errors.email?.message}
          />
          <TextInput label="Company" placeholder="e.g., Costa Trading" {...register("company")} />
          <Select
            label="Country"
            value={watch("country") || ""}
            onChange={(val) => setValue("country", val)}
            options={countryOptions}
            placeholder="Choose a country"
          />
          <Select
            label="Status"
            value={watch("status_id") || ""}
            onChange={(val) => setValue("status_id", val, { shouldValidate: true })}
            options={statuses}
            placeholder="Choose a status"
            error={errors.status_id?.message}
          />
          <Select
            label="Source"
            value={watch("source_id") || ""}
            onChange={(val) => setValue("source_id", val)}
            options={sources}
            placeholder="Choose a source"
          />
        </div>

        {!editingLead && (
          <TextArea label="Note" placeholder="Anything to know before the first call?" {...register("notes")} />
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingLead ? "Save changes" : "Add lead"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default LeadFormModal;

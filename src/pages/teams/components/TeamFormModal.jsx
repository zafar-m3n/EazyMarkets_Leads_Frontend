import React, { useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TextInput from "@/components/form/TextInput";
import Select from "@/components/form/Select";
import MultiSelect from "@/components/form/MultiSelect";
import Button from "@/components/ui/Button";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

// ==========================
// Validation Schema
// ==========================
const schema = Yup.object().shape({
  name: Yup.string().required("Team name is required"),
  // multiple managers required (at least one)
  manager_ids: Yup.array()
    .of(Yup.number().typeError("Invalid manager"))
    .min(1, "At least one manager is required")
    .required("At least one manager is required"),
  // members must be an array of numbers (IDs)
  members: Yup.array().of(Yup.number().typeError("Invalid member")).default([]),
});

/**
 * NOTE:
 * - Pass `memberOptions` from parent:
 *   → It must include BOTH unassigned reps and current team members when editing.
 * - `managers` prop is still a flat options array: [{ value, label }]
 */
const TeamFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  editingTeam,
  managers, // options for managers: [{ value, label }]
  memberOptions = [], // merged options (unassigned + current members)
  loading,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      manager_ids: [], // <-- multiple managers
      members: [],
    },
  });

  // Helpers to coerce IDs to numbers
  const toNumbers = (arr) => (Array.isArray(arr) ? arr.map((v) => Number(v)) : []);

  // Reset form whenever modal opens with editing data
  useEffect(() => {
    if (editingTeam) {
      reset({
        name: editingTeam.name || "",
        manager_ids: toNumbers(editingTeam.manager_ids || []),
        members: toNumbers(editingTeam.members || []),
      });
    } else {
      reset({ name: "", manager_ids: [], members: [] });
    }
  }, [editingTeam, reset]);

  const submitHandler = (data) => {
    const payload = {
      name: data.name,
      manager_ids: toNumbers(data.manager_ids),
      members: toNumbers(data.members),
    };
    onSubmit(payload);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingTeam ? "Edit team" : "Add team"}>
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
        <TextInput
          label="Team name"
          placeholder="e.g., Europe sales"
          autoFocus
          {...register("name")}
          error={errors.name?.message}
        />

        {/* Managers (multi-select) */}
        <MultiSelect
          label="Managers"
          value={watch("manager_ids") || []}
          onChange={(ids) => setValue("manager_ids", ids)}
          options={managers}
          placeholder="Choose managers"
          error={errors.manager_ids?.message}
        />

        {/* Members */}
        <MultiSelect
          label="Reps"
          value={watch("members") || []}
          onChange={(ids) => setValue("members", ids)}
          options={memberOptions}
          placeholder="Choose reps"
          error={errors.members?.message}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingTeam ? "Save changes" : "Add team"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TeamFormModal;

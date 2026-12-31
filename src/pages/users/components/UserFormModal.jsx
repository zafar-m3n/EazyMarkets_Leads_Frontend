import React, { useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TextInput from "@/components/form/TextInput";
import Select from "@/components/form/Select";
import Button from "@/components/ui/Button";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

const schema = Yup.object().shape({
  full_name: Yup.string().required("Full name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().when("isEdit", {
    is: false,
    then: (s) => s.trim().min(8, "Minimum 8 characters").required("Password is required"),
    otherwise: (s) =>
      s.test(
        "password-edit-validation",
        "Minimum 8 characters",
        (value) => !value || value.trim() === "" || value.trim().length >= 8,
      ),
  }),
  role_id: Yup.mixed().required("Role is required"),
  isEdit: Yup.boolean(),
});

const emptyValues = {
  full_name: "",
  email: "",
  password: "",
  role_id: "",
  isEdit: false,
};

const UserFormModal = ({ isOpen, onClose, onSubmit, editingUser, roles, loading }) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!isOpen) return;

    if (editingUser) {
      reset({
        full_name: editingUser.full_name || "",
        email: editingUser.email || "",
        password: "",
        role_id: editingUser.Role?.id ?? editingUser.role_id ?? "",
        isEdit: true,
      });
    } else {
      reset(emptyValues);
    }
  }, [isOpen, editingUser, reset]);

  const submitHandler = (data) => {
    const payload = {
      full_name: data.full_name,
      email: data.email,
      role_id: Number(data.role_id),
    };

    if (!editingUser) {
      payload.password = data.password;
    } else if (data.password && data.password.trim() !== "") {
      payload.password = data.password.trim();
    }

    onSubmit(payload);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingUser ? "Edit user" : "Add user"}>
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
        <TextInput
          label="Full name"
          placeholder="e.g., Maria Costa"
          autoFocus
          {...register("full_name")}
          error={errors.full_name?.message}
        />

        <TextInput
          label="Email"
          type="email"
          placeholder="name@example.com"
          {...register("email")}
          error={errors.email?.message}
        />

        <TextInput
          label={editingUser ? "New password (leave empty to keep the current one)" : "Password"}
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          {...register("password")}
          error={errors.password?.message}
        />

        <Select
          label="Role"
          value={watch("role_id") ?? ""}
          onChange={(val) => setValue("role_id", val, { shouldValidate: true })}
          options={roles}
          placeholder="Choose a role"
          error={errors.role_id?.message}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingUser ? "Save changes" : "Add user"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default UserFormModal;

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import API from "@/services/index";
import Notification from "@/components/ui/Notification";
import TextInput from "@/components/form/TextInput";
import Button from "@/components/ui/Button";

const schema = Yup.object().shape({
  current_password: Yup.string().required("Current password is required"),
  new_password: Yup.string()
    .required("New password is required")
    .min(8, "Minimum 8 characters")
    .notOneOf([Yup.ref("current_password")], "Choose a different password"),
  confirm_new_password: Yup.string()
    .required("Please confirm your new password")
    .oneOf([Yup.ref("new_password")], "Passwords do not match"),
});

const ChangePasswordPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async ({ current_password, new_password }) => {
    setIsSubmitting(true);
    try {
      await API.private.updatePassword({ current_password, new_password });
      Notification.success("Password updated");
      navigate("/", { replace: true });
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to update password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mt-2 text-muted">At least 8 characters, different from the one you use now.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <TextInput
          label="Current password"
          type="password"
          placeholder="The one you use now"
          autoComplete="current-password"
          autoFocus
          {...register("current_password")}
          error={errors.current_password?.message}
        />
        <TextInput
          label="New password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          {...register("new_password")}
          error={errors.new_password?.message}
        />
        <TextInput
          label="Confirm new password"
          type="password"
          placeholder="Same password again"
          autoComplete="new-password"
          {...register("confirm_new_password")}
          error={errors.confirm_new_password?.message}
        />
        <div className="flex gap-2 pt-2">
          <Button variant="secondary" onClick={() => navigate(-1)} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} className="flex-1">
            Save password
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ChangePasswordPage;

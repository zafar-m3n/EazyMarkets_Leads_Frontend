import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import API from "@/services/index";
import Notification from "@/components/ui/Notification";
import Spinner from "@/components/ui/Spinner";
import TextInput from "@/components/form/TextInput";
import AccentButton from "@/components/ui/AccentButton";
import Heading from "@/components/ui/Heading";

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
      Notification.success("Password updated successfully");
      navigate("/", { replace: true });
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to update password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white shadow-2xl rounded-lg p-6 w-full max-w-md mx-auto border border-gray-100 transition-all duration-300">
        <Heading className="text-center">Choose a new password</Heading>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <TextInput
            label="Current Password"
            type="password"
            placeholder="Enter current password"
            {...register("current_password")}
            error={errors.current_password?.message}
          />
          <TextInput
            label="New Password"
            type="password"
            placeholder="Enter new password (min 8 characters)"
            {...register("new_password")}
            error={errors.new_password?.message}
          />
          <TextInput
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            {...register("confirm_new_password")}
            error={errors.confirm_new_password?.message}
          />

          <AccentButton type="submit" loading={isSubmitting} spinner={<Spinner color="white" />} text="Save Password" />
        </form>
      </div>
    </AuthLayout>
  );
};

export default ChangePasswordPage;

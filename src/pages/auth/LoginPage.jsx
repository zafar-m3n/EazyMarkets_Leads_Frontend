import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import API from "@/services/index";
import Notification from "@/components/ui/Notification";
import token from "@/lib/utilities";
import TextInput from "@/components/form/TextInput";
import Button from "@/components/ui/Button";
import { dashboardPath } from "@/utils/rolePaths";

const schema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

const LoginPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const res = await API.private.loginUser({
        email: data.email,
        password: data.password,
      });

      if (res.data.code === "OK") {
        token.setAuthToken(res.data.data.token);
        token.setUserData(res.data.data.user);
        token.scheduleAutoLogout();
        navigate(dashboardPath(res.data.data.user.role.value));
      } else {
        Notification.error(res.data.error || "Unexpected response from server.");
      }
    } catch (error) {
      const status = error.response?.status;
      let msg = "Login failed. Please try again.";

      if (status === 400 || status === 401 || status === 429) {
        msg = error.response?.data?.error || "Invalid email or password.";
      } else if (status === 403) {
        msg = "Your account is deactivated. Please contact admin.";
      } else if (status === 500) {
        msg = "Server error. Please try again later.";
      }

      Notification.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Log in to LeadHive</h1>
      <p className="mt-2 text-muted">Use the email and password your admin gave you.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <TextInput
          label="Email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          autoFocus
          {...register("email")}
          error={errors.email?.message}
        />
        <TextInput
          label="Password"
          type="password"
          placeholder="Your password"
          autoComplete="current-password"
          {...register("password")}
          error={errors.password?.message}
        />
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;

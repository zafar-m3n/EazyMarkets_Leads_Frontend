import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import API from "@/services/index";
import TextInput from "@/components/form/TextInput";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import { useLoad } from "@/hooks/useLoad";
import { hasPhone } from "@/utils/phone";

const schema = Yup.object({
  current_password: Yup.string().required("Current password is required"),
  new_password: Yup.string()
    .required("New password is required")
    .min(8, "Minimum 8 characters")
    .notOneOf([Yup.ref("current_password")], "Choose a different password"),
  confirm_new_password: Yup.string()
    .oneOf([Yup.ref("new_password")], "Passwords do not match")
    .required("Please confirm your new password"),
});

const Detail = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-3">
    <dt className="text-muted">{label}</dt>
    <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
  </div>
);

const ProfilePage = () => {
  const { data: profile } = useLoad(API.private.getProfile, "Failed to load your profile");
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_new_password: "",
    },
  });

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      await API.private.updatePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      Notification.success("Password updated");
      reset();
    } catch (err) {
      Notification.error(err?.response?.data?.error || "Failed to update password. Check your current password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My profile" />

      <div className="grid items-start gap-4 lg:grid-cols-[22rem_1fr]">
        <section className="card p-6">
          {!profile ? (
            <div className="space-y-4" role="status" aria-label="Loading">
              <span className="skeleton block size-12 !rounded-full" />
              <span className="skeleton block h-5 w-40" />
              <span className="skeleton block h-24" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <Avatar name={profile.full_name} size="lg" />
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-semibold">{profile.full_name}</h2>
                  <p className="text-muted">{profile.role?.label}</p>
                </div>
              </div>
              <dl className="mt-5 divide-y divide-line border-t border-line">
                <Detail label="Email">{profile.email}</Detail>
                <Detail label="Phone">{hasPhone(profile.phone) ? profile.phone : "–"}</Detail>
                <Detail label="Account">
                  <Badge text={profile.is_active ? "Active" : "Inactive"} color={profile.is_active ? "green" : "red"} />
                </Detail>
              </dl>
            </>
          )}
        </section>

        <Panel title="Change password">
          <form className="max-w-md space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextInput
              label="Current password"
              type="password"
              placeholder="The one you use now"
              autoComplete="current-password"
              error={errors.current_password?.message}
              {...register("current_password")}
            />
            <TextInput
              label="New password"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.new_password?.message}
              {...register("new_password")}
            />
            <TextInput
              label="Confirm new password"
              type="password"
              placeholder="Same password again"
              autoComplete="new-password"
              error={errors.confirm_new_password?.message}
              {...register("confirm_new_password")}
            />
            <p className="text-[13px] text-muted">
              At least 8 characters. A mix of letters, numbers and symbols is safer.
            </p>
            <Button type="submit" loading={saving}>
              Save password
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
};

export default ProfilePage;

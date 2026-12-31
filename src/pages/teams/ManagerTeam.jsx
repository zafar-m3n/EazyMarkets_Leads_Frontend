import React, { useEffect, useMemo, useState } from "react";
import API from "@/services/index";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import IconButton from "@/components/ui/IconButton";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import Spinner from "@/components/ui/Spinner";
import PeopleGrid from "./PeopleGrid";

const ManagerTeam = () => {
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [memberToRemove, setMemberToRemove] = useState(null);

  useEffect(() => {
    API.private
      .getMyTeam()
      .then((res) => {
        if (res?.data?.code === "OK") setTeam(res.data.data || null);
        else Notification.error(res?.data?.error || "Failed to fetch your team");
      })
      .catch((err) => Notification.error(err?.response?.data?.error || "Failed to fetch your team"))
      .finally(() => setLoading(false));
  }, []);

  const members = useMemo(
    () => [...(team?.members || [])].sort((a, b) => (a.full_name || "").localeCompare(b.full_name || "")),
    [team],
  );

  const handleRemove = async () => {
    try {
      const res = await API.private.removeMemberFromMyTeam(memberToRemove.id);
      if (res?.data?.code === "OK") {
        Notification.success("Rep removed from your team");
        setTeam((t) => ({
          ...t,
          members: (t?.members || []).filter((u) => u.id !== memberToRemove.id),
        }));
      } else {
        Notification.error(res?.data?.error || "Failed to remove member");
      }
    } catch (err) {
      Notification.error(err?.response?.data?.error || "Failed to remove member");
    } finally {
      setMemberToRemove(null);
    }
  };

  if (loading) return <Spinner message="Loading your team..." />;

  if (!team) {
    return (
      <EmptyState icon="lucide:users-round" title="You don’t have a team yet">
        An admin can add you to a team as its manager.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={team.name} description="Your team. An admin adds new reps to it." />

      <Panel title="Managers">
        <PeopleGrid people={team.managers} empty="No managers listed." />
      </Panel>

      <Panel title={`Reps (${members.length})`}>
        <PeopleGrid people={members} empty="No reps in your team yet.">
          {(member) => (
            <IconButton
              icon="lucide:user-minus"
              label={`Remove ${member.full_name} from your team`}
              onClick={() => setMemberToRemove(member)}
              className="hover:!bg-danger-soft hover:!text-danger-ink"
            />
          )}
        </PeopleGrid>
      </Panel>

      <ConfirmModal
        isOpen={!!memberToRemove}
        title="Remove rep"
        confirmText="Remove"
        danger
        onCancel={() => setMemberToRemove(null)}
        onConfirm={handleRemove}
      >
        Remove <strong className="text-ink">{memberToRemove?.full_name}</strong> from your team? Their account stays,
        and an admin can add them back.
      </ConfirmModal>
    </div>
  );
};

export default ManagerTeam;

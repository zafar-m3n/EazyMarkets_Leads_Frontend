import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "@/services/index";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import Spinner from "@/components/ui/Spinner";
import PeopleGrid from "./PeopleGrid";
import TeamFormModal from "./components/TeamFormModal";

const ViewTeamPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [memberOptions, setMemberOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  // Delete modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Managers + Sales reps (needed for edit)
  const [managers, setManagers] = useState([]); // [{ value, label }]
  const [salesReps, setSalesReps] = useState([]); // [{ value, label }]

  const fetchTeam = async () => {
    try {
      const res = await API.private.getTeamById(id);
      if (res?.data?.code === "OK") {
        setTeam(res.data.data);
      } else {
        Notification.error(res?.data?.error || "Failed to fetch team");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to fetch team");
    } finally {
      setLoading(false);
    }
  };

  const fetchManagers = async () => {
    try {
      const res = await API.private.getManagers();
      if (res?.data?.code === "OK") {
        setManagers(res.data.data.map((m) => ({ value: m.id, label: m.full_name })));
      } else {
        Notification.error(res?.data?.error || "Failed to fetch managers");
      }
    } catch {
      Notification.error("Failed to fetch managers");
    }
  };

  useEffect(() => {
    const seedOptions = async () => {
      try {
        const res = await API.private.getUnassignedSalesReps();
        if (res?.data?.code === "OK") {
          const unassigned = res.data.data.map((s) => ({
            value: s.id,
            label: s.full_name,
          }));
          setMemberOptions(unassigned);
          setSalesReps(unassigned);
        } else {
          Notification.error(res?.data?.error || "Failed to fetch sales reps");
        }
      } catch {
        Notification.error("Failed to fetch sales reps");
      }
    };
    seedOptions();
    fetchTeam();
    fetchManagers();
  }, [id]);

  // ==========================
  // Edit & Delete
  // ==========================
  const handleEditClick = () => {
    if (!team) return;

    // include current members in options (alias: members)
    const currentMemberOptions = (team.members || []).map((u) => ({ value: u.id, label: u.full_name })) || [];

    // merge with unassigned sales reps (avoid duplicates)
    const mergedMap = new Map();
    [...salesReps, ...currentMemberOptions].forEach((opt) => mergedMap.set(opt.value, opt));
    const mergedOptions = Array.from(mergedMap.values());
    setMemberOptions(mergedOptions);

    setEditingTeam({
      id: team.id,
      name: team.name,
      // managers is an array (alias: managers)
      manager_ids: (team.managers || []).map((m) => m.id),
      // members is an array (alias: members)
      members: (team.members || []).map((u) => u.id),
    });

    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (data) => {
    // data: { name, manager_ids: number[], members: number[] }
    try {
      const res = await API.private.updateTeam(team.id, data);
      if (res?.data?.code === "OK") {
        Notification.success("Team updated");
        setIsEditModalOpen(false);
        setEditingTeam(null);
        fetchTeam();
      } else {
        Notification.error(res?.data?.error || "Failed to update team");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to update team");
    }
  };

  const handleDelete = async () => {
    try {
      const res = await API.private.deleteTeam(team.id);
      if (res?.data?.code === "OK") {
        Notification.success("Team deleted");
        navigate("/admin/teams");
      } else {
        Notification.error(res?.data?.error || "Failed to delete team");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to delete team");
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  if (loading) return <Spinner message="Loading team..." />;

  if (!team) {
    return (
      <EmptyState icon="lucide:users-round" title="Team not found">
        It may have been deleted.{" "}
        <Link to="/admin/teams" className="text-accent-ink underline">
          Back to teams
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/teams"
          className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink"
        >
          <Icon icon="lucide:chevron-left" width={16} />
          Teams
        </Link>
        <PageHeader title={team.name}>
          <Button variant="secondary" icon="lucide:trash-2" onClick={() => setIsDeleteModalOpen(true)}>
            Delete
          </Button>
          <Button icon="lucide:pencil" onClick={handleEditClick}>
            Edit team
          </Button>
        </PageHeader>
      </div>

      <Panel title="Managers">
        <PeopleGrid people={team.managers} empty="This team has no manager." />
      </Panel>

      <Panel title={`Reps (${team.members?.length || 0})`}>
        <PeopleGrid people={team.members} empty="No reps in this team yet." />
      </Panel>

      <TeamFormModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingTeam(null);
        }}
        onSubmit={handleEditSubmit}
        editingTeam={editingTeam}
        managers={managers}
        memberOptions={memberOptions}
        loading={false}
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete team"
        confirmText="Delete"
        danger
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
      >
        This deletes <strong className="text-ink">{team.name}</strong>. Its people stay, but no longer belong to a team.
      </ConfirmModal>
    </div>
  );
};

export default ViewTeamPage;

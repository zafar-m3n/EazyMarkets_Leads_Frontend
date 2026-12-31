import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "@/services/index";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import IconButton from "@/components/ui/IconButton";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Table from "@/components/ui/Table";
import TeamFormModal from "./components/TeamFormModal";

const COLUMNS = [
  { key: "name", label: "Team" },
  { key: "managers", label: "Managers" },
  { key: "members", label: "Reps" },
  { key: "actions", label: "Actions" },
];

const ManageTeams = () => {
  const [teams, setTeams] = useState(null);
  const [managerOptions, setManagerOptions] = useState([]); // [{ value, label }] - unassigned managers (merged during edit)
  const [salesRepOptions, setSalesRepOptions] = useState([]); // [{ value, label }] - unassigned reps (merged during edit)
  const [loading, setLoading] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Team Form Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  const [teamToDelete, setTeamToDelete] = useState(null);

  // ==========================
  // Fetch Functions
  // ==========================
  const fetchTeams = async (currentPage = page) => {
    try {
      const res = await API.private.getTeams(currentPage, limit);
      if (res?.data?.code === "OK") {
        setTeams(res.data.data.teams || []);
        setTotalPages(res.data.data.pages);
        setPage((p) => Math.min(p, res.data.data.pages || 1));
      } else {
        Notification.error(res?.data?.error || "Failed to fetch teams");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to fetch teams");
      setTeams((current) => current ?? []);
    }
  };

  const fetchUnassignedManagers = async () => {
    try {
      const res = await API.private.getUnassignedManagers();
      if (res?.data?.code === "OK") {
        const unassigned = res.data.data.map((u) => ({
          value: u.id,
          label: u.full_name,
        }));
        setManagerOptions(unassigned);
      } else {
        Notification.error(res?.data?.error || "Failed to fetch managers");
      }
    } catch {
      Notification.error("Failed to fetch managers");
    }
  };

  const fetchUnassignedSalesReps = async () => {
    try {
      const res = await API.private.getUnassignedSalesReps();
      if (res?.data?.code === "OK") {
        const unassigned = res.data.data.map((s) => ({
          value: s.id,
          label: s.full_name,
        }));
        setSalesRepOptions(unassigned);
      } else {
        Notification.error(res?.data?.error || "Failed to fetch sales reps");
      }
    } catch {
      Notification.error("Failed to fetch sales reps");
    }
  };

  useEffect(() => {
    fetchTeams(page);
  }, [page]);

  useEffect(() => {
    // On initial mount, seed options with UNASSIGNED only (for "Add Team")
    fetchUnassignedManagers();
    fetchUnassignedSalesReps();
  }, []);

  // ==========================
  // CRUD Handlers
  // ==========================
  const handleSubmit = async (data) => {
    // data from modal: { name, manager_ids: number[], members: number[] }
    setLoading(true);
    try {
      if (editingTeam) {
        const res = await API.private.updateTeam(editingTeam.id, data);
        if (res?.data?.code === "OK") {
          Notification.success("Team updated");
        } else {
          Notification.error(res?.data?.error || "Failed to update team");
          return;
        }
      } else {
        const res = await API.private.createTeam(data);
        if (res?.data?.code === "OK") {
          Notification.success("Team added");
        } else {
          Notification.error(res?.data?.error || "Failed to create team");
          return;
        }
      }
      await fetchTeams();
      // After changes, refresh UNASSIGNED lists
      await fetchUnassignedManagers();
      await fetchUnassignedSalesReps();
      setIsModalOpen(false);
      setEditingTeam(null);
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to save team");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (team) => {
    try {
      const res = await API.private.getTeamById(team.id);
      if (res?.data?.code !== "OK") {
        Notification.error(res?.data?.error || "Failed to fetch team details");
        return;
      }
      const teamData = res.data.data;

      // ===== Merge managers: unassigned + current team managers =====
      const currentManagers = (teamData.managers || []).map((m) => ({
        value: m.id,
        label: m.full_name,
      }));
      const mgrMap = new Map();
      [...managerOptions, ...currentManagers].forEach((opt) => mgrMap.set(opt.value, opt));
      const mergedManagerOptions = Array.from(mgrMap.values());

      // ===== Merge members: unassigned + current team members =====
      const currentMembers = (teamData.members || []).map((u) => ({
        value: u.id,
        label: u.full_name,
      }));
      const memMap = new Map();
      [...salesRepOptions, ...currentMembers].forEach((opt) => memMap.set(opt.value, opt));
      const mergedMemberOptions = Array.from(memMap.values());

      setManagerOptions(mergedManagerOptions);
      setSalesRepOptions(mergedMemberOptions);

      setEditingTeam({
        id: teamData.id,
        name: teamData.name,
        manager_ids: (teamData.managers || []).map((m) => m.id),
        members: (teamData.members || []).map((u) => u.id),
      });

      setIsModalOpen(true);
    } catch {
      Notification.error("Failed to fetch team details");
    }
  };

  const handleDelete = async () => {
    if (!teamToDelete) return;
    try {
      const res = await API.private.deleteTeam(teamToDelete.id);
      if (res?.data?.code === "OK") {
        Notification.success("Team deleted");
        await fetchTeams();
        // Refresh unassigned pools too
        await fetchUnassignedManagers();
        await fetchUnassignedSalesReps();
      } else {
        Notification.error(res?.data?.error || "Failed to delete team");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to delete team");
    } finally {
      setTeamToDelete(null);
    }
  };

  const renderCell = (row, col) => {
    switch (col.key) {
      case "name":
        return (
          <Link to={`/admin/teams/${row.id}`} className="font-semibold hover:text-accent-ink hover:underline">
            {row.name}
          </Link>
        );
      case "managers":
        return (
          <span className="text-muted">{(row.managers || []).map((m) => m.full_name).join(", ") || "No manager"}</span>
        );
      case "members":
        return <span className="tabular-nums">{row.members?.length || 0}</span>;
      case "actions":
        return (
          <div className="flex justify-end gap-1">
            <IconButton icon="lucide:pencil" label={`Edit ${row.name}`} onClick={() => handleEdit(row)} />
            <IconButton
              icon="lucide:trash-2"
              label={`Delete ${row.name}`}
              onClick={() => setTeamToDelete(row)}
              className="hover:!bg-danger-soft hover:!text-danger-ink"
            />
          </div>
        );
      default:
        return row[col.key] || "–";
    }
  };

  const openAdd = () => {
    // A new team can only take people who are not in a team yet.
    Promise.all([fetchUnassignedManagers(), fetchUnassignedSalesReps()]).finally(() => {
      setEditingTeam(null);
      setIsModalOpen(true);
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Teams" description="Each team has managers and the reps they look after.">
        <Button icon="lucide:plus" onClick={openAdd}>
          Add team
        </Button>
      </PageHeader>

      <div className="card">
        <Table
          columns={COLUMNS}
          data={teams || []}
          loading={!teams}
          renderCell={renderCell}
          emptyMessage="No teams yet. Add one to give managers their reps."
        />
        {teams && totalPages > 1 && (
          <Pagination
            className="border-t border-line px-4 py-3 md:px-5"
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <TeamFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTeam(null);
          // Back to the people without a team, so the next "Add team" starts clean
          fetchUnassignedManagers();
          fetchUnassignedSalesReps();
        }}
        onSubmit={handleSubmit}
        editingTeam={editingTeam}
        managers={managerOptions}
        memberOptions={salesRepOptions}
        loading={loading}
      />

      <ConfirmModal
        isOpen={!!teamToDelete}
        title="Delete team"
        confirmText="Delete"
        danger
        onCancel={() => setTeamToDelete(null)}
        onConfirm={handleDelete}
      >
        This deletes <strong className="text-ink">{teamToDelete?.name}</strong>. Its people stay, but no longer belong
        to a team.
      </ConfirmModal>
    </div>
  );
};

export default ManageTeams;

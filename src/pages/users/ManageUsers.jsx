import React, { useEffect, useState } from "react";
import API from "@/services/index";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import IconButton from "@/components/ui/IconButton";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Table from "@/components/ui/Table";
import token from "@/lib/utilities";
import UserFormModal from "./components/UserFormModal";

const COLUMNS = [
  { key: "full_name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "actions", label: "Actions" },
];

const ManageUsers = () => {
  const [users, setUsers] = useState(null);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);

  const myId = token.getUserData()?.id;

  const fetchUsers = async (currentPage = page, currentLimit = limit) => {
    try {
      const res = await API.private.getUsers({
        page: currentPage,
        limit: currentLimit,
      });
      if (res.data.code === "OK") {
        const paging = res.data.data.pagination || { total: 0, totalPages: 1 };
        setUsers(res.data.data.users || []);
        setPagination(paging);
        setPage((p) => Math.min(p, paging.totalPages || 1));
      } else {
        Notification.error(res.data.error || "Failed to fetch users");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to fetch users");
      setUsers((current) => current ?? []);
    }
  };

  useEffect(() => {
    fetchUsers(page, limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit]);

  useEffect(() => {
    API.private
      .getRoles()
      .then((res) =>
        setRoles(
          (res.data.data || []).map((role) => ({
            value: role.id,
            label: role.label,
          })),
        ),
      )
      .catch((err) => Notification.error(err.response?.data?.error || "Failed to fetch roles"));
  }, []);

  const openForm = (user) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const res = editingUser ? await API.private.updateUser(editingUser.id, data) : await API.private.createUser(data);
      if (res.data.code !== "OK") {
        Notification.error(res.data.error || "Failed to save user");
        return;
      }
      Notification.success(editingUser ? "User updated" : "User added");
      await fetchUsers();
      setIsModalOpen(false);
      setEditingUser(null);
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await API.private.deleteUser(userToDelete.id);
      if (res.data.code === "OK") {
        Notification.success("User deleted");
        await fetchUsers();
      } else {
        Notification.error(res.data.error || "Failed to delete user");
      }
    } catch (err) {
      Notification.error(err.response?.data?.error || "Failed to delete user");
    } finally {
      setUserToDelete(null);
    }
  };

  const renderCell = (row, col) => {
    switch (col.key) {
      case "full_name":
        return (
          <div className="flex items-center gap-3 text-left">
            <Avatar name={row.full_name} />
            <div className="min-w-0">
              <p className="truncate font-semibold">
                {row.full_name}
                {row.id === myId && <span className="ml-2 font-normal text-muted">(you)</span>}
              </p>
              <p className="truncate text-[13px] text-muted">{row.email}</p>
            </div>
          </div>
        );
      case "role":
        return <span className="text-muted">{row.Role?.label || "–"}</span>;
      case "actions":
        return (
          <div className="flex justify-end gap-1">
            <IconButton icon="lucide:pencil" label={`Edit ${row.full_name}`} onClick={() => openForm(row)} />
            {row.id !== myId && (
              <IconButton
                icon="lucide:trash-2"
                label={`Delete ${row.full_name}`}
                onClick={() => setUserToDelete(row)}
                className="hover:!bg-danger-soft hover:!text-danger-ink"
              />
            )}
          </div>
        );
      default:
        return row[col.key] || "–";
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Users" description="Everyone who can log in to LeadHive.">
        <Button icon="lucide:plus" onClick={() => openForm(null)}>
          Add user
        </Button>
      </PageHeader>

      <div className="card">
        <Table
          columns={COLUMNS}
          data={users || []}
          loading={!users}
          renderCell={renderCell}
          emptyMessage="No users yet."
        />
        {users && (
          <Pagination
            className="border-t border-line px-4 py-3 md:px-5"
            currentPage={page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={limit}
            pageSizes={[10, 25, 50, 100].map((size) => ({
              value: size,
              label: String(size),
            }))}
            onLimitChange={(value) => {
              setPage(1);
              setLimit(value);
            }}
            onPageChange={setPage}
          />
        )}
      </div>

      <UserFormModal
        key={editingUser?.id ?? "new"}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleSubmit}
        editingUser={editingUser}
        roles={roles}
        loading={loading}
      />

      <ConfirmModal
        isOpen={!!userToDelete}
        title="Delete user"
        confirmText="Delete"
        danger
        onCancel={() => setUserToDelete(null)}
        onConfirm={handleDelete}
      >
        This permanently deletes <strong className="text-ink">{userToDelete?.full_name}</strong>. They can no longer log
        in.
      </ConfirmModal>
    </div>
  );
};

export default ManageUsers;

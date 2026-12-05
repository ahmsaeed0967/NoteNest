"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { User, Role } from "@prisma/client";
import { changeUserRoleAction, deleteUserAction } from "@/lib/actions/admin";
import Button from "./Button";

interface AdminUserRowProps {
  user: Pick<User, "id" | "name" | "email" | "role">;
  isSelf: boolean;
}

export default function AdminUserRow({ user, isSelf }: AdminUserRowProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleRoleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const role = event.target.value as Role;
    startTransition(async () => {
      await changeUserRoleAction(user.id, role);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(`Delete ${user.name} and all of their notes? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteUserAction(user.id);
      router.refresh();
    });
  }

  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-4 py-3">{user.name}</td>
      <td className="px-4 py-3 text-slate-500">{user.email}</td>
      <td className="px-4 py-3">
        <select
          value={user.role}
          onChange={handleRoleChange}
          disabled={isSelf || isPending}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm disabled:opacity-50"
        >
          <option value="USER">USER</option>
          <option value="CURATOR">CURATOR</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </td>
      <td className="px-4 py-3">
        {!isSelf && (
          <Button variant="danger" onClick={handleDelete} disabled={isPending}>
            Delete
          </Button>
        )}
      </td>
    </tr>
  );
}

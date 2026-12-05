import { logoutAction } from "@/lib/actions/auth";

// Server Component wrapping a form whose action is the logoutAction Server Action.
export default function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="cursor-pointer rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-blue-600 hover:text-white"
      >
        Log out
      </button>
    </form>
  );
}

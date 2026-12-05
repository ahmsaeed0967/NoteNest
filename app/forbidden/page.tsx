import type { Metadata } from "next";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "Access denied | NoteNest",
  description: "You do not have permission to view this page.",
};

// Server Component: shown (HTTP 403 in spirit) when a logged-in user without
// the right role tries to open /admin or /curator.
export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-md text-center">
      <EmptyState
        title="403 — Access denied"
        message="You are logged in, but your account does not have permission to view this page."
      />
      <div className="mt-6">
        <Button href="/dashboard">Back to my dashboard</Button>
      </div>
    </div>
  );
}

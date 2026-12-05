"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitForReviewAction } from "@/lib/actions/notes";
import Button from "./Button";

interface SubmitForReviewButtonProps {
  noteId: string;
}

export default function SubmitForReviewButton({ noteId }: SubmitForReviewButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleClick() {
    setError("");
    startTransition(async () => {
      const result = await submitForReviewAction(noteId);
      if (result.error) {
        setError(result.error);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div>
      <Button variant="secondary" onClick={handleClick} disabled={isPending}>
        {isPending ? "Submitting..." : "Submit for public review"}
      </Button>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

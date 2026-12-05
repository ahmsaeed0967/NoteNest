"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleFavoriteAction } from "@/lib/actions/notes";
import Button from "./Button";

interface FavoriteButtonProps {
  noteId: string;
  initialIsFavorite: boolean;
}

export default function FavoriteButton({ noteId, initialIsFavorite }: FavoriteButtonProps) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setIsFavorite(!isFavorite); // optimistic update
    startTransition(async () => {
      const result = await toggleFavoriteAction(noteId);
      if (result.error) {
        setIsFavorite(isFavorite); // roll back on failure
      } else {
        router.refresh();
      }
    });
  }

  return (
    <Button variant={isFavorite ? "primary" : "secondary"} onClick={handleClick} disabled={isPending}>
      {isFavorite ? "★ Favourited" : "☆ Add to favourites"}
    </Button>
  );
}

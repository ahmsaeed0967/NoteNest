
"use client";

import { useState } from "react";
import { Note } from "@/types/note";
import NoteCard from "./NoteCard";
import SearchBar from "./SearchBar";
import TagFilter from "./TagFilter";
import EmptyState from "./EmptyState";
import Button from "./Button";

interface NotesExplorerProps {
  notes: Note[];
  tags: string[];
}

export default function NotesExplorer({
  notes,
  tags,
}: NotesExplorerProps) {

  const [searchText, setSearchText] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const [favouriteIds, setFavouriteIds] =
    useState<number[]>([]);

  const [showFavouritesOnly, setShowFavouritesOnly] =
    useState(false);

  // Add or remove a note from favourites.
  function handleToggleFavourite(id: number) {
    setFavouriteIds((previousIds) => {

      if (previousIds.includes(id)) {
        return previousIds.filter(
          (favouriteId) => favouriteId !== id
        );
      }

      return [...previousIds, id];
    });
  }

  // Reset all search and filtering options.
  function handleClearFilters() {
    setSearchText("");
    setSelectedTag("All");
    setSortOrder("newest");
    setShowFavouritesOnly(false);
  }

  // Ignore unnecessary spaces and letter casing.
  const search = searchText.trim().toLowerCase();

  // Filter notes.
  const filteredNotes = notes.filter((note) => {

    const matchesSearch =
      note.title.toLowerCase().includes(search) ||
      note.content.toLowerCase().includes(search);

    const matchesTag =
      selectedTag === "All" ||
      note.tag === selectedTag;

    const matchesFavourite =
      !showFavouritesOnly ||
      favouriteIds.includes(note.id);

    return (
      matchesSearch &&
      matchesTag &&
      matchesFavourite
    );
  });

  // Sort a copy of the filtered notes.
  const sortedNotes = [...filteredNotes].sort((a, b) => {

    switch (sortOrder) {
      case "oldest":
        return a.date.localeCompare(b.date);

      case "title":
        return a.title.localeCompare(b.title);

      case "title-desc":
        return b.title.localeCompare(a.title);

      default:
        return b.date.localeCompare(a.date);
    }
  });

  // Display the appropriate empty state.
  function renderEmptyState() {

    if (notes.length === 0) {
      return (
        <EmptyState
          title="No notes available"
          message="Create a note to start organizing your ideas."
        />
      );
    }

    if (
      showFavouritesOnly &&
      favouriteIds.length === 0
    ) {
      return (
        <div className="space-y-4">

          <EmptyState
            title="No favourite notes yet"
            message="Click the star icon on any note to add it to your favourites."
          />

          <div className="text-center">
            <Button
              variant="secondary"
              onClick={handleClearFilters}
            >
              Browse all notes
            </Button>
          </div>
        </div>
      );
    }

    if (showFavouritesOnly) {
      return (
        <div className="space-y-4">

          <EmptyState
            title="No matching favourites"
            message="Your favourite notes do not match the current search or selected tag."
          />

          <div className="text-center">
            <Button
              variant="secondary"
              onClick={() => {
                setSearchText("");
                setSelectedTag("All");
                setSortOrder("newest");
              }}
            >
              Reset favourite filters
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">

        <EmptyState
          title="No matching notes"
          message="Try a different search term or select another tag."
        />

        <div className="text-center">
          <Button
            variant="secondary"
            onClick={handleClearFilters}
          >
            Clear all filters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Search and filter controls */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">

        <SearchBar
          value={searchText}
          onChange={setSearchText}
          placeholder="Search notes by title or content..."
        />

        <TagFilter
          tags={tags}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
        />

        <div className="flex flex-wrap items-center gap-3">

          <label
            htmlFor="sort"
            className="text-sm font-medium text-slate-600"
          >
            Sort by
          </label>

          <select
            id="sort"
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title (A–Z)</option>
            <option value="title-desc">Title (Z–A)</option>
          </select>

          {/* Accessible favourites toggle */}
          <button
            type="button"
            aria-pressed={showFavouritesOnly}
            onClick={() =>
              setShowFavouritesOnly((previous) => !previous)
            }
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              showFavouritesOnly
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            ★ {showFavouritesOnly
              ? "Showing favourites"
              : "Favourites only"} ({favouriteIds.length})
          </button>

          <Button
            variant="secondary"
            onClick={handleClearFilters}
          >
            Clear filters
          </Button>
        </div>
      </div>

      {/* Search results counter */}
      <p
        role="status"
        aria-live="polite"
        className="text-sm text-slate-500"
      >
        Showing {sortedNotes.length} of {notes.length} notes
        {showFavouritesOnly && " — Favourites view"}
      </p>

      {/* Notes or empty state */}
      {sortedNotes.length === 0 ? (

        renderEmptyState()

      ) : (

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {sortedNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              href={`/notes/${note.id}`}
              isFavourite={favouriteIds.includes(note.id)}
              onToggleFavourite={handleToggleFavourite}
            />
          ))}

        </div>
      )}
    </div>
  );
}
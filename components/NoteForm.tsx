
"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";
import { Note } from "@/types/note";
import Button from "./Button";

interface NoteFormProps {
  tags: string[];
  submitLabel: string;
  initialNote?: Note;
  onSubmit: (title: string, content: string, tag: string) => void;
  onDirtyChange?: (isDirty: boolean) => void;
}

const MAX_TITLE = 100;
const MAX_CONTENT = 5000;

function validateTitle(value: string): string {
  const cleaned = value.trim();

  if (!cleaned) {
    return "Title is required.";
  }

  if (cleaned.length < 3) {
    return "Title must contain at least 3 characters.";
  }

  if (value.length > MAX_TITLE) {
    return "Title cannot exceed 100 characters.";
  }

  return "";
}

function validateContent(value: string): string {
  const cleaned = value.trim();

  if (!cleaned) {
    return "Content is required.";
  }

  if (cleaned.length < 10) {
    return "Content must contain at least 10 characters.";
  }

  if (value.length > MAX_CONTENT) {
    return "Content cannot exceed 5000 characters.";
  }

  return "";
}

export default function NoteForm({
  tags,
  submitLabel,
  initialNote,
  onSubmit,
  onDirtyChange,
}: NoteFormProps) {

  const formId = useId();

  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [content, setContent] = useState(initialNote?.content ?? "");
  const [tag, setTag] = useState(initialNote?.tag ?? "");

  const [titleError, setTitleError] = useState("");
  const [contentError, setContentError] = useState("");
  const [tagError, setTagError] = useState("");

  // Check whether the original note has been modified.
  function notifyChanges(
    nextTitle: string,
    nextContent: string,
    nextTag: string
  ) {
    const isDirty =
      nextTitle !== (initialNote?.title ?? "") ||
      nextContent !== (initialNote?.content ?? "") ||
      nextTag !== (initialNote?.tag ?? "");

    onDirtyChange?.(isDirty);
  }

  function handleTitleChange(value: string) {
    setTitle(value);

    if (titleError) {
      setTitleError(validateTitle(value));
    }

    notifyChanges(value, content, tag);
  }

  function handleContentChange(value: string) {
    setContent(value);

    if (contentError) {
      setContentError(validateContent(value));
    }

    notifyChanges(title, value, tag);
  }

  function handleTagChange(value: string) {
    setTag(value);

    if (tagError) {
      setTagError(
        tags.includes(value) && value !== "All"
          ? ""
          : "Please select a valid tag."
      );
    }

    notifyChanges(title, content, value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newTitleError = validateTitle(title);
    const newContentError = validateContent(content);

    const newTagError =
      !tag || tag === "All" || !tags.includes(tag)
        ? "Please select a valid tag."
        : "";

    setTitleError(newTitleError);
    setContentError(newContentError);
    setTagError(newTagError);

    // Stop submission if any field is invalid.
    if (newTitleError || newContentError || newTagError) {

      const firstInvalidField = newTitleError
        ? "title"
        : newContentError
          ? "content"
          : "tag";

      document
        .getElementById(`${formId}-${firstInvalidField}`)
        ?.focus();

      return;
    }

    onSubmit(title.trim(), content.trim(), tag);
    onDirtyChange?.(false);

    // Clear the form only when creating a new note.
    if (!initialNote) {
      setTitle("");
      setContent("");
      setTag("");
    }
  }

  const inputStyle =
    "mt-1 w-full rounded-lg border px-4 py-2 text-sm " +
    "outline-none focus:border-blue-500 focus:ring-2 " +
    "focus:ring-blue-100";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >

      {/* Title field */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${formId}-title`}
            className="text-sm font-medium text-slate-700"
          >
            Title
          </label>

          <span
            id={`${formId}-title-count`}
            className={`text-xs ${
              title.length >= MAX_TITLE
                ? "font-medium text-amber-700"
                : "text-slate-500"
            }`}
          >
            {title.length}/{MAX_TITLE}
          </span>
        </div>

        <input
          id={`${formId}-title`}
          type="text"
          value={title}
          maxLength={MAX_TITLE}
          onChange={(event) =>
            handleTitleChange(event.target.value)
          }
          placeholder="e.g. Shopping list"
          required
          aria-invalid={Boolean(titleError)}
          aria-describedby={`${formId}-title-count${
            titleError ? ` ${formId}-title-error` : ""
          }`}
          className={`${inputStyle} ${
            titleError
              ? "border-red-500"
              : "border-slate-300"
          }`}
        />

        {titleError && (
          <p
            id={`${formId}-title-error`}
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {titleError}
          </p>
        )}
      </div>

      {/* Content field */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${formId}-content`}
            className="text-sm font-medium text-slate-700"
          >
            Content
          </label>

          <span
            id={`${formId}-content-count`}
            className={`text-xs ${
              content.length >= MAX_CONTENT
                ? "font-medium text-amber-700"
                : "text-slate-500"
            }`}
          >
            {content.length}/{MAX_CONTENT}
          </span>
        </div>

        <textarea
          id={`${formId}-content`}
          rows={6}
          value={content}
          maxLength={MAX_CONTENT}
          onChange={(event) =>
            handleContentChange(event.target.value)
          }
          placeholder="Write your note here..."
          required
          aria-invalid={Boolean(contentError)}
          aria-describedby={`${formId}-content-count${
            contentError ? ` ${formId}-content-error` : ""
          }`}
          className={`${inputStyle} ${
            contentError
              ? "border-red-500"
              : "border-slate-300"
          }`}
        />

        {contentError && (
          <p
            id={`${formId}-content-error`}
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {contentError}
          </p>
        )}
      </div>

      {/* Tag selection */}
      <div>
        <label
          htmlFor={`${formId}-tag`}
          className="block text-sm font-medium text-slate-700"
        >
          Tag
        </label>

        <select
          id={`${formId}-tag`}
          value={tag}
          onChange={(event) =>
            handleTagChange(event.target.value)
          }
          required
          aria-invalid={Boolean(tagError)}
          aria-describedby={
            tagError ? `${formId}-tag-error` : undefined
          }
          className={`${inputStyle} bg-white ${
            tagError
              ? "border-red-500"
              : "border-slate-300"
          }`}
        >
          <option value="">Select a tag</option>

          {tags
            .filter((item) => item !== "All")
            .map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
        </select>

        {tagError && (
          <p
            id={`${formId}-tag-error`}
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {tagError}
          </p>
        )}
      </div>

      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
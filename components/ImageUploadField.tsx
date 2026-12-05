"use client";

// Bonus feature: real image upload (not just pasting a URL). Uses Cloudinary's
// unsigned upload API directly from the browser — no backend code needed to
// receive the file, and no secret key exposed, because the upload preset is
// configured as "unsigned" in the Cloudinary dashboard (see .env.example).

import { useState } from "react";
import Image from "next/image";

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
}

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export default function ImageUploadField({ value, onChange }: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const isConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET as string);

    setIsUploading(true);
    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      if (!response.ok) {
        throw new Error("Upload failed");
      }
      const data: { secure_url: string } = await response.json();
      onChange(data.secure_url);
    } catch {
      setError("Could not upload the image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  if (!isConfigured) {
    return (
      <p className="text-xs text-slate-400">
        Image upload is not configured yet. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and
        NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env to enable it (see .env.example).
      </p>
    );
  }

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
      />
      {isUploading && <p className="mt-1 text-sm text-slate-500">Uploading...</p>}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      {value && !isUploading && (
        <Image
          src={value}
          alt="Uploaded preview"
          width={200}
          height={120}
          className="mt-2 rounded-lg border border-slate-200 object-cover"
        />
      )}
    </div>
  );
}

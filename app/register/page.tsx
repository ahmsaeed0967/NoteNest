import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Register | NoteNest",
  description: "Create a free NoteNest account to save your notes.",
};

// Server Component: the interactive form itself lives in RegisterForm.
export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold text-slate-900">Create an account</h1>
      <p className="mt-2 mb-6 text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-blue-600 hover:underline">
          Log in
        </Link>
        .
      </p>
      <RegisterForm />
    </div>
  );
}

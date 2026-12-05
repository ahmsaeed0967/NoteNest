import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export const metadata: Metadata = {
  title: "Log in | NoteNest",
  description: "Log in to your NoteNest account.",
};

interface LoginPageProps {
  // Next.js 16: searchParams is a Promise.
  searchParams: Promise<{ callbackUrl?: string }>;
}

// Server Component: reads the callbackUrl from the URL (set by proxy.ts when
// a logged-out user tried to open a protected page) and passes it to the form.
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold text-slate-900">Log in</h1>
      <p className="mt-2 mb-6 text-slate-600">
        New to NoteNest?{" "}
        <Link href="/register" className="font-medium text-blue-600 hover:underline">
          Create an account
        </Link>
        .
      </p>
      <LoginForm callbackUrl={callbackUrl ?? "/dashboard"} />

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <div className="h-px flex-1 bg-slate-200" />
        OR
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton callbackUrl={callbackUrl ?? "/dashboard"} />
    </div>
  );
}

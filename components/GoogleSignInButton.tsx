import { signIn } from "@/auth";

interface GoogleSignInButtonProps {
  callbackUrl: string;
}

// Server Component wrapping a form whose action is an inline Server Action.
// Bonus feature: OAuth login. This button does nothing until AUTH_GOOGLE_ID
// and AUTH_GOOGLE_SECRET are set in .env (see .env.example).
export default function GoogleSignInButton({ callbackUrl }: GoogleSignInButtonProps) {
  async function signInWithGoogle() {
    "use server";
    await signIn("google", { redirectTo: callbackUrl });
  }

  return (
    <form action={signInWithGoogle}>
      <button
        type="submit"
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Continue with Google
      </button>
    </form>
  );
}

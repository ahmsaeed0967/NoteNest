import { handlers } from "@/auth";

// Auth.js wires up all the /api/auth/* endpoints (signin, signout, session,
// callback, etc.) for us from the single config in auth.ts.
export const { GET, POST } = handlers;

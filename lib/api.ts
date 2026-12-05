import { NextResponse } from "next/server";

// A single, consistent JSON error shape for every Route Handler in the app:
// { error: "message" }. Keeping this in one place means every endpoint
// returns errors the same way, which makes the frontend code (and Postman
// tests) simpler.
export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export const Errors = {
  unauthenticated: () => jsonError("You must be logged in.", 401),
  forbidden: () => jsonError("You do not have permission to do this.", 403),
  notFound: (what = "Resource") => jsonError(`${what} not found.`, 404),
  badRequest: (message: string) => jsonError(message, 400),
  serverError: () => jsonError("Something went wrong. Please try again.", 500),
};

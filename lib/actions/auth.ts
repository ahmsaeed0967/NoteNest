"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import { Role } from "@prisma/client";

export type RegisterFormState = {
  errors?: {
    name?: string[];
    email?: string[];
    password?: string[];
  };
  message?: string;
} | undefined;

// Server Action behind the registration form. Never trusts a "role" field
// from the client — every new account is created as a plain USER.
export async function registerAction(
  _prevState: RegisterFormState,
  formData: FormData
): Promise<RegisterFormState> {
  const validatedFields = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, email, password } = validatedFields.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { message: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { name, email, passwordHash, role: Role.USER },
  });

  // Log the new user straight in, then send them to their dashboard.
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  return undefined;
}

export type LoginFormState = { error?: string } | undefined;

// Server Action behind the login form. Auth.js throws a typed AuthError
// instead of returning a value, so we translate it into a friendly message.
export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const email = formData.get("email");
  const password = formData.get("password");
  const callbackUrl = (formData.get("callbackUrl") as string | null) || "/dashboard";

  if (typeof email !== "string" || email.trim() === "" || typeof password !== "string" || password === "") {
    return { error: "Email and password are both required." };
  }

  try {
    await signIn("credentials", { email, password, redirectTo: callbackUrl });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Incorrect email or password." };
    }
    throw error; // Next.js uses thrown redirects internally; let those pass through.
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
  redirect("/");
}

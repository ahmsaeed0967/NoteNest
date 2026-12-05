import Link from "next/link";
import { auth } from "@/auth";
import LogoutButton from "./LogoutButton";

interface NavbarProps {
  appName: string;
}

// The list of links shown to everyone, logged in or not.
const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "About", href: "/about" },
];

// Server Component: it reads the session itself with auth(), so every page
// using the shared layout gets a navbar that already knows who is logged in.
export default async function Navbar({ appName }: NavbarProps) {
  const session = await auth();
  const role = session?.user.role;

  return (
    <header className="border-b-4 border-blue-600 bg-slate-900 shadow-md">
      <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="text-xl font-bold text-white">
          {appName}
        </Link>
        <ul className="flex flex-wrap items-center gap-2">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-blue-600 hover:text-white"
              >
                {link.label}
              </Link>
            </li>
          ))}

          {session ? (
            <>
              <li>
                <Link
                  href="/dashboard"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-blue-600 hover:text-white"
                >
                  Dashboard
                </Link>
              </li>
              {role === "CURATOR" && (
                <li>
                  <Link
                    href="/curator"
                    className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-blue-600 hover:text-white"
                  >
                    Curator
                  </Link>
                </li>
              )}
              {role === "ADMIN" && (
                <li>
                  <Link
                    href="/admin"
                    className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-blue-600 hover:text-white"
                  >
                    Admin
                  </Link>
                </li>
              )}
              <li className="text-sm text-slate-400">{session.user.name}</li>
              <li>
                <LogoutButton />
              </li>
            </>
          ) : (
            <>
              <li>
                <Link
                  href="/login"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-blue-600 hover:text-white"
                >
                  Log in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500"
                >
                  Sign up
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}

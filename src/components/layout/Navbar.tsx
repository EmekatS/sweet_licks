import { Suspense } from "react";
import { NavbarClient } from "./NavbarClient";
import { getCurrentUser } from "@/lib/session";

async function AuthenticatedNavbar() {
  const user = await getCurrentUser();
  return (
    <NavbarClient
      isAuthenticated={Boolean(user)}
      isAdmin={user?.role === "ADMIN"}
    />
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={<NavbarClient isAuthenticated={null} isAdmin={false} />}
    >
      <AuthenticatedNavbar />
    </Suspense>
  );
}

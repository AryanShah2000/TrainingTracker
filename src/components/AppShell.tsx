"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "./Navbar";

const PUBLIC_PATHS = ["/login", "/"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  // Public profile pages are accessible without login
  const isPublicProfile =
    pathname.startsWith("/profile/") && pathname.split("/").length === 3;
  const isPublicPath = PUBLIC_PATHS.includes(pathname) || isPublicProfile;
  const showNav = !loading && user && !PUBLIC_PATHS.includes(pathname);

  return (
    <div className="min-h-screen">
      {showNav && <Navbar />}
      <main className={showNav ? "md:pl-64" : ""}>{children}</main>
    </div>
  );
}

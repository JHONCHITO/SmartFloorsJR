// app/root-layout.client.tsx
"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AuthProvider } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";

const PUBLIC_ROUTES = new Set<string>([
  "/login",
  "/_diag",
  "/register",
  "/forgot-password",
]);

export default function RootLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isPublic = PUBLIC_ROUTES.has(pathname) || pathname.startsWith("/api");

  return (
    <AuthProvider>
      {isPublic ? children : <ProtectedLayout>{children}</ProtectedLayout>}
    </AuthProvider>
  );
}

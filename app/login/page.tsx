"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UtensilsCrossedIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";
import { useAuthState } from "@/features/auth/hooks";

export default function LoginPage() {
  const router = useRouter();
  const { token, initialized } = useAuthState();

  // Already authenticated → go to the dashboard.
  useEffect(() => {
    if (initialized && token) router.replace("/dashboard");
  }, [initialized, token, router]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/40 px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 text-lg font-semibold"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <UtensilsCrossedIcon className="size-5" />
          </span>
          MenuQR
        </Link>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Restaurant owner sign in</CardTitle>
            <CardDescription>
              Manage your menu, tables, and QR codes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="h-64" />}>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>
        <p className="text-center text-sm text-muted-foreground">
          Looking for a menu? Scan the QR code on your table.
        </p>
      </div>
    </div>
  );
}

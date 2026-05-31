"use client";

import Link from "next/link";
import { LogOutIcon, StoreIcon } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { useLogout, useMe } from "@/features/auth/hooks";
import { useRestaurant } from "@/features/restaurant/hooks";
import { ROLE_LABELS } from "@/lib/constants";
import { initials } from "@/lib/utils";

function DetailRow({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value ?? "—"}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { data: user, isLoading } = useMe();
  const { data: restaurant } = useRestaurant();
  const logout = useLogout();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your account details and current session."
      />

      <Card>
        <CardContent>
          {isLoading || !user ? (
            <LoadingSkeleton lines={4} />
          ) : (
            <>
              <div className="flex items-center gap-4">
                <Avatar className="size-14">
                  <AvatarFallback className="text-lg">
                    {initials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-semibold">{user.name}</p>
                  <Badge variant="muted">{ROLE_LABELS[user.role]}</Badge>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="divide-y">
                <DetailRow label="Phone" value={user.phone} />
                <DetailRow label="Role" value={ROLE_LABELS[user.role]} />
                <DetailRow label="Restaurant" value={restaurant?.name} />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Profile changes are managed by an owner from Staff Users. Sessions
            expire after 15 minutes of token validity.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/restaurant">
              <StoreIcon className="size-4" />
              Restaurant settings
            </Link>
          </Button>
          <Button variant="destructive" onClick={logout}>
            <LogOutIcon className="size-4" />
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

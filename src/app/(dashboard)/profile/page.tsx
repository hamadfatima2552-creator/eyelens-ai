import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

export const metadata: Metadata = { title: "Profile – EyeLens AI" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Manage your account details." />
      <Alert className="mb-6">
        <Info className="h-4 w-4" aria-hidden />
        <AlertTitle>Sign-in required</AlertTitle>
        <AlertDescription>
          Profiles become available with secure authentication in Phase 3.{" "}
          <Link href="/login" className={cn(buttonVariants({ variant: "link" }), "h-auto p-0 text-teal-dark")}>Go to login</Link>
        </AlertDescription>
      </Alert>
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-navy">Account details</CardTitle>
          <CardDescription>Use a display name, not patient information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Display name</Label>
            <Input id="p-name" disabled className="h-10" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-email">Email</Label>
            <Input id="p-email" type="email" disabled className="h-10" />
          </div>
          <Button disabled className="h-10">Save changes</Button>
        </CardContent>
      </Card>
    </>
  );
}

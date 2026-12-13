import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";

export const metadata: Metadata = { title: "Settings – EyeLens AI" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Preferences, usage limits and data controls." />
      <Alert className="mb-6">
        <Info className="h-4 w-4" aria-hidden />
        <AlertTitle>Preview</AlertTitle>
        <AlertDescription>Settings are saved per account and will work once authentication and the database are added.</AlertDescription>
      </Alert>
      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Preferences</CardTitle>
            <CardDescription>Appearance and notifications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <label className="flex items-center gap-2 opacity-70"><input type="checkbox" disabled className="h-4 w-4" /> Email me about account activity</label>
            <label className="flex items-center gap-2 opacity-70"><input type="checkbox" disabled className="h-4 w-4" /> Show educational tips on results</label>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Daily prediction limit</CardTitle>
            <CardDescription>Each account will have a fixed number of analyses per day.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-700">Usage will be displayed here once predictions are enabled.</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Privacy &amp; data</CardTitle>
            <CardDescription>
              Read the <Link href="/privacy" className="text-teal-dark underline">privacy policy</Link> and{" "}
              <Link href="/disclaimer" className="text-teal-dark underline">medical disclaimer</Link>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" disabled className="h-9">Delete my account</Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

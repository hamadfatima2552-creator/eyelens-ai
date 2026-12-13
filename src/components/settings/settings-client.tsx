"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, LogOut } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface SettingsState {
  emailNotices: boolean;
  showEducationalTips: boolean;
}

export function SettingsClient() {
  const router = useRouter();
  const [settings, setSettings] = useState<SettingsState>({
    emailNotices: true,
    showEducationalTips: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/profile")
      .then(async (res) => {
        if (!res.ok) throw new Error("Unable to load settings.");
        return res.json() as Promise<{ user: { settings: SettingsState } }>;
      })
      .then((data) => {
        if (active && data.user?.settings) {
          setSettings(data.user.settings);
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Unable to load settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to save settings.");
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <PageHeader title="Settings" description="Preferences, usage limits and session controls." />
      {loading ? (
        <Skeleton className="h-64 max-w-3xl rounded-xl" />
      ) : (
        <div className="grid max-w-3xl gap-6">
          {error && (
            <Alert variant="destructive" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {saved && (
            <Alert>
              <CheckCircle2 className="h-4 w-4 text-teal-dark" aria-hidden />
              <AlertDescription>Settings saved.</AlertDescription>
            </Alert>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-navy">Preferences</CardTitle>
              <CardDescription>Notifications and educational display options.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveSettings} className="space-y-4">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={settings.emailNotices}
                    onChange={(e) => setSettings((s) => ({ ...s, emailNotices: e.target.checked }))}
                    className="h-4 w-4 accent-teal"
                  />
                  Email me about account activity
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={settings.showEducationalTips}
                    onChange={(e) => setSettings((s) => ({ ...s, showEducationalTips: e.target.checked }))}
                    className="h-4 w-4 accent-teal"
                  />
                  Show educational tips on analysis results
                </label>
                <Button type="submit" disabled={saving} className="h-9 bg-teal text-white hover:bg-teal-dark">
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Saving…
                    </>
                  ) : (
                    "Save preferences"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-navy">Daily prediction limit</CardTitle>
              <CardDescription>Each account has a daily allowance once AI inference is enabled (Phase 5–6).</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-700">
              AI predictions are currently disabled until the trained EfficientNetB0 model is integrated.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-navy">Session &amp; privacy</CardTitle>
              <CardDescription>
                Read the{" "}
                <Link href="/privacy" className="text-teal-dark underline">
                  privacy policy
                </Link>{" "}
                and{" "}
                <Link href="/disclaimer" className="text-teal-dark underline">
                  medical disclaimer
                </Link>
                .
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button type="button" variant="outline" onClick={handleLogout} className="h-9">
                <LogOut className="h-4 w-4" aria-hidden /> Log out of this device
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}

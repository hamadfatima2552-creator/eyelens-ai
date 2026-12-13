"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export function ProfileClient() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/profile")
      .then(async (res) => {
        if (!res.ok) throw new Error("Unable to load profile.");
        return res.json() as Promise<{ user: UserProfile }>;
      })
      .then((data) => {
        if (!active) return;
        setProfile(data.user);
        setName(data.user.name);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Unable to load profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error ?? "Failed to update profile.");
      }
      setProfile(data.user);
      setName(data.user.name);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Profile" description="Manage your account details." />
      {loading ? (
        <Skeleton className="h-64 max-w-xl rounded-xl" />
      ) : (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="text-navy">Account details</CardTitle>
            <CardDescription>Use a display name or nickname, not patient information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {saved && (
              <Alert>
                <CheckCircle2 className="h-4 w-4 text-teal-dark" aria-hidden />
                <AlertDescription>Profile updated successfully.</AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="p-name">Display name</Label>
                <Input
                  id="p-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                  disabled={saving}
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-email">Email</Label>
                <Input id="p-email" type="email" value={profile?.email ?? ""} disabled className="h-10" />
              </div>
              {profile && (
                <p className="text-xs text-slate-600">
                  Role: <span className="capitalize">{profile.role}</span> &middot; Member since{" "}
                  {new Date(profile.createdAt).toLocaleDateString()}
                </p>
              )}
              <Button type="submit" disabled={saving} className="h-10 bg-teal text-white hover:bg-teal-dark">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Saving…
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </>
  );
}

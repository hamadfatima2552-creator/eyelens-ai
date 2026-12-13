"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

type Field = { id: string; label: string; type: string; autoComplete: string };

/**
 * Frontend-only form shell. Real authentication (Auth.js + MongoDB) arrives in Phase 3.
 * Nothing typed here is stored or sent anywhere: submit is disabled and default submission is blocked.
 */
export function AuthFormPreview({
  title,
  description,
  fields,
  submitLabel,
  footer,
}: {
  title: string;
  description: string;
  fields: Field[];
  submitLabel: string;
  footer: React.ReactNode;
}) {
  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl text-navy">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" aria-hidden />
          <AlertTitle>Preview only</AlertTitle>
          <AlertDescription>
            Account features are not enabled yet. They will be added in Phase 3 with secure, hashed-password authentication.
          </AlertDescription>
        </Alert>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4" noValidate>
          {fields.map((f) => (
            <div key={f.id} className="space-y-1.5">
              <Label htmlFor={f.id}>{f.label}</Label>
              <Input id={f.id} name={f.id} type={f.type} autoComplete={f.autoComplete} disabled className="h-10" />
            </div>
          ))}
          <Button type="submit" disabled className="h-10 w-full">
            {submitLabel}
          </Button>
        </form>
        <p className="text-center text-sm text-slate-600">
          Just exploring? <Link href="/dashboard" className="font-medium text-teal-dark underline">Open the dashboard preview</Link>
        </p>
      </CardContent>
      <CardFooter className="justify-center text-sm text-slate-600">{footer}</CardFooter>
    </Card>
  );
}

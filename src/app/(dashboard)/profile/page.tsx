import type { Metadata } from "next";
import { ProfileClient } from "@/components/profile/profile-client";

export const metadata: Metadata = { title: "Profile – EyeLens AI" };

export default function ProfilePage() {
  return <ProfileClient />;
}

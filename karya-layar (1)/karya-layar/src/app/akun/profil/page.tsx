import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ProfileForm } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Edit profil" };

export default async function Page() {
  const { user, profile } = await requireUser("/akun/profil");
  return (
    <>
      <h1 className="h1 mb-8">Edit profil</h1>
      <ProfileForm fullName={profile.full_name ?? ""} email={user.email ?? ""} />
    </>
  );
}

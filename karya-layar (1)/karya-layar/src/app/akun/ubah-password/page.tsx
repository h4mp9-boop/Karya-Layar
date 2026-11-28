import type { Metadata } from "next";
import { PasswordForm } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Ubah kata sandi" };

export default function Page() {
  return (
    <>
      <h1 className="h1 mb-8">Ubah kata sandi</h1>
      <PasswordForm />
    </>
  );
}

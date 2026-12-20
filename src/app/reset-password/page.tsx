import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: { token?: string; email?: string };
}) {
  return (
    <AuthShell>
      <ResetPasswordForm
        email={searchParams?.email ?? ""}
        token={searchParams?.token ?? ""}
      />
    </AuthShell>
  );
}

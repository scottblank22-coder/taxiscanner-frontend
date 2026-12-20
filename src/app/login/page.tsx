import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function LoginPage({
  searchParams,
}: {
  searchParams?: { reset?: string };
}) {
  return (
    <AuthShell>
      <AuthForm mode="login" passwordReset={searchParams?.reset === "1"} />
    </AuthShell>
  );
}

import { AuthForm } from "@/components/auth-form";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const params = await searchParams;
  return <AuthForm mode="register" deleted={params.deleted === "1"} />;
}

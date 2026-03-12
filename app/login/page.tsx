import { Login } from "@/app/components/Login";

interface LoginPageProps {
  searchParams?: Promise<{
    role?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialRole =
    resolvedSearchParams?.role === "patient" ? "patient" : "dermatologist";

  return <Login initialRole={initialRole} />;
}

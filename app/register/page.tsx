import { DermatologistRegister } from "@/app/components/DermatologistRegister";
import { PatientRegister } from "@/app/components/PatientRegister";

interface RegisterPageProps {
  searchParams?: Promise<{
    role?: string;
  }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const resolvedSearchParams = await searchParams;

  if (resolvedSearchParams?.role === "patient") {
    return <PatientRegister />;
  }

  return <DermatologistRegister />;
}

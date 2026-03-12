'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, HeartPulse, ShieldCheck, UserPlus } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { registerPatient } from "../lib/api";

export function PatientRegister() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (!name.trim() || !normalizedEmail || !password || !confirmPassword) {
        throw new Error("Please complete all required fields.");
      }

      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters long.");
      }

      if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
      }

      await registerPatient({
        name: name.trim(),
        email: normalizedEmail,
        password,
      });

      router.push("/patient");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Registration failed.",
      );
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 text-white shadow-lg dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white/20 p-2 backdrop-blur-sm">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Patient Registration</h1>
              <p className="text-sm text-cyan-100">
                Create an account to save and revisit prescriptions.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden items-center rounded-lg border border-white/30 bg-white/10 p-1 sm:flex">
              <Link href="/register">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 hover:text-white"
                >
                  Dermatologist
                </Button>
              </Link>
              <Link href="/register?role=patient">
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-white text-slate-900 hover:bg-white"
                >
                  Patient
                </Button>
              </Link>
            </div>
            <Link href="/">
              <Button
                variant="secondary"
                className="border-white/30 bg-white/20 text-white hover:bg-white/30"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <Card className="border-2 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
            <CardTitle className="text-2xl">Create Your Patient Account</CardTitle>
            <CardDescription className="text-base">
              Register once, then keep a running history of prescriptions you have saved or utilised.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="patient-name">Full Name</Label>
                <Input
                  id="patient-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="border-2"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="patient-email">Email</Label>
                <Input
                  id="patient-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="border-2"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="patient-password">Password</Label>
                  <Input
                    id="patient-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Create a password"
                    required
                    className="border-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="patient-confirm-password">Confirm Password</Label>
                  <Input
                    id="patient-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter your password"
                    required
                    className="border-2"
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="border-2">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-sm text-muted-foreground">
                  Already registered?{" "}
                  <Link href="/login?role=patient" className="font-semibold text-primary hover:underline">
                    Sign in here
                  </Link>
                </p>
                <Button type="submit" disabled={isLoading} className="min-w-[220px]">
                  <UserPlus className="mr-2 h-4 w-4" />
                  {isLoading ? "Creating Account..." : "Create Patient Account"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-cyan-50 via-teal-50 to-blue-50 dark:from-cyan-950 dark:via-teal-950 dark:to-blue-950">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <ShieldCheck className="h-5 w-5 text-primary" />
                What You Get
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div className="rounded-lg bg-background/70 p-4">
                Save prescriptions directly from treatment pages.
              </div>
              <div className="rounded-lg bg-background/70 p-4">
                Track which prescriptions you have already utilised.
              </div>
              <div className="rounded-lg bg-background/70 p-4">
                Reopen your dermatologist's treatment documents from one dashboard.
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, ArrowLeft, Stethoscope, UserRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { ThemeToggle } from "./ThemeToggle";
import { login } from "../lib/api";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";

interface LoginProps {
  initialRole?: "dermatologist" | "patient";
}

export function Login({ initialRole = "dermatologist" }: LoginProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"dermatologist" | "patient">(initialRole);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await login({ email, password, role });

      if (user && user.role === role) {
        router.push(user.role === "patient" ? "/patient" : "/admin");
      } else {
        setError(`Invalid ${role} email or password. Please try again.`);
      }
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : `Invalid ${role} email or password. Please try again.`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Patient View
          </Link>
          <ThemeToggle />
        </div>

        <Card className="border-2 shadow-2xl overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-500"></div>
          <CardHeader className="space-y-4 pt-8">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full blur-2xl opacity-20"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-cyan-600 to-blue-700 rounded-full flex items-center justify-center mx-auto shadow-lg">
              {role === "patient" ? (
                <UserRound className="w-10 h-10 text-white" />
              ) : (
                <Stethoscope className="w-10 h-10 text-white" />
              )}
            </div>
          </div>
            <CardTitle className="text-3xl text-center font-bold">
              {role === "patient" ? "Patient Login" : "Dermatologist Login"}
            </CardTitle>
            <CardDescription className="text-center text-base">
              {role === "patient"
                ? "Sign in to review prescriptions you have saved or utilised"
                : "Sign in to access your admin dashboard"}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <Tabs
              value={role}
              onValueChange={(value) => {
                setRole(value as "dermatologist" | "patient");
                setError("");
              }}
              className="mb-5"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="dermatologist">Dermatologist</TabsTrigger>
                <TabsTrigger value="patient">Patient</TabsTrigger>
              </TabsList>
            </Tabs>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-base">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={role === "patient" ? "Enter your email address" : "Enter your professional email"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-12 border-2"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-base">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="h-12 border-2"
                />
              </div>

              {error && (
                <Alert variant="destructive" className="border-2">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full h-12 text-base bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700" 
                disabled={isLoading}
              >
                {isLoading ? (
                  "Signing in..."
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign In
                  </>
                )}
              </Button>

              <div className="mt-4 text-center">
                {role === "dermatologist" ? (
                  <p className="text-sm text-muted-foreground">
                    New dermatologist?{" "}
                    <Link href="/register" className="text-primary font-semibold hover:underline">
                      Register here
                    </Link>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Need an account?{" "}
                    <Link href="/register?role=patient" className="text-primary font-semibold hover:underline">
                      Register as a patient
                    </Link>
                  </p>
                )}
              </div>
            </form>

            <div className="mt-6 pt-6 border-t-2">
              <div className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950 border-2 border-primary/20 rounded-xl p-5">
                <div className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  {role === "patient" ? "Patient Access" : "Dermatologist Access"}
                </div>
                <p className="rounded-lg bg-background/50 p-3 text-sm text-muted-foreground">
                  Use your registered {role === "patient" ? "patient" : "dermatologist"} account credentials to continue.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

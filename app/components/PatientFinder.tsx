'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  FileText,
  ExternalLink,
  Stethoscope,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  ShoppingBasket,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import { ThemeToggle } from "./ThemeToggle";
import { PatientPrescriptionActions } from "./PatientPrescriptionActions";
import { PatientBasketButton } from "./PatientBasketButton";
import { getCatalogTreatments, getCurrentUser, logout } from "../lib/api";
import type { AuthUser, CatalogTreatment } from "../lib/types";

export function PatientFinder() {
  const [condition, setCondition] = useState<string>("all");
  const [skinType, setSkinType] = useState<string>("all");
  const [severity, setSeverity] = useState<string>("all");
  const [results, setResults] = useState<CatalogTreatment[]>([]);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      try {
        const user = await getCurrentUser();

        if (isMounted) {
          setCurrentUser(user);
        }
      } catch {
        if (isMounted) {
          setCurrentUser(null);
        }
      }
    };

    void loadSession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadTreatments = async () => {
      try {
        const treatments = await getCatalogTreatments({
          condition,
          skinType,
          severity,
        });

        if (isMounted) {
          setResults(treatments);
        }
      } catch {
        if (isMounted) {
          setResults([]);
        }
      }
    };

    void loadTreatments();

    return () => {
      isMounted = false;
    };
  }, [condition, severity, skinType]);

  const handleLogout = async () => {
    await logout();
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900 text-white border-b shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <h1 className="text-4xl font-bold">SafeChoice</h1>
              </div>
              <p className="mt-2 text-lg text-cyan-100">
                Find personalized treatment plans and products tailored to your skin
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              {currentUser?.role === "patient" ? (
                <>
                  <Link href="/patient">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      My Prescriptions
                    </Button>
                  </Link>
                  <Link href="/patient?tab=basket">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <ShoppingBasket className="w-4 h-4 mr-2" />
                      Basket
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    onClick={() => void handleLogout()}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : currentUser?.role === "dermatologist" ? (
                <>
                  <Link href="/admin">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    onClick={() => void handleLogout()}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/register?role=patient">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Register
                    </Button>
                  </Link>
                  <Link href="/login?role=patient">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <LogIn className="w-4 h-4 mr-2" />
                      Login
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="mb-8 border-2 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <div className="p-2 bg-primary rounded-lg">
                <Search className="w-5 h-5 text-primary-foreground" />
              </div>
              Filter Treatments
            </CardTitle>
            <CardDescription className="text-base">
              Select your skin concerns to find the right treatment plan
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Condition
                </label>
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger className="border-2">
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Conditions</SelectItem>
                    <SelectItem value="acne">Acne</SelectItem>
                    <SelectItem value="eczema">Eczema</SelectItem>
                    <SelectItem value="psoriasis">Psoriasis</SelectItem>
                    <SelectItem value="rosacea">Rosacea</SelectItem>
                    <SelectItem value="aging">Aging / Anti-aging</SelectItem>
                    <SelectItem value="hyperpigmentation">Hyperpigmentation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Skin Type
                </label>
                <Select value={skinType} onValueChange={setSkinType}>
                  <SelectTrigger className="border-2">
                    <SelectValue placeholder="Select skin type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Skin Types</SelectItem>
                    <SelectItem value="oily">Oily</SelectItem>
                    <SelectItem value="dry">Dry</SelectItem>
                    <SelectItem value="combination">Combination</SelectItem>
                    <SelectItem value="sensitive">Sensitive</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Severity
                </label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger className="border-2">
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="mild">Mild</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="severe">Severe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mb-6 flex items-center gap-3">
          <div className="h-1 w-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"></div>
          <h2 className="text-3xl font-bold text-foreground">
            {results.length} Treatment{results.length !== 1 ? "s" : ""} Found
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {results.map((treatment) => (
            <Card
              key={treatment.id}
              className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-primary"
            >
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">{treatment.title}</CardTitle>
                    <CardDescription className="text-base">
                      {treatment.description}
                    </CardDescription>
                  </div>
                  <div className="p-3 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900 dark:to-blue-900 rounded-lg">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div className="flex gap-2 mt-4 flex-wrap">
                  <Badge className="bg-primary">{treatment.condition}</Badge>
                  <Badge variant="outline" className="border-secondary text-secondary">
                    {treatment.skinType}
                  </Badge>
                  <Badge variant="outline">{treatment.severity}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Link href={`/dr/${treatment.dermatologist.id}`} className="block mb-4 pb-4 border-b">
                  <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950 rounded-lg hover:shadow-md transition-shadow">
                    <p className="text-sm text-muted-foreground mb-1">Provided by:</p>
                    <p className="font-semibold text-lg text-foreground">
                      {treatment.dermatologist.name}
                    </p>
                    <p className="text-sm text-primary">{treatment.dermatologist.specialty}</p>
                    <p className="text-xs text-muted-foreground mt-2 hover:text-primary transition-colors">
                      Click to view {treatment.dermatologist.name.split(" ")[1]}'s profile →
                    </p>
                  </div>
                </Link>

                <div className="mb-4">
                  <Button
                    variant="default"
                    className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                    asChild
                  >
                    <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                      <FileText className="w-4 h-4 mr-2" />
                      View Treatment PDF ({treatment.pdfName})
                    </a>
                  </Button>
                </div>

                <div className="mb-4">
                  <PatientPrescriptionActions
                    treatmentId={treatment.id}
                    currentUser={currentUser}
                    initialRecord={treatment.prescription}
                  />
                </div>

                {treatment.products.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm text-foreground mb-3">
                      Recommended Products:
                    </h4>
                    <div className="space-y-2">
                      {treatment.products.map((product) => (
                        <div
                          key={product.id}
                          className="flex flex-col gap-3 p-3 bg-muted rounded-lg hover:bg-accent transition-colors group sm:flex-row sm:items-start sm:justify-between"
                        >
                          <div className="flex-1">
                            <p className="font-medium text-sm text-foreground">{product.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {product.description}
                            </p>
                          </div>
                          <div className="flex flex-shrink-0 items-center gap-2 sm:ml-3">
                            <PatientBasketButton
                              currentUser={currentUser}
                              productId={product.id}
                              productType="treatment"
                              className="h-8 border-2 px-3 text-xs"
                            />
                            <a
                              href={product.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-secondary transition-colors"
                              title="View product"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {results.length === 0 && (
          <Card className="p-16 border-dashed border-2">
            <div className="text-center">
              <div className="inline-block p-6 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900 dark:to-blue-900 rounded-full mb-6">
                <Search className="w-16 h-16 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">No treatments found</h3>
              <p className="text-lg text-muted-foreground">
                Try adjusting your filters to see more results
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

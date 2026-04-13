'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  ExternalLink,
  Mail,
  Award,
  Clock,
  ArrowLeft,
  ShoppingBag,
  ShoppingBasket,
  Stethoscope,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { ThemeToggle } from "./ThemeToggle";
import { PatientPrescriptionActions } from "./PatientPrescriptionActions";
import { PatientBasketButton } from "./PatientBasketButton";
import { getCurrentUser, getDermatologistLanding } from "../lib/api";
import type { AuthUser, DermatologistLandingData } from "../lib/types";

export function DermatologistLanding() {
  const params = useParams();
  const dermatologistId = params?.dermatologistId as string;
  const [landing, setLanding] = useState<DermatologistLandingData | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!dermatologistId) {
      return;
    }

    let isMounted = true;

    const loadData = async () => {
      try {
        const [landingData, user] = await Promise.all([
          getDermatologistLanding(dermatologistId),
          getCurrentUser().catch(() => null),
        ]);

        if (!isMounted) {
          return;
        }

        setLanding(landingData);
        setCurrentUser(user);
      } catch {
        if (isMounted) {
          setLanding(null);
          setCurrentUser(null);
        }
      }
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [dermatologistId]);

  if (!landing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Dermatologist Not Found</CardTitle>
            <CardDescription>The requested dermatologist profile could not be found.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go to Treatment Finder
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { dermatologist, treatments } = landing;

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-gradient-to-br from-cyan-600 via-teal-600 to-blue-700 dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="inline-flex items-center text-cyan-100 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Treatment Finder
            </Link>
            <div className="flex items-center gap-3">
              {currentUser?.role === "patient" && (
                <Link href="/patient?tab=basket">
                  <Button
                    variant="secondary"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                  >
                    <ShoppingBasket className="w-4 h-4 mr-2" />
                    Basket
                  </Button>
                </Link>
              )}
              <ThemeToggle />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pb-12">
            <div className="md:col-span-1 flex justify-center md:justify-start">
              <div className="relative w-full max-w-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl blur-xl opacity-50"></div>
                <img
                  src={dermatologist.photoUrl}
                  alt={dermatologist.name}
                  className="relative w-full aspect-square object-cover rounded-2xl border-4 border-white/20 shadow-2xl"
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <Stethoscope className="w-8 h-8 text-cyan-200" />
                  <Badge className="bg-white/20 text-white border-white/30">
                    {dermatologist.specialty}
                  </Badge>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
                  {dermatologist.name}
                </h1>
                <p className="text-lg sm:text-xl text-cyan-100 leading-relaxed">
                  {dermatologist.bio}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-cyan-400/20 rounded-lg">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-cyan-200">Experience</p>
                        <p className="text-2xl font-bold">{dermatologist.yearsExperience}+ Years</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-400/20 rounded-lg">
                        <Award className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-cyan-200">Credentials</p>
                        <p className="text-lg font-semibold">
                          {dermatologist.credentials.length} Certifications
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <ul className="space-y-2">
                  {dermatologist.credentials.map((credential, index) => (
                    <li key={index} className="flex items-start gap-2 text-cyan-50">
                      <Award className="w-4 h-4 mt-1 flex-shrink-0 text-cyan-300" />
                      <span>{credential}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center gap-3 text-cyan-100">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <a
                  href={`mailto:${dermatologist.email}`}
                  className="hover:text-white transition-colors underline break-all"
                >
                  {dermatologist.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {dermatologist.endorsedProducts.length > 0 && (
          <section className="mb-16">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <ShoppingBag className="w-8 h-8 text-primary" />
                <h2 className="text-4xl font-bold text-foreground">My Signature Products</h2>
              </div>
              <p className="text-lg text-muted-foreground">
                Products I&apos;ve personally developed and endorsed for optimal skin health
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dermatologist.endorsedProducts.map((product) => (
                <Card
                  key={product.id}
                  className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary overflow-hidden"
                >
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground">
                      {product.category}
                    </Badge>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-xl">{product.name}</CardTitle>
                    <CardDescription className="line-clamp-3">
                      {product.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <PatientBasketButton
                        currentUser={currentUser}
                        productId={product.id}
                        productType="endorsed"
                        className="w-full border-2"
                      />
                      <Button
                        asChild
                        className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                      >
                        <a href={product.link} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Product
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        <Separator className="my-12" />

        <section>
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <FileText className="w-8 h-8 text-secondary" />
              <h2 className="text-4xl font-bold text-foreground">Treatment Plans & Resources</h2>
            </div>
            <p className="text-lg text-muted-foreground">
              Evidence-based treatment guides and personalized product recommendations
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {treatments.map((treatment) => (
              <Card
                key={treatment.id}
                className="hover:shadow-lg transition-all duration-300 border-2 hover:border-secondary"
              >
                <CardHeader>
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
                    <Badge variant="default" className="bg-primary">
                      {treatment.condition}
                    </Badge>
                    <Badge variant="outline" className="border-secondary text-secondary">
                      {treatment.skinType}
                    </Badge>
                    <Badge variant="outline" className="border-muted-foreground">
                      {treatment.severity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <Button
                      variant="default"
                      className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                      asChild
                    >
                      <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                        <FileText className="w-4 h-4 mr-2" />
                        Download Treatment Guide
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
                    <>
                      <Separator className="my-4" />
                      <div>
                        <h4 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-primary" />
                          Recommended Products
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
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {treatments.length === 0 && (
            <Card className="p-12 border-dashed border-2">
              <div className="text-center">
                <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  No treatments available yet
                </h3>
                <p className="text-muted-foreground">
                  {dermatologist.name} hasn&apos;t uploaded any treatment plans yet. Check back soon!
                </p>
              </div>
            </Card>
          )}
        </section>

        <div className="mt-16">
          <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950 border-2 border-primary/20 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
            <CardContent className="pt-8 relative">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="p-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg flex-shrink-0">
                  <Mail className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Need Personalized Advice?
                  </h3>
                  <p className="text-muted-foreground text-lg mb-4">
                    These resources are for general guidance. For a personalized treatment plan
                    tailored to your specific needs, schedule a consultation with me.
                  </p>
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white"
                    asChild
                  >
                    <a href={`mailto:${dermatologist.email}`}>
                      <Mail className="w-4 h-4 mr-2" />
                      Contact {dermatologist.name}
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  FileText,
  ExternalLink,
  Stethoscope,
  LogIn,
  UserPlus,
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
import {
  filterTreatments,
  getProductsByTreatment,
  getDermatologistById,
  Treatment,
  Product,
} from "../lib/storage";

export function PatientFinder() {
  const [condition, setCondition] = useState<string>("all");
  const [skinType, setSkinType] = useState<string>("all");
  const [severity, setSeverity] = useState<string>("all");
  const [results, setResults] = useState<Treatment[]>([]);
  const [productMap, setProductMap] = useState<
    Map<string, Product[]>
  >(new Map());

  useEffect(() => {
    performSearch();
  }, [condition, skinType, severity]);

  const performSearch = () => {
    const filtered = filterTreatments({
      condition: condition,
      skinType: skinType,
      severity: severity,
    });
    setResults(filtered);

    // Load products for each treatment
    const map = new Map<string, Product[]>();
    filtered.forEach((treatment) => {
      map.set(
        treatment.id,
        getProductsByTreatment(treatment.id),
      );
    });
    setProductMap(map);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900 text-white border-b shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <h1 className="text-4xl font-bold">
                  Dermatology Treatment Finder
                </h1>
              </div>
              <p className="mt-2 text-lg text-cyan-100">
                Find personalized treatment plans and products
                tailored to your skin
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/register">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Register
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Search Filters */}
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
              Select your skin concerns to find the right
              treatment plan
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Condition
                </label>
                <Select
                  value={condition}
                  onValueChange={setCondition}
                >
                  <SelectTrigger className="border-2">
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      All Conditions
                    </SelectItem>
                    <SelectItem value="acne">Acne</SelectItem>
                    <SelectItem value="eczema">
                      Eczema
                    </SelectItem>
                    <SelectItem value="psoriasis">
                      Psoriasis
                    </SelectItem>
                    <SelectItem value="rosacea">
                      Rosacea
                    </SelectItem>
                    <SelectItem value="aging">
                      Aging / Anti-aging
                    </SelectItem>
                    <SelectItem value="hyperpigmentation">
                      Hyperpigmentation
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Skin Type
                </label>
                <Select
                  value={skinType}
                  onValueChange={setSkinType}
                >
                  <SelectTrigger className="border-2">
                    <SelectValue placeholder="Select skin type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      All Skin Types
                    </SelectItem>
                    <SelectItem value="oily">Oily</SelectItem>
                    <SelectItem value="dry">Dry</SelectItem>
                    <SelectItem value="combination">
                      Combination
                    </SelectItem>
                    <SelectItem value="sensitive">
                      Sensitive
                    </SelectItem>
                    <SelectItem value="normal">
                      Normal
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Severity
                </label>
                <Select
                  value={severity}
                  onValueChange={setSeverity}
                >
                  <SelectTrigger className="border-2">
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      All Severities
                    </SelectItem>
                    <SelectItem value="mild">Mild</SelectItem>
                    <SelectItem value="moderate">
                      Moderate
                    </SelectItem>
                    <SelectItem value="severe">
                      Severe
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-6 flex items-center gap-3">
          <div className="h-1 w-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"></div>
          <h2 className="text-3xl font-bold text-foreground">
            {results.length} Treatment
            {results.length !== 1 ? "s" : ""} Found
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {results.map((treatment) => {
            const dermatologist = getDermatologistById(
              treatment.dermatologistId,
            );
            const products = productMap.get(treatment.id) || [];

            return (
              <Card
                key={treatment.id}
                className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-primary"
              >
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-2xl mb-2">
                        {treatment.title}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {treatment.description}
                      </CardDescription>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900 dark:to-blue-900 rounded-lg">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 flex-wrap">
                    <Badge className="bg-primary">
                      {treatment.condition}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-secondary text-secondary"
                    >
                      {treatment.skinType}
                    </Badge>
                    <Badge variant="outline">
                      {treatment.severity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {dermatologist && (
                    <Link
                      href={`/dr/${dermatologist.id}`}
                      className="block mb-4 pb-4 border-b"
                    >
                      <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950 rounded-lg hover:shadow-md transition-shadow">
                        <p className="text-sm text-muted-foreground mb-1">
                          Provided by:
                        </p>
                        <p className="font-semibold text-lg text-foreground">
                          {dermatologist.name}
                        </p>
                        <p className="text-sm text-primary">
                          {dermatologist.specialty}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2 hover:text-primary transition-colors">
                          Click to view{" "}
                          {dermatologist.name.split(" ")[1]}'s
                          profile →
                        </p>
                      </div>
                    </Link>
                  )}

                  <div className="mb-4">
                    <Button
                      variant="default"
                      className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                      asChild
                    >
                      <a
                        href={treatment.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        View Treatment PDF ({treatment.pdfName})
                      </a>
                    </Button>
                  </div>

                  {products.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm text-foreground mb-3">
                        Recommended Products:
                      </h4>
                      <div className="space-y-2">
                        {products.map((product) => (
                          <div
                            key={product.id}
                            className="flex items-start justify-between p-3 bg-muted rounded-lg hover:bg-accent transition-colors group"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-sm text-foreground">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {product.description}
                              </p>
                            </div>
                            <a
                              href={product.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-3 text-primary hover:text-secondary flex-shrink-0 transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {results.length === 0 && (
          <Card className="p-16 border-dashed border-2">
            <div className="text-center">
              <div className="inline-block p-6 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900 dark:to-blue-900 rounded-full mb-6">
                <Search className="w-16 h-16 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">
                No treatments found
              </h3>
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

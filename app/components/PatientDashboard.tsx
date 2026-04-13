'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  Home,
  LogOut,
  Package,
  ShoppingBasket,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ThemeToggle } from "./ThemeToggle";
import {
  getPatientPrescriptionHistory,
  logout,
  removePatientBasketItem,
} from "../lib/api";
import type { BasketItem, PatientPrescriptionHistoryItem } from "../lib/types";

export function PatientDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [patientName, setPatientName] = useState("");
  const [history, setHistory] = useState<PatientPrescriptionHistoryItem[]>([]);
  const [basketItems, setBasketItems] = useState<BasketItem[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        const response = await getPatientPrescriptionHistory();

        if (!isMounted) {
          return;
        }

        setPatientName(response.currentUser.name);
        setHistory(response.items);
        setBasketItems(response.basketItems);
        setIsLoading(false);
      } catch {
        if (isMounted) {
          router.push("/login?role=patient");
        }
      }
    };

    void loadHistory();

    return () => {
      isMounted = false;
    };
  }, [router]);

  useEffect(() => {
    if (window.location.search.includes("tab=basket")) {
      setActiveTab("basket");
    }
  }, []);

  const savedCount = useMemo(
    () => history.filter((item) => item.record.status === "saved").length,
    [history],
  );
  const utilizedCount = useMemo(
    () => history.filter((item) => item.record.status === "utilized").length,
    [history],
  );

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleRemoveBasketItem = async (item: BasketItem) => {
    try {
      await removePatientBasketItem({
        productId: item.productId,
        productType: item.productType,
      });
      setBasketItems((current) => current.filter((candidate) => candidate.id !== item.id));
      toast.success("Product removed from your basket.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to remove product.");
    }
  };

  const renderBasket = () => {
    if (basketItems.length === 0) {
      return (
        <Card className="border-2 border-dashed p-12">
          <div className="text-center">
            <ShoppingBasket className="mx-auto mb-4 h-14 w-14 text-muted-foreground" />
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              Your basket is empty
            </h3>
            <p className="mb-6 text-muted-foreground">
              Add products from treatment plans or dermatologist profiles.
            </p>
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Browse Products
              </Link>
            </Button>
          </div>
        </Card>
      );
    }

    return (
      <div className="grid gap-6 lg:grid-cols-2">
        {basketItems.map((item) => (
          <Card key={item.id} className="border-2 shadow-sm transition-all duration-300 hover:shadow-xl">
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">{item.name}</CardTitle>
                  <CardDescription className="mt-2 text-base">
                    {item.description}
                  </CardDescription>
                </div>
                <Badge variant="outline">
                  {item.productType === "endorsed" ? "Signature" : "Treatment"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div className="rounded-lg border-2 bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Recommended by</p>
                <p className="text-lg font-semibold">{item.dermatologistName}</p>
                {item.treatmentTitle && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    From {item.treatmentTitle}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                >
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Buy Product
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-2"
                  onClick={() => void handleRemoveBasketItem(item)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove
                </Button>
                {item.dermatologistId && (
                  <Button variant="outline" className="border-2" asChild>
                    <Link href={`/dr/${item.dermatologistId}`}>
                      <UserRound className="mr-2 h-4 w-4" />
                      View Dermatologist
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const renderCards = (records: PatientPrescriptionHistoryItem[]) => {
    if (records.length === 0) {
      return (
        <Card className="border-2 border-dashed p-12">
          <div className="text-center">
            <FileText className="mx-auto mb-4 h-14 w-14 text-muted-foreground" />
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              No prescriptions in this view
            </h3>
            <p className="mb-6 text-muted-foreground">
              Save a treatment or mark one as utilised from the patient treatment pages.
            </p>
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Browse Treatments
              </Link>
            </Button>
          </div>
        </Card>
      );
    }

    return (
      <div className="grid gap-6 lg:grid-cols-2">
        {records.map(({ record, treatment, products, dermatologistName }) => (
          <Card
            key={record.id}
            className="border-2 shadow-sm transition-all duration-300 hover:shadow-xl"
          >
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">
                    {treatment?.title || "Prescription unavailable"}
                  </CardTitle>
                  <CardDescription className="mt-2 text-base">
                    {treatment?.description ||
                      "This treatment is no longer available in the catalogue."}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="capitalize">
                  {record.status}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2 pt-3">
                {treatment && (
                  <>
                    <Badge>{treatment.condition}</Badge>
                    <Badge variant="outline">{treatment.skinType}</Badge>
                    <Badge variant="outline">{treatment.severity}</Badge>
                  </>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div className="rounded-lg border-2 bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Provided by</p>
                <p className="text-lg font-semibold">{dermatologistName}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span>Saved {new Date(record.savedAt).toLocaleString()}</span>
                  {record.utilizedAt && (
                    <span>Utilised {new Date(record.utilizedAt).toLocaleString()}</span>
                  )}
                </div>
              </div>

              {products.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Package className="h-4 w-4 text-primary" />
                    Recommended Products ({products.length})
                  </div>
                  <div className="space-y-2">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="rounded-lg border bg-background p-3 text-sm"
                      >
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="mt-1 text-muted-foreground">{product.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {treatment && (
                <div className="flex flex-wrap gap-3">
                  <Button
                    asChild
                    className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                  >
                    <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                      <FileText className="mr-2 h-4 w-4" />
                      Open Prescription
                    </a>
                  </Button>
                  {record.dermatologistId && (
                    <Button variant="outline" className="border-2" asChild>
                      <Link href={`/dr/${record.dermatologistId}`}>
                        <UserRound className="mr-2 h-4 w-4" />
                        View Dermatologist
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-lg">Loading your prescriptions...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 text-white shadow-lg dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <h1 className="text-4xl font-bold">Patient Prescriptions</h1>
            <p className="mt-1 text-lg text-cyan-100">
              Review the treatments you have saved or utilised.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              variant="secondary"
              className="border-white/30 bg-white/20 text-white hover:bg-white/30"
              asChild
            >
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Treatment Finder
              </Link>
            </Button>
            <Button
              variant="secondary"
              className="border-white/30 bg-white/20 text-white hover:bg-white/30"
              onClick={() => void handleLogout()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Card className="mb-8 overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-cyan-50 via-teal-50 to-blue-50 dark:from-cyan-950 dark:via-teal-950 dark:to-blue-950">
          <CardContent className="grid gap-4 p-6 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Patient</p>
              <p className="text-2xl font-semibold text-foreground">{patientName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Saved</p>
              <p className="text-3xl font-bold text-foreground">{savedCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Basket</p>
              <div className="flex items-center gap-2">
                <ShoppingBasket className="h-5 w-5 text-primary" />
                <p className="text-3xl font-bold text-foreground">{basketItems.length}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Utilised</p>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <p className="text-3xl font-bold text-foreground">{utilizedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All ({history.length})</TabsTrigger>
            <TabsTrigger value="saved">Saved ({savedCount})</TabsTrigger>
            <TabsTrigger value="utilized">Utilised ({utilizedCount})</TabsTrigger>
            <TabsTrigger value="basket">Basket ({basketItems.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="all">{renderCards(history)}</TabsContent>
          <TabsContent value="saved">
            {renderCards(history.filter((item) => item.record.status === "saved"))}
          </TabsContent>
          <TabsContent value="utilized">
            {renderCards(history.filter((item) => item.record.status === "utilized"))}
          </TabsContent>
          <TabsContent value="basket">{renderBasket()}</TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

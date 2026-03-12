'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, FileText, Package, Trash2, Home, LogOut, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { ThemeToggle } from "./ThemeToggle";
import { toast } from "sonner";
import {
  getDermatologists,
  getTreatmentsByDermatologist,
  getProductsByTreatment,
  addTreatment,
  addProduct,
  deleteTreatment,
  deleteProduct,
  Dermatologist,
  Treatment,
  Product,
} from "../lib/storage";
import { QRCodeDialog } from "./QRCodeDialog";
import { getCurrentUser, logout } from "../lib/auth";

export function AdminDashboard() {
  const router = useRouter();
  const currentUser = getCurrentUser();
  const [dermatologists, setDermatologists] = useState<Dermatologist[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [productMap, setProductMap] = useState<Map<string, Product[]>>(new Map());
  const [showTreatmentDialog, setShowTreatmentDialog] = useState(false);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [selectedTreatmentForProduct, setSelectedTreatmentForProduct] = useState<string>("");

  // Get the current user's dermatologist ID
  const currentDermId = currentUser?.id || "";
  const currentDermatologist = dermatologists.find(d => d.id === currentDermId);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (currentDermId) {
      loadTreatments(currentDermId);
    }
  }, [currentDermId]);

  const loadData = () => {
    const derms = getDermatologists();
    setDermatologists(derms);
  };

  const loadTreatments = (dermId: string) => {
    const treats = getTreatmentsByDermatologist(dermId);
    setTreatments(treats);

    const map = new Map<string, Product[]>();
    treats.forEach(treatment => {
      map.set(treatment.id, getProductsByTreatment(treatment.id));
    });
    setProductMap(map);
  };

  const handleAddTreatment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const file = formData.get('pdf') as File;
    const pdfName = file ? file.name : 'treatment-document.pdf';
    
    // In a real app, you'd upload the PDF to storage
    // For now, we'll use a placeholder URL
    const pdfUrl = file ? URL.createObjectURL(file) : '#';

    const newTreatment = addTreatment({
      dermatologistId: currentDermId,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      condition: formData.get('condition') as string,
      skinType: formData.get('skinType') as string,
      severity: formData.get('severity') as string,
      pdfUrl,
      pdfName,
    });

    setShowTreatmentDialog(false);
    loadTreatments(currentDermId);
    toast.success("Treatment added successfully!");
    e.currentTarget.reset();
  };

  const handleAddProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    addProduct({
      treatmentId: selectedTreatmentForProduct,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      link: formData.get('link') as string,
    });

    setShowProductDialog(false);
    loadTreatments(currentDermId);
    toast.success("Product added successfully!");
    e.currentTarget.reset();
  };

  const handleDeleteTreatment = (id: string) => {
    if (confirm("Are you sure you want to delete this treatment? This will also delete all associated products.")) {
      deleteTreatment(id);
      loadTreatments(currentDermId);
      toast.success("Treatment deleted successfully!");
    }
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct(productId);
      loadTreatments(currentDermId);
      toast.success("Product deleted successfully!");
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900 text-white border-b shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-1">Admin Dashboard</h1>
              <p className="text-lg text-cyan-100">Manage your treatment plans and recommended products</p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/">
                <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <Home className="w-4 h-4 mr-2" />
                  Patient View
                </Button>
              </Link>
              <Button variant="secondary" onClick={handleLogout} className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        {currentDermatologist && (
          <Card className="mb-8 bg-gradient-to-br from-cyan-50 via-teal-50 to-blue-50 dark:from-cyan-950 dark:via-teal-950 dark:to-blue-950 border-2 border-primary/20 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
            <CardHeader className="relative">
              <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl blur-lg opacity-50"></div>
                    <img 
                      src={currentDermatologist.photoUrl}
                      alt={currentDermatologist.name}
                      className="relative w-20 h-20 object-cover rounded-xl border-2 border-white dark:border-gray-800 shadow-lg"
                    />
                  </div>
                  <div>
                    <CardTitle className="text-3xl text-foreground">Welcome, {currentDermatologist.name}</CardTitle>
                    <CardDescription className="text-lg mt-1 text-muted-foreground">
                      {currentDermatologist.specialty}{currentDermatologist.yearsExperience ? ` • ${currentDermatologist.yearsExperience} years experience` : ''}
                    </CardDescription>
                  </div>
                </div>
                <QRCodeDialog dermatologist={currentDermatologist} />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 dark:from-cyan-600 dark:to-cyan-700 rounded-xl p-5 text-white shadow-lg">
                  <FileText className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">Total Treatments</p>
                  <p className="text-4xl font-bold mt-1">{treatments.length}</p>
                </div>
                <div className="bg-gradient-to-br from-teal-500 to-teal-600 dark:from-teal-600 dark:to-teal-700 rounded-xl p-5 text-white shadow-lg">
                  <Package className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">Total Products</p>
                  <p className="text-4xl font-bold mt-1">
                    {Array.from(productMap.values()).reduce((sum, products) => sum + products.length, 0)}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-xl p-5 text-white shadow-lg">
                  <User className="w-8 h-8 mb-2 opacity-80" />
                  <p className="text-sm opacity-90">Your QR Link</p>
                  <p className="text-xs mt-2 font-mono bg-white/20 px-2 py-1 rounded truncate">
                    /dr/{currentDermatologist.id}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {currentDermId && (
          <Tabs defaultValue="treatments" className="space-y-6">
            <TabsList className="bg-muted">
              <TabsTrigger value="treatments" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileText className="w-4 h-4" />
                Treatments ({treatments.length})
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Package className="w-4 h-4" />
                Products
              </TabsTrigger>
            </TabsList>

            {/* Treatments Tab */}
            <TabsContent value="treatments" className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="h-1 w-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"></div>
                  <h2 className="text-3xl font-bold text-foreground">Treatment Plans</h2>
                </div>
                <Dialog open={showTreatmentDialog} onOpenChange={setShowTreatmentDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Treatment
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl">Add New Treatment</DialogTitle>
                      <DialogDescription className="text-base">Upload a treatment PDF and configure its parameters</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddTreatment} className="space-y-4">
                      <div>
                        <Label htmlFor="title">Treatment Title</Label>
                        <Input id="title" name="title" required placeholder="e.g., Acne Treatment Protocol" className="border-2" />
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" name="description" required placeholder="Brief description of the treatment" className="border-2" />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="condition">Condition</Label>
                          <Select name="condition" required>
                            <SelectTrigger id="condition" className="border-2">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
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
                          <Label htmlFor="skinType">Skin Type</Label>
                          <Select name="skinType" required>
                            <SelectTrigger id="skinType" className="border-2">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="oily">Oily</SelectItem>
                              <SelectItem value="dry">Dry</SelectItem>
                              <SelectItem value="combination">Combination</SelectItem>
                              <SelectItem value="sensitive">Sensitive</SelectItem>
                              <SelectItem value="normal">Normal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="severity">Severity</Label>
                          <Select name="severity" required>
                            <SelectTrigger id="severity" className="border-2">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="mild">Mild</SelectItem>
                              <SelectItem value="moderate">Moderate</SelectItem>
                              <SelectItem value="severe">Severe</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="pdf">Upload PDF</Label>
                        <Input id="pdf" name="pdf" type="file" accept=".pdf" required className="border-2" />
                        <p className="text-sm text-muted-foreground mt-1">Upload treatment protocol document (PDF format)</p>
                      </div>
                      <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setShowTreatmentDialog(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">Add Treatment</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {treatments.map(treatment => {
                  const products = productMap.get(treatment.id) || [];
                  return (
                    <Card key={treatment.id} className="border-2 hover:shadow-xl transition-all duration-300">
                      <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <CardTitle className="text-2xl">{treatment.title}</CardTitle>
                            <CardDescription className="mt-2 text-base">{treatment.description}</CardDescription>
                            <div className="flex gap-2 mt-4 flex-wrap">
                              <Badge className="bg-primary">{treatment.condition}</Badge>
                              <Badge variant="outline" className="border-secondary text-secondary">{treatment.skinType}</Badge>
                              <Badge variant="outline">{treatment.severity}</Badge>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTreatment(treatment.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 bg-muted rounded-lg border-2">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-primary rounded-lg">
                                <FileText className="w-5 h-5 text-primary-foreground" />
                              </div>
                              <span className="text-sm font-semibold">{treatment.pdfName}</span>
                            </div>
                            <Button variant="outline" size="sm" className="border-2" asChild>
                              <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                                View PDF
                              </a>
                            </Button>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-3">
                              <h4 className="font-semibold text-base flex items-center gap-2">
                                <Package className="w-4 h-4 text-primary" />
                                Recommended Products ({products.length})
                              </h4>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-2"
                                onClick={() => {
                                  setSelectedTreatmentForProduct(treatment.id);
                                  setShowProductDialog(true);
                                }}
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                Add Product
                              </Button>
                            </div>
                            {products.length > 0 ? (
                              <div className="space-y-2">
                                {products.map(product => (
                                  <div key={product.id} className="flex items-start justify-between p-4 bg-card border-2 rounded-lg hover:shadow-md transition-shadow">
                                    <div className="flex-1">
                                      <p className="font-semibold text-sm">{product.name}</p>
                                      <p className="text-xs text-muted-foreground mt-1">{product.description}</p>
                                      <a
                                        href={product.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-primary hover:underline mt-2 inline-block"
                                      >
                                        {product.link}
                                      </a>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteProduct(product.id)}
                                      className="text-destructive hover:text-destructive hover:bg-destructive/10 ml-2"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground text-center py-6 bg-muted rounded-lg border-2 border-dashed">No products added yet</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {treatments.length === 0 && (
                <Card className="p-16 border-dashed border-2">
                  <div className="text-center">
                    <div className="inline-block p-6 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900 dark:to-blue-900 rounded-full mb-6">
                      <FileText className="w-16 h-16 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-3">No treatments yet</h3>
                    <p className="text-lg text-muted-foreground mb-6">Get started by adding your first treatment plan</p>
                    <Button onClick={() => setShowTreatmentDialog(true)} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Treatment
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-1 w-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"></div>
                <h2 className="text-3xl font-bold text-foreground">All Products</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from(productMap.entries()).map(([treatmentId, products]) => {
                  const treatment = treatments.find(t => t.id === treatmentId);
                  return products.map(product => (
                    <Card key={product.id} className="border-2 hover:shadow-xl transition-all duration-300">
                      <CardHeader className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{product.name}</CardTitle>
                            {treatment && (
                              <CardDescription className="mt-1">
                                For: {treatment.title}
                              </CardDescription>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <p className="text-sm text-muted-foreground mb-4">{product.description}</p>
                        <Button variant="outline" size="sm" className="w-full border-2" asChild>
                          <a href={product.link} target="_blank" rel="noopener noreferrer">
                            View Product Link
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  ));
                })}
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Product Dialog */}
        <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl">Add Product</DialogTitle>
              <DialogDescription className="text-base">Add a recommended product with purchase link</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <Label htmlFor="product-name">Product Name</Label>
                <Input id="product-name" name="name" required placeholder="e.g., CeraVe Foaming Cleanser" className="border-2" />
              </div>
              <div>
                <Label htmlFor="product-description">Description</Label>
                <Textarea id="product-description" name="description" required placeholder="Brief product description" className="border-2" />
              </div>
              <div>
                <Label htmlFor="product-link">Product Link</Label>
                <Input id="product-link" name="link" type="url" required placeholder="https://example.com/product" className="border-2" />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowProductDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">Add Product</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

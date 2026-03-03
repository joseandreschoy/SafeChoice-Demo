import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Plus, FileText, Package, QrCode, Trash2, Home, LogOut } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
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
  const navigate = useNavigate();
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
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-semibold text-gray-900">Admin Dashboard</h1>
              <p className="mt-2 text-gray-600">Manage your treatment plans and recommended products</p>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="outline">
                  <Home className="w-4 h-4 mr-2" />
                  Patient View
                </Button>
              </Link>
              <Button variant="outline" onClick={handleLogout}>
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
          <Card className="mb-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl text-white">Welcome, {currentDermatologist.name}</CardTitle>
                  <CardDescription className="text-blue-100 mt-2">
                    {currentDermatologist.specialty} • {currentDermatologist.experience}
                  </CardDescription>
                </div>
                <QRCodeDialog dermatologist={currentDermatologist} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mt-2">
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-sm text-blue-100">Total Treatments</p>
                  <p className="text-3xl font-semibold mt-1">{treatments.length}</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-sm text-blue-100">Total Products</p>
                  <p className="text-3xl font-semibold mt-1">
                    {Array.from(productMap.values()).reduce((sum, products) => sum + products.length, 0)}
                  </p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-sm text-blue-100">Your QR Link</p>
                  <p className="text-xs mt-2 font-mono bg-white/20 px-2 py-1 rounded truncate">
                    {window.location.origin}/dr/{currentDermatologist.id}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {currentDermId && (
          <Tabs defaultValue="treatments" className="space-y-6">
            <TabsList>
              <TabsTrigger value="treatments" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Treatments ({treatments.length})
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Products
              </TabsTrigger>
            </TabsList>

            {/* Treatments Tab */}
            <TabsContent value="treatments" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold">Treatment Plans</h2>
                <Dialog open={showTreatmentDialog} onOpenChange={setShowTreatmentDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Treatment
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Treatment</DialogTitle>
                      <DialogDescription>Upload a treatment PDF and configure its parameters</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddTreatment} className="space-y-4">
                      <div>
                        <Label htmlFor="title">Treatment Title</Label>
                        <Input id="title" name="title" required placeholder="e.g., Acne Treatment Protocol" />
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" name="description" required placeholder="Brief description of the treatment" />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="condition">Condition</Label>
                          <Select name="condition" required>
                            <SelectTrigger id="condition">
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
                            <SelectTrigger id="skinType">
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
                            <SelectTrigger id="severity">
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
                        <Input id="pdf" name="pdf" type="file" accept=".pdf" required />
                        <p className="text-sm text-gray-500 mt-1">Upload treatment protocol document (PDF format)</p>
                      </div>
                      <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setShowTreatmentDialog(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Add Treatment</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {treatments.map(treatment => {
                  const products = productMap.get(treatment.id) || [];
                  return (
                    <Card key={treatment.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <CardTitle>{treatment.title}</CardTitle>
                            <CardDescription className="mt-2">{treatment.description}</CardDescription>
                            <div className="flex gap-2 mt-3">
                              <Badge>{treatment.condition}</Badge>
                              <Badge variant="outline">{treatment.skinType}</Badge>
                              <Badge variant="outline">{treatment.severity}</Badge>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTreatment(treatment.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <FileText className="w-5 h-5 text-blue-600" />
                              <span className="text-sm font-medium">{treatment.pdfName}</span>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                              <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                                View PDF
                              </a>
                            </Button>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-3">
                              <h4 className="font-medium text-sm">Recommended Products ({products.length})</h4>
                              <Button
                                variant="outline"
                                size="sm"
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
                                  <div key={product.id} className="flex items-start justify-between p-3 bg-white border rounded-lg">
                                    <div className="flex-1">
                                      <p className="font-medium text-sm">{product.name}</p>
                                      <p className="text-xs text-gray-600 mt-1">{product.description}</p>
                                      <a
                                        href={product.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                                      >
                                        {product.link}
                                      </a>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteProduct(product.id)}
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-2"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500 text-center py-4">No products added yet</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {treatments.length === 0 && (
                <Card className="p-12">
                  <div className="text-center">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No treatments yet</h3>
                    <p className="text-gray-600 mb-4">Get started by adding your first treatment plan</p>
                    <Button onClick={() => setShowTreatmentDialog(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Treatment
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-4">
              <h2 className="text-2xl font-semibold">All Products</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from(productMap.entries()).map(([treatmentId, products]) => {
                  const treatment = treatments.find(t => t.id === treatmentId);
                  return products.map(product => (
                    <Card key={product.id}>
                      <CardHeader>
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
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-3">{product.description}</p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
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
              <DialogTitle>Add Product</DialogTitle>
              <DialogDescription>Add a recommended product with purchase link</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <Label htmlFor="product-name">Product Name</Label>
                <Input id="product-name" name="name" required placeholder="e.g., CeraVe Foaming Cleanser" />
              </div>
              <div>
                <Label htmlFor="product-description">Description</Label>
                <Textarea id="product-description" name="description" required placeholder="Brief product description" />
              </div>
              <div>
                <Label htmlFor="product-link">Product Link</Label>
                <Input id="product-link" name="link" type="url" required placeholder="https://example.com/product" />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowProductDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Product</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
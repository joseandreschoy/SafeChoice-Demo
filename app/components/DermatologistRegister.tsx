'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, Upload, Plus, X, ArrowLeft, FileText, Package, User, Stethoscope } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ThemeToggle } from "./ThemeToggle";
import { createDermatologist, createTreatment, createProduct, Dermatologist, EndorsedProduct } from "../lib/storage";
import { Badge } from "./ui/badge";

interface TreatmentForm {
  title: string;
  description: string;
  pdfFile: File | null;
  pdfName: string;
  condition: string;
  skinType: string;
  severity: string;
  products: ProductForm[];
}

interface ProductForm {
  name: string;
  description: string;
  link: string;
}

interface EndorsedProductForm {
  name: string;
  description: string;
  category: string;
  link: string;
  imageFile: File | null;
}

export function DermatologistRegister() {
  const router = useRouter();
  
  // Personal Information
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [bio, setBio] = useState("");
  const [credentials, setCredentials] = useState<string[]>([""]);
  const [yearsExperience, setYearsExperience] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");

  // Treatments
  const [treatments, setTreatments] = useState<TreatmentForm[]>([]);

  // Endorsed Products
  const [endorsedProducts, setEndorsedProducts] = useState<EndorsedProductForm[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle photo upload
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Credentials handlers
  const addCredential = () => {
    setCredentials([...credentials, ""]);
  };

  const updateCredential = (index: number, value: string) => {
    const updated = [...credentials];
    updated[index] = value;
    setCredentials(updated);
  };

  const removeCredential = (index: number) => {
    setCredentials(credentials.filter((_, i) => i !== index));
  };

  // Treatment handlers
  const addTreatment = () => {
    setTreatments([...treatments, {
      title: "",
      description: "",
      pdfFile: null,
      pdfName: "",
      condition: "",
      skinType: "",
      severity: "",
      products: []
    }]);
  };

  const updateTreatment = (index: number, field: string, value: any) => {
    const updated = [...treatments];
    updated[index] = { ...updated[index], [field]: value };
    setTreatments(updated);
  };

  const removeTreatment = (index: number) => {
    setTreatments(treatments.filter((_, i) => i !== index));
  };

  const handleTreatmentPdfChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      updateTreatment(index, "pdfFile", file);
      updateTreatment(index, "pdfName", file.name);
    } else {
      alert("Please upload a PDF file");
    }
  };

  // Treatment Product handlers
  const addTreatmentProduct = (treatmentIndex: number) => {
    const updated = [...treatments];
    updated[treatmentIndex].products.push({
      name: "",
      description: "",
      link: ""
    });
    setTreatments(updated);
  };

  const updateTreatmentProduct = (treatmentIndex: number, productIndex: number, field: string, value: string) => {
    const updated = [...treatments];
    updated[treatmentIndex].products[productIndex] = {
      ...updated[treatmentIndex].products[productIndex],
      [field]: value
    };
    setTreatments(updated);
  };

  const removeTreatmentProduct = (treatmentIndex: number, productIndex: number) => {
    const updated = [...treatments];
    updated[treatmentIndex].products = updated[treatmentIndex].products.filter((_, i) => i !== productIndex);
    setTreatments(updated);
  };

  // Endorsed Product handlers
  const addEndorsedProduct = () => {
    setEndorsedProducts([...endorsedProducts, {
      name: "",
      description: "",
      category: "",
      link: "",
      imageFile: null
    }]);
  };

  const updateEndorsedProduct = (index: number, field: string, value: any) => {
    const updated = [...endorsedProducts];
    updated[index] = { ...updated[index], [field]: value };
    setEndorsedProducts(updated);
  };

  const removeEndorsedProduct = (index: number) => {
    setEndorsedProducts(endorsedProducts.filter((_, i) => i !== index));
  };

  const handleEndorsedProductImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      updateEndorsedProduct(index, "imageFile", file);
    } else {
      alert("Please upload an image file");
    }
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validation
      if (!name || !email || !password || !specialty || !bio || yearsExperience === "") {
        throw new Error("Please fill in all required personal information fields");
      }

      const filteredCredentials = credentials.filter(c => c.trim() !== "");
      if (filteredCredentials.length === 0) {
        throw new Error("Please add at least one credential");
      }

      // Generate dermatologist ID
      const dermId = `dr-${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;

      // Process photo
      let photoUrl = "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop";
      if (photoFile) {
        photoUrl = await fileToBase64(photoFile);
      }

      // Process endorsed products
      const processedEndorsedProducts: EndorsedProduct[] = [];
      for (let i = 0; i < endorsedProducts.length; i++) {
        const ep = endorsedProducts[i];
        if (ep.name && ep.description && ep.category && ep.link) {
          let imageUrl = "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop";
          if (ep.imageFile) {
            imageUrl = await fileToBase64(ep.imageFile);
          }
          processedEndorsedProducts.push({
            id: `ep-${Date.now()}-${i}`,
            name: ep.name,
            description: ep.description,
            category: ep.category,
            link: ep.link,
            imageUrl
          });
        }
      }

      // Create dermatologist
      const dermatologist: Omit<Dermatologist, 'id' | 'createdAt'> = {
        name,
        specialty,
        email,
        bio,
        credentials: filteredCredentials,
        yearsExperience: parseInt(yearsExperience),
        photoUrl,
        endorsedProducts: processedEndorsedProducts
      };

      const createdDerm = createDermatologist(dermatologist);

      // Store password (in a real app, this would be hashed and stored securely)
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      users.push({
        email,
        password,
        dermatologistId: createdDerm.id
      });
      localStorage.setItem('users', JSON.stringify(users));

      // Process treatments
      for (let i = 0; i < treatments.length; i++) {
        const t = treatments[i];
        if (t.title && t.description && t.condition && t.skinType && t.severity) {
          let pdfUrl = "#";
          if (t.pdfFile) {
            pdfUrl = await fileToBase64(t.pdfFile);
          }

          const createdTreatment = createTreatment({
            dermatologistId: createdDerm.id,
            title: t.title,
            description: t.description,
            pdfUrl,
            pdfName: t.pdfName || "treatment.pdf",
            condition: t.condition,
            skinType: t.skinType,
            severity: t.severity
          });

          // Add products for this treatment
          for (const product of t.products) {
            if (product.name && product.description && product.link) {
              createProduct({
                treatmentId: createdTreatment.id,
                name: product.name,
                description: product.description,
                link: product.link
              });
            }
          }
        }
      }

      // Success - redirect to login
      alert("Registration successful! Please log in with your credentials.");
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-700 dark:from-cyan-800 dark:via-teal-800 dark:to-blue-900 text-white border-b shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h1 className="text-3xl font-bold">Dermatologist Registration</h1>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/">
                <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-950 border-2 border-red-500 text-red-900 dark:text-red-100 p-4 rounded-lg">
              {error}
            </div>
          )}

          {/* Personal Information */}
          <Card className="border-2 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
              <CardTitle className="flex items-center gap-2 text-2xl">
                <div className="p-2 bg-primary rounded-lg">
                  <User className="w-5 h-5 text-primary-foreground" />
                </div>
                Personal Information
              </CardTitle>
              <CardDescription>Enter your professional details</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. Jane Smith"
                    required
                    className="border-2"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane.smith@example.com"
                    required
                    className="border-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter secure password"
                    required
                    className="border-2"
                  />
                </div>
                <div>
                  <Label htmlFor="specialty">Specialty *</Label>
                  <Input
                    id="specialty"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="Cosmetic Dermatology"
                    required
                    className="border-2"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="yearsExperience">Years of Experience *</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  min="0"
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                  placeholder="15"
                  required
                  className="border-2"
                />
              </div>

              <div>
                <Label htmlFor="bio">Professional Bio *</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your expertise, approach to patient care, and what makes your practice unique..."
                  rows={4}
                  required
                  className="border-2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Credentials & Certifications *</Label>
                  <Button type="button" onClick={addCredential} size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-1" />
                    Add Credential
                  </Button>
                </div>
                <div className="space-y-2">
                  {credentials.map((credential, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={credential}
                        onChange={(e) => updateCredential(index, e.target.value)}
                        placeholder="MD, Board Certified Dermatologist"
                        className="border-2"
                      />
                      {credentials.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => removeCredential(index)}
                          variant="ghost"
                          size="icon"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="photo">Professional Photo</Label>
                <div className="mt-2">
                  {photoPreview && (
                    <div className="mb-4">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-32 h-32 rounded-full object-cover border-4 border-primary"
                      />
                    </div>
                  )}
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="border-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload a professional headshot (optional)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Endorsed Products */}
          <Card className="border-2 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <div className="p-2 bg-primary rounded-lg">
                      <Package className="w-5 h-5 text-primary-foreground" />
                    </div>
                    Endorsed Products
                  </CardTitle>
                  <CardDescription>Products you personally recommend or developed</CardDescription>
                </div>
                <Button type="button" onClick={addEndorsedProduct} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {endorsedProducts.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No endorsed products yet. Click "Add Product" to showcase products you recommend.
                </p>
              ) : (
                <div className="space-y-6">
                  {endorsedProducts.map((product, index) => (
                    <div key={index} className="border-2 rounded-lg p-4 space-y-4">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline">Product {index + 1}</Badge>
                        <Button
                          type="button"
                          onClick={() => removeEndorsedProduct(index)}
                          variant="ghost"
                          size="sm"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Product Name</Label>
                          <Input
                            value={product.name}
                            onChange={(e) => updateEndorsedProduct(index, "name", e.target.value)}
                            placeholder="Advanced Retinol Serum"
                            className="border-2"
                          />
                        </div>
                        <div>
                          <Label>Category</Label>
                          <Select
                            value={product.category}
                            onValueChange={(value) => updateEndorsedProduct(index, "category", value)}
                          >
                            <SelectTrigger className="border-2">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Anti-Aging">Anti-Aging</SelectItem>
                              <SelectItem value="Daily Care">Daily Care</SelectItem>
                              <SelectItem value="Treatment">Treatment</SelectItem>
                              <SelectItem value="Medical Grade">Medical Grade</SelectItem>
                              <SelectItem value="Cleansing">Cleansing</SelectItem>
                              <SelectItem value="Sun Protection">Sun Protection</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Textarea
                          value={product.description}
                          onChange={(e) => updateEndorsedProduct(index, "description", e.target.value)}
                          placeholder="Why you recommend this product and its key benefits..."
                          rows={2}
                          className="border-2"
                        />
                      </div>

                      <div>
                        <Label>Product Link</Label>
                        <Input
                          value={product.link}
                          onChange={(e) => updateEndorsedProduct(index, "link", e.target.value)}
                          placeholder="https://example.com/product"
                          type="url"
                          className="border-2"
                        />
                      </div>

                      <div>
                        <Label>Product Image</Label>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleEndorsedProductImageChange(index, e)}
                          className="border-2"
                        />
                        <p className="text-sm text-muted-foreground mt-1">
                          Upload a product image (optional)
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Treatments */}
          <Card className="border-2 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <div className="p-2 bg-primary rounded-lg">
                      <FileText className="w-5 h-5 text-primary-foreground" />
                    </div>
                    Treatment Plans
                  </CardTitle>
                  <CardDescription>Add treatment protocols with PDFs and recommended products</CardDescription>
                </div>
                <Button type="button" onClick={addTreatment} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Treatment
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {treatments.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No treatments added yet. Click "Add Treatment" to create your first treatment plan.
                </p>
              ) : (
                <div className="space-y-8">
                  {treatments.map((treatment, tIndex) => (
                    <div key={tIndex} className="border-2 rounded-lg p-4 space-y-4 bg-muted/30">
                      <div className="flex justify-between items-start">
                        <Badge variant="default">Treatment Plan {tIndex + 1}</Badge>
                        <Button
                          type="button"
                          onClick={() => removeTreatment(tIndex)}
                          variant="ghost"
                          size="sm"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Treatment Title</Label>
                          <Input
                            value={treatment.title}
                            onChange={(e) => updateTreatment(tIndex, "title", e.target.value)}
                            placeholder="Acne Treatment Protocol"
                            className="border-2"
                          />
                        </div>
                        <div>
                          <Label>PDF Treatment Document</Label>
                          <Input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => handleTreatmentPdfChange(tIndex, e)}
                            className="border-2"
                          />
                          {treatment.pdfName && (
                            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                              ✓ {treatment.pdfName}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Textarea
                          value={treatment.description}
                          onChange={(e) => updateTreatment(tIndex, "description", e.target.value)}
                          placeholder="Comprehensive treatment approach for this condition..."
                          rows={2}
                          className="border-2"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Condition</Label>
                          <Select
                            value={treatment.condition}
                            onValueChange={(value) => updateTreatment(tIndex, "condition", value)}
                          >
                            <SelectTrigger className="border-2">
                              <SelectValue placeholder="Select condition" />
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
                          <Label>Skin Type</Label>
                          <Select
                            value={treatment.skinType}
                            onValueChange={(value) => updateTreatment(tIndex, "skinType", value)}
                          >
                            <SelectTrigger className="border-2">
                              <SelectValue placeholder="Select skin type" />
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
                          <Label>Severity</Label>
                          <Select
                            value={treatment.severity}
                            onValueChange={(value) => updateTreatment(tIndex, "severity", value)}
                          >
                            <SelectTrigger className="border-2">
                              <SelectValue placeholder="Select severity" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="mild">Mild</SelectItem>
                              <SelectItem value="moderate">Moderate</SelectItem>
                              <SelectItem value="severe">Severe</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Products for this treatment */}
                      <div className="border-t pt-4 mt-4">
                        <div className="flex items-center justify-between mb-3">
                          <Label className="text-base font-semibold">Recommended Products</Label>
                          <Button
                            type="button"
                            onClick={() => addTreatmentProduct(tIndex)}
                            size="sm"
                            variant="outline"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Product
                          </Button>
                        </div>

                        {treatment.products.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            No products added for this treatment
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {treatment.products.map((product, pIndex) => (
                              <div key={pIndex} className="border rounded-lg p-3 bg-background space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm font-medium">Product {pIndex + 1}</span>
                                  <Button
                                    type="button"
                                    onClick={() => removeTreatmentProduct(tIndex, pIndex)}
                                    variant="ghost"
                                    size="sm"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>

                                <div className="grid grid-cols-1 gap-3">
                                  <Input
                                    value={product.name}
                                    onChange={(e) => updateTreatmentProduct(tIndex, pIndex, "name", e.target.value)}
                                    placeholder="Product Name"
                                    className="border-2"
                                  />
                                  <Input
                                    value={product.description}
                                    onChange={(e) => updateTreatmentProduct(tIndex, pIndex, "description", e.target.value)}
                                    placeholder="Product Description"
                                    className="border-2"
                                  />
                                  <Input
                                    value={product.link}
                                    onChange={(e) => updateTreatmentProduct(tIndex, pIndex, "link", e.target.value)}
                                    placeholder="Product Link (URL)"
                                    type="url"
                                    className="border-2"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-4 justify-end">
            <Link href="/login">
              <Button type="button" variant="outline" size="lg">
                Cancel
              </Button>
            </Link>
            <Button type="submit" size="lg" disabled={loading} className="min-w-[200px]">
              {loading ? (
                "Registering..."
              ) : (
                <>
                  <UserPlus className="w-5 h-5 mr-2" />
                  Complete Registration
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

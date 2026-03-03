import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Search, FileText, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { filterTreatments, getProductsByTreatment, getDermatologistById, Treatment, Product } from "../lib/storage";

export function PatientFinder() {
  const [condition, setCondition] = useState<string>("all");
  const [skinType, setSkinType] = useState<string>("all");
  const [severity, setSeverity] = useState<string>("all");
  const [results, setResults] = useState<Treatment[]>([]);
  const [productMap, setProductMap] = useState<Map<string, Product[]>>(new Map());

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
    filtered.forEach(treatment => {
      map.set(treatment.id, getProductsByTreatment(treatment.id));
    });
    setProductMap(map);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-semibold text-gray-900">Dermatology Treatment Finder</h1>
              <p className="mt-2 text-gray-600">Find personalized treatment plans and products</p>
            </div>
            <Link to="/login">
              <Button variant="outline">Dermatologist Login</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Search Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Filter Treatments
            </CardTitle>
            <CardDescription>Select your skin concerns to find the right treatment plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Skin Type</label>
                <Select value={skinType} onValueChange={setSkinType}>
                  <SelectTrigger>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Severity</label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger>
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

        {/* Results */}
        <div className="mb-4">
          <h2 className="text-2xl font-semibold text-gray-900">
            {results.length} Treatment{results.length !== 1 ? 's' : ''} Found
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {results.map(treatment => {
            const dermatologist = getDermatologistById(treatment.dermatologistId);
            const products = productMap.get(treatment.id) || [];

            return (
              <Card key={treatment.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{treatment.title}</CardTitle>
                      <CardDescription>{treatment.description}</CardDescription>
                    </div>
                    <FileText className="w-6 h-6 text-blue-600 flex-shrink-0 ml-4" />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="secondary">{treatment.condition}</Badge>
                    <Badge variant="outline">{treatment.skinType}</Badge>
                    <Badge variant="outline">{treatment.severity}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {dermatologist && (
                    <div className="mb-4 pb-4 border-b">
                      <p className="text-sm text-gray-600">Provided by:</p>
                      <p className="font-medium text-gray-900">{dermatologist.name}</p>
                      <p className="text-sm text-gray-500">{dermatologist.specialty}</p>
                    </div>
                  )}

                  <div className="mb-4">
                    <Button variant="outline" className="w-full" asChild>
                      <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                        <FileText className="w-4 h-4 mr-2" />
                        View Treatment PDF ({treatment.pdfName})
                      </a>
                    </Button>
                  </div>

                  {products.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 mb-2">Recommended Products:</h4>
                      <div className="space-y-2">
                        {products.map(product => (
                          <div key={product.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-sm text-gray-900">{product.name}</p>
                              <p className="text-xs text-gray-600 mt-1">{product.description}</p>
                            </div>
                            <a
                              href={product.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-3 text-blue-600 hover:text-blue-800 flex-shrink-0"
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
          <Card className="p-12">
            <div className="text-center">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No treatments found</h3>
              <p className="text-gray-600">Try adjusting your filters to see more results</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
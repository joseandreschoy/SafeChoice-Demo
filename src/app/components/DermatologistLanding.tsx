import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { FileText, ExternalLink, Mail, Stethoscope, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import {
  getDermatologistById,
  getTreatmentsByDermatologist,
  getProductsByTreatment,
  Dermatologist,
  Treatment,
  Product,
} from "../lib/storage";

export function DermatologistLanding() {
  const { dermatologistId } = useParams<{ dermatologistId: string }>();
  const [dermatologist, setDermatologist] = useState<Dermatologist | null>(null);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [productMap, setProductMap] = useState<Map<string, Product[]>>(new Map());

  useEffect(() => {
    if (dermatologistId) {
      const derm = getDermatologistById(dermatologistId);
      setDermatologist(derm || null);

      if (derm) {
        const treats = getTreatmentsByDermatologist(dermatologistId);
        setTreatments(treats);

        const map = new Map<string, Product[]>();
        treats.forEach(treatment => {
          map.set(treatment.id, getProductsByTreatment(treatment.id));
        });
        setProductMap(map);
      }
    }
  }, [dermatologistId]);

  if (!dermatologist) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Dermatologist Not Found</CardTitle>
            <CardDescription>The requested dermatologist profile could not be found.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/">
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Link to="/" className="inline-flex items-center text-blue-100 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Treatment Finder
          </Link>
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-12 h-12 text-blue-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2">{dermatologist.name}</h1>
              <p className="text-xl text-blue-100 mb-4">{dermatologist.specialty}</p>
              <div className="flex items-center gap-2 text-blue-100">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${dermatologist.email}`} className="hover:text-white transition-colors">
                  {dermatologist.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-gray-900 mb-2">Treatment Plans & Resources</h2>
          <p className="text-gray-600">
            Browse personalized treatment plans and product recommendations tailored to your needs
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {treatments.map(treatment => {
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
                    <Badge variant="default">{treatment.condition}</Badge>
                    <Badge variant="outline">{treatment.skinType}</Badge>
                    <Badge variant="outline">{treatment.severity}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <Button variant="default" className="w-full" asChild>
                      <a href={treatment.pdfUrl} target="_blank" rel="noopener noreferrer">
                        <FileText className="w-4 h-4 mr-2" />
                        Download Treatment Guide
                      </a>
                    </Button>
                  </div>

                  {products.length > 0 && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <h4 className="font-medium text-sm text-gray-900 mb-3">Recommended Products:</h4>
                        <div className="space-y-2">
                          {products.map(product => (
                            <div key={product.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                              <div className="flex-1">
                                <p className="font-medium text-sm text-gray-900">{product.name}</p>
                                <p className="text-xs text-gray-600 mt-1">{product.description}</p>
                              </div>
                              <a
                                href={product.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-3 text-blue-600 hover:text-blue-800 flex-shrink-0"
                                title="View product"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {treatments.length === 0 && (
          <Card className="p-12">
            <div className="text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No treatments available yet</h3>
              <p className="text-gray-600">
                {dermatologist.name} hasn't uploaded any treatment plans yet. Check back soon!
              </p>
            </div>
          </Card>
        )}

        {/* Footer */}
        <div className="mt-12 pt-8 border-t">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">Need personalized advice?</h3>
                  <p className="text-gray-600 mb-4">
                    These resources are for general guidance. For a personalized treatment plan, please schedule a consultation.
                  </p>
                  <Button asChild>
                    <a href={`mailto:${dermatologist.email}`}>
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

"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBasket, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { addPatientBasketItem } from "../lib/api";
import type { AuthUser, BasketProductType } from "../lib/types";

interface PatientBasketButtonProps {
  currentUser: AuthUser | null;
  productId: string;
  productType: BasketProductType;
  className?: string;
}

export function PatientBasketButton({
  currentUser,
  productId,
  productType,
  className,
}: PatientBasketButtonProps) {
  const [isMutating, setIsMutating] = useState(false);

  const handleAdd = async () => {
    try {
      setIsMutating(true);
      await addPatientBasketItem({ productId, productType });
      toast.success("Product added to your basket.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add product.");
    } finally {
      setIsMutating(false);
    }
  };

  if (!currentUser) {
    return (
      <Button variant="outline" className={className} asChild>
        <Link href="/login?role=patient">
          <LogIn className="h-4 w-4" />
          Login to Add
        </Link>
      </Button>
    );
  }

  if (currentUser.role !== "patient") {
    return null;
  }

  return (
    <Button
      type="button"
      variant="secondary"
      className={className}
      onClick={() => void handleAdd()}
      disabled={isMutating}
    >
      <ShoppingBasket className="h-4 w-4" />
      {isMutating ? "Adding..." : "Add to Basket"}
    </Button>
  );
}

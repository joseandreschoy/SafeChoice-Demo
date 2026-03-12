'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookmarkPlus, CheckCircle2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { mutatePatientPrescription } from "../lib/api";
import type { AuthUser, PatientPrescription } from "../lib/types";

interface PatientPrescriptionActionsProps {
  treatmentId: string;
  currentUser: AuthUser | null;
  initialRecord?: PatientPrescription | null;
}

export function PatientPrescriptionActions({
  treatmentId,
  currentUser,
  initialRecord = null,
}: PatientPrescriptionActionsProps) {
  const isPatient = currentUser?.role === "patient";
  const [record, setRecord] = useState<PatientPrescription | null>(initialRecord);
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    setRecord(initialRecord);
  }, [initialRecord]);

  if (!currentUser) {
    return (
      <Button variant="outline" className="w-full border-2" asChild>
        <Link href="/login?role=patient">
          <LogIn className="mr-2 h-4 w-4" />
          Patient Login to Save
        </Link>
      </Button>
    );
  }

  if (!isPatient) {
    return (
      <div className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
        Sign in as a patient to save this prescription or mark it as utilised.
      </div>
    );
  }

  const handleMutation = async (action: "save" | "utilize") => {
    try {
      setIsMutating(true);
      const updatedRecord = await mutatePatientPrescription(treatmentId, action);
      setRecord(updatedRecord);
      toast.success(
        action === "save"
          ? "Prescription saved to your account."
          : "Prescription marked as utilised.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update prescription.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          type="button"
          variant={record ? "outline" : "default"}
          className="border-2"
          onClick={() => void handleMutation("save")}
          disabled={Boolean(record) || isMutating}
        >
          <BookmarkPlus className="mr-2 h-4 w-4" />
          {record ? "Saved" : "Save Prescription"}
        </Button>
        <Button
          type="button"
          variant={record?.status === "utilized" ? "outline" : "secondary"}
          className="border-2"
          onClick={() => void handleMutation("utilize")}
          disabled={record?.status === "utilized" || isMutating}
        >
          <CheckCircle2 className="mr-2 h-4 w-4" />
          {record?.status === "utilized" ? "Utilised" : "Mark Utilised"}
        </Button>
      </div>
      {record && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="capitalize">
            {record.status}
          </Badge>
          <span>Saved {new Date(record.savedAt).toLocaleDateString()}</span>
          {record.utilizedAt && (
            <span>Utilised {new Date(record.utilizedAt).toLocaleDateString()}</span>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle } from "lucide-react";

interface ReportErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function ReportError({
  message = "Error al cargar los datos. Por favor intenta de nuevo.",
  onRetry,
}: ReportErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 border rounded-lg bg-destructive/10">
      <AlertCircle className="h-8 w-8 text-destructive mb-4" />
      <p className="text-sm text-destructive mb-4 text-center max-w-md">
        {message}
      </p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Reintentar
        </Button>
      )}
    </div>
  );
}

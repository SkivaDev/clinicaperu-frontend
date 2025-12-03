"use client";

import { useMemo } from "react";
import { Check, X } from "lucide-react";

interface PasswordStrengthIndicatorProps {
  password: string;
}

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  {
    label: "Al menos 8 caracteres",
    test: (password) => password.length >= 8,
  },
  {
    label: "Una letra mayúscula",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    label: "Una letra minúscula",
    test: (password) => /[a-z]/.test(password),
  },
  {
    label: "Un número",
    test: (password) => /\d/.test(password),
  },
];

/**
 * Componente que muestra los requisitos de contraseña y cuáles se cumplen
 */
export function PasswordStrengthIndicator({
  password,
}: PasswordStrengthIndicatorProps) {
  const results = useMemo(() => {
    return requirements.map((req) => ({
      ...req,
      passed: req.test(password),
    }));
  }, [password]);

  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = requirements.length;
  const strengthPercentage = (passedCount / totalCount) * 100;

  // Determinar color de la barra
  const getBarColor = () => {
    if (strengthPercentage === 100) return "bg-success";
    if (strengthPercentage >= 75) return "bg-warning";
    if (strengthPercentage >= 50) return "bg-warning";
    return "bg-error";
  };

  // No mostrar si no hay password
  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      {/* Barra de progreso */}
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${getBarColor()}`}
          style={{ width: `${strengthPercentage}%` }}
        />
      </div>

      {/* Lista de requisitos */}
      <ul className="space-y-1">
        {results.map((req, index) => (
          <li
            key={index}
            className={`flex items-center gap-2 text-xs transition-colors ${
              req.passed ? "text-success" : "text-muted-foreground"
            }`}
          >
            {req.passed ? (
              <Check className="w-3 h-3" />
            ) : (
              <X className="w-3 h-3" />
            )}
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

'use client';

import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Componente reutilizable para mostrar estados vacíos
 * Usado cuando no hay datos para mostrar en una lista o tabla
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <Card className={`border-l-4 border-l-muted ${className}`}>
      <CardContent className="flex flex-col items-center justify-center py-12 px-6">
        <div className="rounded-full bg-muted/50 p-6 mb-4">
          <Icon className="w-12 h-12 text-muted-foreground" />
        </div>
        
        <h3 className="text-xl font-semibold text-card-foreground mb-2 text-center">
          {title}
        </h3>
        
        <p className="text-muted-foreground text-center max-w-md mb-6">
          {description}
        </p>
        
        {actionLabel && onAction && (
          <Button 
            onClick={onAction}
            size="lg"
            className="gap-2 text-white"
          >
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

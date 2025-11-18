"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-right"
      expand={false}
      richColors
      closeButton
      duration={4500}
      toastOptions={{
        classNames: {
          toast: "sonner-toast",
          title: "sonner-toast-title",
          description: "sonner-toast-description",
          success: "sonner-toast-success",
          error: "sonner-toast-error",
          warning: "sonner-toast-warning",
          info: "sonner-toast-info",
          closeButton: "sonner-toast-close",
        },
        style: {
          borderRadius: "var(--radius-lg)",
          padding: "16px",
          gap: "12px",
          fontSize: "14px",
          fontWeight: "500",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }

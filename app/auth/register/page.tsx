import RegisterForm from "@/components/auth/RegisterForm";
import Image from "next/image";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crear Cuenta - Clínica Perú",
  description:
    "Regístrate en el sistema médico para acceder a todos nuestros servicios",
};

const RegisterPage = () => {
  return (
    <div className="min-h-screen">
      <div className="flex flex-col lg:flex-row w-full min-h-screen">
        {/* Formulario */}
        <div className="flex-1 flex items-center justify-center px-4 py-8 lg:py-0">
          <div className="flex flex-col gap-[30px] lg:gap-[20px] w-full max-w-[600px]">
            <div className="flex items-center justify-start">
              <Image
                src="/images/logo-dark.png"
                alt="Logo Clínica Perú"
                width={250}
                height={37.5}
                className="w-[250px] h-auto"
                priority
              />
            </div>

            <div className="w-full">
              <RegisterForm />
            </div>
          </div>
        </div>

        {/* Imagen - Solo visible en pantallas grandes */}
        <div className="hidden lg:block flex-1 relative lg:sticky lg:top-0 lg:h-screen">
          <Image
            src="/images/picture-register.png"
            alt="Picture Register"
            width={720}
            height={1024}
            className="w-full h-full object-cover rounded-l-3xl"
            priority
          />
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

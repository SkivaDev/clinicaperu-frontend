import React from "react";
import LoginForm from "../../../components/auth/LoginForm";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iniciar Sesión - Clínica Perú",
  description:
    "Inicia sesión en el sistema médico para reservar tus citas médicas",
};

const LoginPage = () => {
  return (
    <div className="min-h-screen">
      <div className="flex flex-col lg:flex-row w-full min-h-screen">
        {/* Formulario */}
        <div className="flex-1 flex items-center justify-center px-4 py-8 lg:py-0">
          <div className="flex flex-col gap-[30px] lg:gap-[60px] w-full max-w-[600px]">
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
              <LoginForm />
            </div>
          </div>
        </div>

        {/* Imagen - Solo visible en pantallas grandes */}
        <div className="hidden lg:block flex-1 relative">
          <Image
            src="/images/doctor-login.png"
            alt="Doctor Login"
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

export default LoginPage;

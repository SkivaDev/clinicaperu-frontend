import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Shield,
  Clock,
  Calendar,
  Users,
  FileText,
  Stethoscope,
  Activity,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/images/logo-dark.png"
                alt="Logo Clínica Perú"
                width={400}
                height={120}
                className="h-12 w-auto"
                priority
              />
            </div>

            <div className="flex items-center gap-3">
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  Ingresar
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm" className="shadow-sm text-white">
                  Registrarse
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6 md:space-y-8 text-center lg:text-left animate-slide-up">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <Activity className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Demo interactiva · datos ficticios
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Tu salud en las{" "}
                <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                  mejores manos
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
                Gestiona tus citas médicas de forma simple y segura. Accede a tu
                historial clínico y mantente conectado con tu equipo médico
                24/7.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/auth/register">
                <Button
                  size="lg"
                  className="text-base text-white px-8 py-6 h-auto shadow-lg hover:shadow-xl transition-all"
                >
                  Comenzar ahora
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base px-8 py-6 h-auto"
                >
                  Iniciar sesión
                </Button>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-4 pt-6 lg:pt-8 border-t border-border">
              <div className="flex flex-col items-center lg:items-start gap-2">
                <div className="p-2.5 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <Heart className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <div className="text-center lg:text-left">
                  <p className="text-xs md:text-sm font-semibold text-foreground">
                    Atención
                  </p>
                  <p className="text-xs text-muted-foreground">Personalizada</p>
                </div>
              </div>

              <div className="flex flex-col items-center lg:items-start gap-2">
                <div className="p-2.5 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <Shield className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <div className="text-center lg:text-left">
                  <p className="text-xs md:text-sm font-semibold text-foreground">
                    Datos
                  </p>
                  <p className="text-xs text-muted-foreground">Seguros</p>
                </div>
              </div>

              <div className="flex flex-col items-center lg:items-start gap-2">
                <div className="p-2.5 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <Clock className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <div className="text-center lg:text-left">
                  <p className="text-xs md:text-sm font-semibold text-foreground">
                    Disponible
                  </p>
                  <p className="text-xs text-muted-foreground">24/7</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative order-first lg:order-last animate-fade-in">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border">
              <Image
                src="/images/doctor-login.png"
                alt="Profesional médico"
                width={720}
                height={960}
                className="w-full h-auto object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent"></div>
            </div>

            {/* Floating Card */}
            <div className="absolute bottom-6 left-6 right-6 lg:bottom-8 lg:left-8 lg:right-8 bg-background/95 backdrop-blur-xl p-5 md:p-6 rounded-xl shadow-2xl border border-border ring-1 ring-primary/10">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Stethoscope className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm md:text-base font-semibold text-foreground mb-1">
                    Acceso completo a tu historial
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Consulta resultados, recetas y más desde cualquier lugar
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            ¿Por qué elegirnos?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ofrecemos una plataforma completa para gestionar tu salud de manera
            eficiente y segura
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <div className="group bg-card rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Agenda Online
            </h3>
            <p className="text-sm text-muted-foreground">
              Reserva tus citas de manera rápida y sencilla. Elige el horario
              que mejor se adapte a ti.
            </p>
          </div>

          <div className="group bg-card rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Equipo Especializado
            </h3>
            <p className="text-sm text-muted-foreground">
              Busca doctores por especialidad y elige entre sus horarios disponibles.
            </p>
          </div>

          <div className="group bg-card rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Historial Clínico
            </h3>
            <p className="text-sm text-muted-foreground">
              Accede a tu historial médico completo, resultados de laboratorio y
              recetas digitales.
            </p>
          </div>

          <div className="group bg-card rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Seguridad Total
            </h3>
            <p className="text-sm text-muted-foreground">
              Acceso por roles y sesión protegida con cookies HttpOnly.
            </p>
          </div>

          <div className="group bg-card rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Atención 24/7
            </h3>
            <p className="text-sm text-muted-foreground">
              Acceso a tu información de salud en cualquier momento y desde
              cualquier dispositivo.
            </p>
          </div>

          <div className="group bg-card rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Seguimiento Continuo
            </h3>
            <p className="text-sm text-muted-foreground">
              Monitoreo constante de tu salud con recordatorios y notificaciones
              personalizadas.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="bg-muted/50 py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              ¿Cómo funciona?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tres simples pasos para comenzar a cuidar tu salud
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="relative text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold mb-4 shadow-lg">
                1
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Regístrate
              </h3>
              <p className="text-muted-foreground">
                Crea tu cuenta en minutos con tus datos básicos y comienza tu
                experiencia médica digital.
              </p>
            </div>

            <div className="relative text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold mb-4 shadow-lg">
                2
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Agenda tu cita
              </h3>
              <p className="text-muted-foreground">
                Selecciona la especialidad, el médico y el horario que mejor se
                ajuste a tus necesidades.
              </p>
            </div>

            <div className="relative text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold mb-4 shadow-lg">
                3
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Recibe atención
              </h3>
              <p className="text-muted-foreground">
                Asiste a tu cita y accede a tu historial médico completo desde
                cualquier lugar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 md:p-12 lg:p-16 text-center shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            ¿Listo para comenzar?
          </h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Prueba la demo y reserva una cita como paciente en pocos minutos
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-6 h-auto bg-white text-primary hover:bg-white/90 border-white"
              >
                Crear cuenta gratis
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button
                size="lg"
                className="text-base px-8 py-6 h-auto bg-white/10 text-white hover:bg-white/20 border-white/20"
              >
                Iniciar sesión
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Logo & Description */}
            <div className="space-y-4">
              <Image
                src="/images/logo-dark.png"
                alt="Logo Clínica Perú"
                width={160}
                height={30}
                className="h-16 w-auto"
              />
              <p className="text-sm text-muted-foreground">
                Sistema de gestión médica para una atención de calidad y
                personalizada.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">
                Enlaces rápidos
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/auth/login"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Iniciar sesión
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/register"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Registrarse
                  </Link>
                </li>
              </ul>
            </div>

            {/* Services */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">Servicios</h3>
              <ul className="space-y-2">
                <li className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Consultas médicas
                </li>
                <li className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Historial clínico
                </li>
                <li className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Recetas digitales
                </li>
                <li className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Resultados de laboratorio
                </li>
              </ul>
            </div>

            {/* Project */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">Proyecto</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Desarrollado por Fabrizio Ortiz.
              </p>
              <ul className="space-y-2">
                <li>
                  <a
                    href="https://www.fabrizioortiz.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Portafolio
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/SkivaDev/clinicaperu-frontend"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Código en GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/fabri-ort-orellana/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-border">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-muted-foreground text-center sm:text-left">
                © {new Date().getFullYear()} Clínica Perú. Todos los derechos
                reservados.
              </p>
              <div className="flex gap-6">
                <Link
                  href="#"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Privacidad
                </Link>
                <Link
                  href="#"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Términos
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

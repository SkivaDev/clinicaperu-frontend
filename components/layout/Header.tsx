"use client";

import { Menu, User, LogOut, Settings } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getCdnUrl } from "@/lib/cdn";
export default function Header({
  setSidebarOpen,
  title,
}: {
  setSidebarOpen: (v: boolean) => void;
  title: string;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const userImageUrl = getCdnUrl(user?.profileImage ?? '');

  const handleLogout = async () => {
    await logout();
  };

  const handleSettings = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(`/${user?.role.toLowerCase() || "user"}/settings`);
  };

  return (
    <header>
      <div className="flex h-16 items-center justify-between mx-4 sm:mx-6 lg:mx-8 border-b border-border">
        {/* --- Left side: Sidebar toggle + title --- */}
        <div className="flex items-center">
          <button
            type="button"
            className="rounded-md bg-background p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="ml-4 text-xl font-semibold text-foreground">
            {title}
          </h1>
        </div>

        {/* --- Right side: Theme toggle, notifications, user menu --- */}
        <div className="flex items-center space-x-4">
          <ThemeToggle />

          {/* Notification bell */}
          <button
            type="button"
            className="rounded-full bg-background p-1 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="sr-only">View notifications</span>
            <div className="relative">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500"></span>
            </div>
          </button>

          {/* User dropdown menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex rounded-full bg-background text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                id="user-menu"
                aria-expanded="false"
                aria-haspopup="true"
              >
                {user?.profileImage ? (
                  <Image
                    className="h-8 w-8 rounded-full object-cover"
                    src={userImageUrl}
                    width={32}
                    height={32}
                    alt="Foto de perfil"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>

            {/* <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>
                {user ? `Hola, ${user.firstName}` : "Usuario"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
                <Settings size={16} />
                Configuración
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-600 cursor-pointer focus:text-red-700"
              >
                <LogOut size={16} />
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent> */}
            <DropdownMenuContent
              align="end"
              className="w-56 overflow-hidden rounded-xl border border-card-border bg-background/80 backdrop-blur-xl shadow-2xl p-2 animate-fade-in"
            >
              {/* Avatar + Nombre (opcional, más premium) */}
              <div className="flex items-center gap-3 px-3 py-2">
                {user?.profileImage ? (
                  <Image
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-primary/20"
                    src={userImageUrl}
                    width={40}
                    height={40}
                    alt="Foto de perfil"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-primary/20">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {user
                      ? `${user.firstName} ${user.lastName || ""}`.trim()
                      : "Usuario"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user?.email || "Sin correo"}
                  </p>
                </div>
              </div>

              <DropdownMenuSeparator className="my-1 bg-border/50" />

              {/* Configuración */}
              <DropdownMenuItem
                onClick={handleSettings}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary focus:bg-primary/5 focus:text-primary cursor-pointer group"
              >
                <Settings
                  size={16}
                  className="text-muted-foreground group-hover:text-primary transition-colors"
                />
                <span>Configuración</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="my-1 bg-border/50" />

              {/* Cerrar sesión */}
              <DropdownMenuItem
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-error transition-all duration-200 hover:bg-error/5 hover:text-error focus:bg-error/5 focus:text-error cursor-pointer group"
              >
                <LogOut
                  size={16}
                  className="text-error group-hover:scale-110 transition-transform"
                />
                <span>Cerrar sesión</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

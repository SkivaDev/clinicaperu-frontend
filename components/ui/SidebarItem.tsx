"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

type SidebarItemProps = {
  href: string;
  icon: ReactNode;
  name: string;
  onClick?: () => void;
};

export default function SidebarItem({ href, icon, name, onClick }: SidebarItemProps) {
  const pathname = usePathname();

  const active = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
        active
          ? "bg-indigo-50 text-primary-foreground"
          : "text-secondary-foreground hover:bg-gray-100 hover:text-gray-900"
      }`}
    >
      <span className="mr-3">{icon}</span>
      {name}
    </Link>
  );
}

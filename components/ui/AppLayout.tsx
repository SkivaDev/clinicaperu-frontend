"use client";
import Sidebar, { UserType, UserInfo } from "./Sidebar";
import Header from "../layout/Header";
import { useState } from "react";

type AppLayoutProps = {
  children: React.ReactNode;
  userType: UserType;
  userInfo?: UserInfo;
  title?: string;
};

export default function AppLayout({ 
  children, 
  userType, 
  userInfo, 
  title = "Dashboard" 
}: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${
          sidebarOpen ? "block" : "hidden"
        }`}
        onClick={() => setSidebarOpen(false)}
      >
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
      </div>
      
      <Sidebar 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen}
        userType={userType}
        userInfo={userInfo}
      />
      
      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} title={title} />
        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

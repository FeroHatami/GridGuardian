import type { Metadata } from "next";

import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "GridGuardian",
  description: "AI-native grid operation control room for the E.ON Energy / AI Hackathon"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="min-w-0 flex-1">
            <TopBar />
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}


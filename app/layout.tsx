import type { Metadata } from "next";
import "./globals.css";
import ChatWidget from "./components/ChatWidget";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: `${business.name} | ${business.services.map((s) => s.title).join(", ")} in ${business.city}`,
  description: `${business.heroText} Serving ${business.serviceArea}.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body className="font-sans">
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}

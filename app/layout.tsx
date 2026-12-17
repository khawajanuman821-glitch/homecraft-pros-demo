import type { Metadata } from "next";
import "./globals.css";
import ChatWidget from "./components/ChatWidget";

export const metadata: Metadata = {
  title: "HomeCraft Pros | Plumbing, HVAC, Electrical & Carpentry in Austin",
  description: "Licensed plumbing, heating & cooling, electrical and carpentry services in Austin, TX. 24/7 emergency service.",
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

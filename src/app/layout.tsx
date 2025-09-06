import type { Metadata } from "next";
import "./globals.css";
import { getSiteName } from "@/lib/site-config";
import { ToastProvider } from "@/contexts/ToastContext";

export const metadata: Metadata = {
  title: getSiteName(),
  description: "Digital invitation platform - Create beautiful invitations effortlessly",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className="antialiased font-system"
      >
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}

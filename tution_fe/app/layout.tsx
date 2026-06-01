import type { Metadata } from "next";
import { AppProviders } from "@/providers/app-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TutionFe | Tuition Management System",
  description:
    "Premium tuition management frontend for students, teachers, and administrators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

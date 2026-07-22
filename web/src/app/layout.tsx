import type { Metadata } from "next";
import "./globals.css";
import { MainLayout } from "@/shared/components/main-layout";
import { AuthProvider } from "@/modules/auth/application/use-auth";

export const metadata: Metadata = {
  title: "LM Bot - Supervisor Dashboard",
  description: "Gerenciamento inteligente de agenda e conversas WhatsApp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className={`font-body-md text-body-md bg-background text-foreground`}>
        <AuthProvider>
          <MainLayout>
            {children}
          </MainLayout>
        </AuthProvider>
      </body>
    </html>
  );
}

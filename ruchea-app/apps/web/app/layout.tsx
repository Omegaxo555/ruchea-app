import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RUCHEA - Gestión de Cuotas",
  description:
    "Administra tus ventas de electrodomésticos por cuotas de manera fácil y eficiente.",
  // Next.js detectará automáticamente icon.png y apple-icon.png en la carpeta app/
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#392f5a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

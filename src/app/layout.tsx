import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Borno — Bangla Bijoy & Unicode Converter",
  description:
    "Convert Bangla text between Bijoy and Unicode instantly, privately, and right in your browser.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}

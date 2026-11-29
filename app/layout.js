import { Gloock, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

// Display: Gloock (títulos, nombres, números grandes). Texto e interfaz: Schibsted Grotesk.
const display = Gloock({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-display", display: "swap" });
const body = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });

export const metadata = {
  title: "Need · trueque de habilidades en Mendoza",
  description: "Cambiá lo que sabés hacer por lo que necesitás. Sin plata: la moneda es tu talento y tu tiempo.",
};

export const viewport = { themeColor: "#F3ECE0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="es-AR" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/webapp/AuthContext";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Hotel Rumtek Dzong | Luxury Stay in Gangtok, Sikkim",
    template: "%s | Hotel Rumtek Dzong",
  },
  description:
    "Experience authentic Himalayan hospitality at Hotel Rumtek Dzong. Stunning mountain views, comfortable rooms, and warm Sikkimese hospitality near Rumtek Monastery, Gangtok.",
  keywords: [
    "hotel gangtok",
    "sikkim hotels",
    "rumtek monastery hotel",
    "gangtok accommodation",
    "himalayan hotel",
    "mountain view hotel sikkim",
    "luxury hotel gangtok",
  ],
  authors: [{ name: "Hotel Rumtek Dzong" }],
  openGraph: {
    title: "Hotel Rumtek Dzong | Best Hotel in Gangtok, Sikkim",
    description:
      "Your perfect mountain retreat with stunning Himalayan views. Book your stay today!",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${poppins.variable} ${inter.variable} font-sans antialiased bg-white text-gray-900`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

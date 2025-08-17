import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext"; // Import the provider
import { CartProvider } from "../context/CartContext";
import Header from '../components/Header'; // Import the Header

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "E-Commerce Platform",
  description: "A full-featured e-commerce platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-black dark:bg-gray-900 dark:text-white`}>
          <AuthProvider>
            <CartProvider>
              <Header/>
              <main>
                {children}
              </main>
            </CartProvider>
          </AuthProvider>
      </body>
    </html>
  );
}
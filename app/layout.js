import { Inter } from "next/font/google";
import Header from "@/components/header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Telemedicine Web",
  description: "Connect with modern healthcare",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body 
        className={`${inter.className}bg-gray-50 text-gray-900` }
      >
        
        <Header />
        {children}
      </body>
    </html>
  );
}

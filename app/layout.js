import { Inter } from "next/font/google";
import Header from "@/components/header";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { dark, neobrutalism } from "@clerk/themes";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Telemedicine Web",
  description: "Connect with modern healthcare",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider appearance={{
        
        signIn: { baseTheme: neobrutalism },
      }}>
    <html lang="en">
      <body 
        className={`${inter.className}bg-gray-50 text-gray-900` }
      >
        
        <Header />
        {children}
      </body>
    </html>
    </ClerkProvider>
  );
}

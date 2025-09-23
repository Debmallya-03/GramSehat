import { Inter } from "next/font/google";
import Header from "@/components/header";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { dark, neobrutalism } from "@clerk/themes";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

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
    <html lang="en" suppressHydrationWarning>
      <body 
        className={`${inter.className}bg-gray-50 text-gray-900` }
      >
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
        <Header />
       <main className="min-h-screen">{children}</main>
        <Toaster richColors />
        <footer className="bg-gary py-12">
              <div className="container mx-auto px-4 text-center text-teal-500">
                <p>Made with 💗 by GlitchX</p>
              </div>
         </footer>   
         </ThemeProvider>  
      </body>
    </html>
    </ClerkProvider>
  );
}

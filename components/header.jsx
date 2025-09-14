import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { StethoscopeIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Button } from "./ui/button";

const Header =  () => {
    return (
    <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-10 supports-[backdrop-filter]:bg-background/60">
        <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3 group">
                <StethoscopeIcon className="w-8 h-8 text-blue-500" />
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent animate-gradient-x">
                    GramSehat
                </span>
          
            </Link>
            <div className="flex items-center space-x-2">
                <SignedOut>
              <SignInButton>
                <Button className="bg-blue-500 hover:bg-blue-600 text-white">Sign In</Button>
                </SignInButton >
              
            </SignedOut>
            <SignedIn>
              <UserButton 
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10",
                  userButtonPopoverCard: "shadow-xl",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}/>
            </SignedIn>
            </div>
        </nav>

    </header>
    )
}

export default Header;
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser, SignOutButton } from "@clerk/nextjs"
import { FileText, LayoutDashboard, User } from "lucide-react"
import { Button } from "@/components/ui/Button"

export function Navbar() {
  const pathname = usePathname()
  const { user, isSignedIn, isLoaded } = useUser()

  const isAdmin = user?.publicMetadata?.role === "admin"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-primary" />
            <span className="font-bold inline-block text-lg">Luis Aguado National High School DRMS</span>
          </Link>
          <nav className="hidden md:flex gap-6">
            {!isAdmin && (
              <Link
                href="/track"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname === "/track" ? "text-primary" : "text-gray-600"
                }`}
              >
                Track Request
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {!isLoaded ? (
            <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
          ) : isSignedIn ? (
            <div className="flex items-center gap-4">
              {isAdmin && (
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="hidden md:flex gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Admin Dashboard
                  </Button>
                </Link>
              )}
              {!isAdmin && (
                <Link href="/profile">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </Button>
                </Link>
              )}
              <SignOutButton>
                <Button variant="ghost" size="sm">Log Out</Button>
              </SignOutButton>
            </div>
          ) : (
            <Link href="/profile">
              <Button size="sm">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

"use client";
import {
  Search,
  Settings,
  ChevronDown,
  Zap,
  Menu,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/lib/auth-store";
import Link from "next/link";
import { useTheme } from "next-themes";

export function Header({ onSidebarToggle }: { onSidebarToggle?: () => void }) {
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();

  const getInitials = (username: string) => {
    return username
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="h-16 bg-[hsl(var(--background))] border-b border-[hsl(var(--border))] flex items-center justify-between px-6 sticky top-0 z-30 transition-colors">
      {/* Left Section - Hamburger for mobile & Search (placeholder for future) */}
      <div className="flex items-center flex-1 max-w-md">
        {/* Hamburger menu for mobile */}
        {onSidebarToggle && (
          <Button
            variant="ghost"
            size="icon"
            className="mr-2 md:hidden"
            onClick={onSidebarToggle}
            aria-label="Open sidebar"
          >
            <Menu className="h-6 w-6" />
          </Button>
        )}
      </div>

      {/* Right Section - Actions & Profile */}
      <div className="flex items-center space-x-4">
        {/* Theme Switcher Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Toggle theme">
              {theme === "dark" ? (
                <Moon className="h-5 w-5" />
              ) : theme === "light" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Monitor className="h-5 w-5" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>
              {" "}
              <Sun className="mr-2 h-4 w-4" /> Light{" "}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              {" "}
              <Moon className="mr-2 h-4 w-4" /> Dark{" "}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              {" "}
              <Monitor className="mr-2 h-4 w-4" /> System{" "}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Settings - Optional */}
        {/* <Button variant="ghost" size="sm" asChild>
          <Link href="/settings">
            <Settings className="h-5 w-5" />
          </Link>
        </Button> */}

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center space-x-2 px-3"
            >
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] text-xs">
                  {user ? getInitials(user.username) : "U"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-[hsl(var(--foreground))]">
                  {user?.username}
                </p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] capitalize">
                  {user?.role}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <div className="p-2">
              <div className="flex items-center space-x-2 mb-2">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                    {user ? getInitials(user.username) : "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-[hsl(var(--foreground))]">
                    {user?.username}
                  </p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] capitalize">
                    {user?.role}
                  </p>
                </div>
              </div>
            </div>
            {/* 
            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link href="/profile">My Profile</Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link href="/settings">Settings</Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator /> */}

            <DropdownMenuItem
              onClick={logout}
              className="text-red-600 dark:text-red-400"
            >
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

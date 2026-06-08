"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth-store";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import {
  LayoutDashboard,
  Ticket,
  Users,
  Building2,
  BarChart3,
  Plus,
  LogOut,
  Search,
  User,
  Settings,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/components/ui/use-mobile";

export function Sidebar({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const isMobile = useIsMobile();

  // fetch ticket counts only when we have a token
  const { token } = useAuthStore.getState();

  const { data: complaintsData } = useQuery({
    queryKey: ["sidebar-complaints", user?.id], // Add user ID to query key
    queryFn: async () => {
      try {
        if (!token) return { complains: [] };
        return await apiClient.getComplaints();
      } catch (error) {
        // Handle "no complains found" gracefully
        if (error?.message?.includes("no complains found")) {
          return { complains: [] };
        }
        // swallow other errors – sidebar should never crash the page
        return { complains: [] };
      }
    },
    enabled: !!token && !!user,
    retry: false,
    staleTime: 2 * 60 * 1000, // Reduced from 5 minutes to 2 minutes
    refetchInterval: 60000, // Refetch every minute
    refetchOnWindowFocus: true,
  });

  // Calculate real counts - handle both success and error cases
  const totalTickets = complaintsData?.complains?.length || 0;

  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["superAdmin", "admin", "user"],
      badge: null,
    },
    {
      name: "Tickets",
      href: "/complaints",
      icon: Ticket,
      roles: ["superAdmin", "admin", "user"],
      badge: totalTickets > 0 ? totalTickets.toString() : null,
    },
    {
      name: "New Ticket",
      href: "/complaints/new",
      icon: Plus,
      roles: ["user"],
      badge: null,
    },
    {
      name: "Search",
      href: "/search",
      icon: Search,
      roles: ["superAdmin", "admin", "user"],
      badge: null,
    },
  ];

  const adminNavigation = [
    {
      name: "Team",
      href: "/users",
      icon: Users,
      roles: ["superAdmin", "admin"],
      badge: null,
    },
    {
      name: "Departments",
      href: "/departments",
      icon: Building2,
      roles: ["superAdmin"], // Only superAdmin can manage departments
      badge: null,
    },
    {
      name: "Reports",
      href: "/reports",
      icon: BarChart3,
      roles: ["superAdmin", "admin", "user"], // All users can view their role-appropriate reports
      badge: null,
    },
    // {
    //   name: "Settings",
    //   href: "/settings",
    //   icon: Settings,
    //   roles: ["superAdmin", "admin"],
    //   badge: null,
    // },
  ];

  const personalNavigation = [
    // {
    //   name: "Profile",
    //   href: "/profile",
    //   icon: User,
    //   roles: ["superAdmin", "admin", "user"],
    //   badge: null,
    // },
  ];

  const filterByRole = (items: typeof navigation) =>
    items.filter((item) => user?.role && item.roles.includes(user.role));

  const handleLinkClick = () => {
    if (isMobile) setOpen(false);
  };

  const NavSection = ({
    title,
    items,
  }: {
    title: string;
    items: typeof navigation;
  }) => (
    <div className="mb-6">
      <h3 className="px-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-3">
        {title}
      </h3>

      <div className="space-y-1">
        {filterByRole(items).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors mx-2",
                isActive
                  ? "bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] border-r-2 border-[hsl(var(--primary))]"
                  : "text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--primary))]"
              )}
              onClick={handleLinkClick}
            >
              <div className="flex items-center">
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </div>
              {item.badge && (
                <Badge variant="secondary" className="text-xs">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col bg-[hsl(var(--sidebar-background))] text-[hsl(var(--sidebar-foreground))] border-r border-[hsl(var(--sidebar-border))]">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-[hsl(var(--sidebar-border))]">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-[hsl(var(--primary))] to-orange-600 dark:to-orange-500 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <Link href="/dashboard" onClick={handleLinkClick}>
            <h1 className="text-lg font-bold text-[hsl(var(--sidebar-foreground))]">
              CMS
            </h1>
          </Link>
        </div>
      </div>
      {/* Navigation */}
      <nav className="flex-1 px-2 py-6 overflow-y-auto">
        <NavSection title="Main" items={navigation} />
        {(user?.role === "superAdmin" || user?.role === "admin") && (
          <NavSection title="Administration" items={adminNavigation} />
        )}
        {/* <NavSection title="Personal" items={personalNavigation} /> */}
      </nav>
      {/* User Profile & Logout */}
      <div className="p-4 border-t border-[hsl(var(--sidebar-border))]">
        <div className="flex items-center mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-[hsl(var(--sidebar-foreground))]">
              {user?.username}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {user?.role} • Online
            </p>
          </div>
          <div className="w-2 h-2 bg-green-400 rounded-full" />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="w-full bg-transparent text-[hsl(var(--sidebar-foreground))] hover:bg-red-50 hover:text-red-600 hover:border-red-200 dark:hover:bg-red-900 dark:hover:text-red-300 dark:hover:border-red-700"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="p-0 w-64 max-w-full">
          {sidebarContent}
        </SheetContent>
      </Sheet>
    );
  }
  return sidebarContent;
}

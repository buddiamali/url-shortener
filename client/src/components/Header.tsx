import { Link2, Home, Layers, Shield } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";

interface PublicSettings {
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
}

interface HeaderProps {
  children?: React.ReactNode;
}

export default function Header({ children }: HeaderProps) {
  const [location] = useLocation();
  const { isAdmin } = useAuth();

  const { data: settings } = useQuery<PublicSettings>({
    queryKey: ["/api/settings/public"],
  });

  const siteName = settings?.siteName || "ShortLink";
  const logoUrl = settings?.logoUrl;

  const navItems = [
    { path: "/", label: "Dashboard", icon: Home },
    { path: "/bulk", label: "Bulk", icon: Layers },
  ];

  if (isAdmin) {
    navItems.push({ path: "/admin", label: "Admin", icon: Shield });
  }

  return (
    <header className="border-b border-border bg-background sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={siteName} 
                className="w-8 h-8 object-contain"
                data-testid="site-logo"
              />
            ) : (
              <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                <Link2 className="w-5 h-5 text-primary-foreground" />
              </div>
            )}
            <h1 className="text-xl font-semibold" data-testid="site-name">{siteName}</h1>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path || (item.path === "/admin" && location.startsWith("/admin"));
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className="gap-2"
                    data-testid={`nav-${item.label.toLowerCase()}`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {children}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

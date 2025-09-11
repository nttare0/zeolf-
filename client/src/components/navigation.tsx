import { useState } from "react";
import { Link, useLocation, useNavigate } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Zap, Settings, User, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import zeolfLogo from "@assets/zeolf_1750447603922.png";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/industries", label: "Industries" },
  { href: "/innovation", label: "Innovation" },
  { href: "/partners", label: "Partners" },
  { href: "/resources", label: "Resources" },
];

export default function Navigation() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();

  // Helper to normalize paths (removes trailing slash, ignores query/hash)
  const normalizePath = (path: string) => path.replace(/\/$/, "").split("?")[0].split("#")[0];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="w-8 h-8 flex items-center justify-center">
              <img 
                src={zeolfLogo} 
                alt="ZEOLF Logo" 
                className="w-8 h-8 object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLDivElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div className="w-8 h-8 tech-gradient rounded-lg hidden items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span
                  className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                    normalizePath(location) === normalizePath(item.href)
                      ? "text-blue-700"
                      : "text-slate-700 hover:text-blue-700"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            ))}
            <Link href="/contact">
              <Button 
                className="tech-gradient text-white hover:opacity-90"
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = '/contact';
                }}
              >
                Contact
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <div className="flex flex-col space-y-4 mt-8">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <span
                        className={`block px-3 py-2 text-base font-medium transition-colors duration-200 ${
                          normalizePath(location) === normalizePath(item.href)
                            ? "text-blue-700"
                            : "text-slate-700 hover:text-blue-700"
                        }`}
                        onClick={() => setMobileOpen(false)}
                      >
                        {item.label}
                      </span>
                    </Link>
                  ))}
                  <Link href="/contact">
                    <Button 
                      className="tech-gradient text-white w-full mt-4"
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileOpen(false);
                        window.location.href = '/contact';
                      }}
                    >
                      Contact
                    </Button>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}

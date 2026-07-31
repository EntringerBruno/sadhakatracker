import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Moon, Sun } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/sadhanas", label: "Minhas Sadhanas" },
  { to: "/nova-sadhana", label: "Nova Sadhana" },
  { to: "/compartilhar", label: "Compartilhar" },
  { to: "/perfil", label: "Perfil" },
] as const;

export function AppHeader() {
  const { theme, toggleTheme, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    void navigate({ to: "/login", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
        <Link to="/dashboard" className="font-serif text-lg tracking-tight">
          Sadhana <span className="text-muted-foreground">Tracker</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-xs uppercase tracking-widest-sm text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Alternar tema"
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="hidden md:inline-flex text-xs uppercase tracking-widest-sm"
            onClick={handleSignOut}
          >
            Sair
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Abrir menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </div>

      <div className={cn("border-t border-border md:hidden", open ? "block" : "hidden")}>
        <nav className="mx-auto flex max-w-4xl flex-col px-5 py-2">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="py-2 text-sm text-muted-foreground [&.active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <button
            onClick={handleSignOut}
            className="py-2 text-left text-sm text-muted-foreground"
          >
            Sair
          </button>
        </nav>
      </div>
    </header>
  );
}
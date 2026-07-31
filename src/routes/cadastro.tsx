import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — Sadhana Tracker" },
      {
        name: "description",
        content:
          "Crie sua conta no Sadhana Tracker e comece a registrar suas voltas de mantra hoje mesmo.",
      },
      { property: "og:title", content: "Criar conta — Sadhana Tracker" },
      {
        property: "og:description",
        content: "Comece a acompanhar sua Sadhana diária em poucos segundos.",
      },
    ],
  }),
  component: SignUpPage,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Informe seu nome completo").max(120),
  username: z
    .string()
    .trim()
    .min(3, "Nome de usuário deve ter ao menos 3 caracteres")
    .max(30)
    .regex(/^[a-z0-9_.]+$/, "Use apenas letras minúsculas, números, ponto e _"),
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres").max(72),
});

function SignUpPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!loading && session) void navigate({ to: "/dashboard", replace: true });
  }, [loading, session, navigate]);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = schema.safeParse({
      ...form,
      username: form.username.trim().toLowerCase(),
    });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Dados inválidos");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: parsed.data.full_name,
          username: parsed.data.username,
        },
      },
    });
    setSubmitting(false);

    if (error) {
      toast.error(
        error.message.toLowerCase().includes("already")
          ? "Este e-mail já está cadastrado."
          : error.message.toLowerCase().includes("username") ||
              error.message.toLowerCase().includes("duplicate")
            ? "Este nome de usuário já está em uso."
            : "Não foi possível criar a conta. Tente novamente.",
      );
      return;
    }

    setSent(true);
    toast.success("Confira seu e-mail para confirmar o cadastro.");
  }

  if (sent) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 text-center">
        <h1 className="font-serif text-3xl">Confirme seu e-mail</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Enviamos um link de confirmação para <strong>{form.email}</strong>. Após
          confirmar, você poderá entrar e iniciar sua Sadhana.
        </p>
        <Button asChild variant="outline" className="mt-8 text-xs uppercase tracking-widest-sm">
          <Link to="/login">Ir para o login</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 py-12">
      <h1 className="font-serif text-3xl">Criar conta</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Cada volta no mala são 108 mantras.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="full_name" className="text-xs uppercase tracking-widest-sm">
            Nome completo
          </Label>
          <Input
            id="full_name"
            required
            maxLength={120}
            value={form.full_name}
            onChange={(e) => update("full_name", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username" className="text-xs uppercase tracking-widest-sm">
            Nome de usuário
          </Label>
          <Input
            id="username"
            required
            maxLength={30}
            value={form.username}
            onChange={(e) => update("username", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-xs uppercase tracking-widest-sm">
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="text-xs uppercase tracking-widest-sm">
            Senha
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
          />
        </div>
        <Button
          type="submit"
          className="w-full text-xs uppercase tracking-widest-sm"
          disabled={submitting}
        >
          {submitting ? "Criando…" : "Criar conta"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link to="/login" className="text-foreground underline underline-offset-4">
          Entrar
        </Link>
      </p>
    </main>
  );
}
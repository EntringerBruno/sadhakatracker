import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Create account — Sadhana Tracker" },
      {
        name: "description",
        content:
          "Create your Sadhana Tracker account and start logging your mantra rounds today.",
      },
      { property: "og:title", content: "Create account — Sadhana Tracker" },
      {
        property: "og:description",
        content: "Start tracking your daily Sadhana in seconds.",
      },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const { session, loading } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!loading && session) void navigate({ to: "/dashboard", replace: true });
  }, [loading, session, navigate]);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const schema = z.object({
      full_name: z.string().trim().min(2, t("signup.errorName")).max(120),
      username: z
        .string()
        .trim()
        .min(3, t("signup.errorUsernameShort"))
        .max(30)
        .regex(/^[a-z0-9_.]+$/, t("signup.errorUsernameChars")),
      email: z.string().trim().email(t("login.errorEmail")).max(255),
      password: z.string().min(6, t("login.errorPassword")).max(72),
    });
    const parsed = schema.safeParse({
      ...form,
      username: form.username.trim().toLowerCase(),
    });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? t("common.invalidData"));
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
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
          ? t("signup.errorEmailTaken")
          : error.message.toLowerCase().includes("username") ||
              error.message.toLowerCase().includes("duplicate")
            ? t("signup.errorUsernameTaken")
            : t("signup.errorGeneric"),
      );
      return;
    }

    setSent(true);
    toast.success(t("signup.codeSent"));
  }

  async function onVerify(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      toast.error(t("signup.codeInvalid"));
      return;
    }
    setVerifying(true);
    const { error } = await supabase.auth.verifyOtp({
      email: form.email.trim(),
      token: code,
      type: "signup",
    });
    setVerifying(false);
    if (error) {
      toast.error(t("signup.codeWrong"));
      return;
    }
    toast.success(t("signup.verified"));
    void navigate({ to: "/dashboard", replace: true });
  }

  async function onResend() {
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: form.email.trim(),
    });
    setResending(false);
    toast[error ? "error" : "success"](
      error ? t("signup.resendFailed") : t("signup.resent"),
    );
  }

  if (sent) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 text-center">
        <h1 className="font-serif text-3xl">{t("signup.verifyTitle")}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {t("signup.verifyLede", { email: form.email })}
        </p>

        <form onSubmit={onVerify} className="mt-8 space-y-6">
          <div className="space-y-3">
            <Label className="text-xs uppercase tracking-widest-sm">
              {t("signup.codeLabel")}
            </Label>
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={code} onChange={setCode}>
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
          </div>
          <Button
            type="submit"
            className="w-full text-xs uppercase tracking-widest-sm"
            disabled={verifying}
          >
            {verifying ? t("signup.verifying") : t("signup.verify")}
          </Button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-1">
          <Button
            variant="ghost"
            className="text-xs uppercase tracking-widest-sm"
            onClick={onResend}
            disabled={resending}
          >
            {resending ? t("signup.resending") : t("signup.resend")}
          </Button>
          <Button
            variant="ghost"
            className="text-xs uppercase tracking-widest-sm text-muted-foreground"
            onClick={() => {
              setSent(false);
              setCode("");
            }}
          >
            {t("signup.changeEmail")}
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 py-12">
      <h1 className="font-serif text-3xl">{t("signup.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("signup.lede")}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="full_name" className="text-xs uppercase tracking-widest-sm">
            {t("signup.fullName")}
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
            {t("signup.username")}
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
            {t("login.email")}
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
            {t("login.password")}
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
          {submitting ? t("signup.submitting") : t("signup.submit")}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t("signup.hasAccount")}{" "}
        <Link to="/login" className="text-foreground underline underline-offset-4">
          {t("login.submit")}
        </Link>
      </p>
    </main>
  );
}
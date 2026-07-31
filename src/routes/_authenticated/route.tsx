import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { AppHeader } from "@/components/app-header";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Outlet />
      </div>
    </div>
  );
}
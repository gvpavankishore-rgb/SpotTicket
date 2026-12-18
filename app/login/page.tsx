import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Login | SpotTicket",
};

interface LoginPageProps {
  searchParams: { next?: string | string[] };
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  if (isSupabaseConfigured) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const next = Array.isArray(searchParams.next)
        ? searchParams.next[0]
        : searchParams.next;
      redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/profile");
    }
  }

  return (
    <div className="animate-page-enter mx-auto max-w-md py-4 sm:py-10">
      <AuthForm mode="login" />
    </div>
  );
}
